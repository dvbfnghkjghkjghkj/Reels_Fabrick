// Reels Fabrik. Run in the connected Codex environment with a live tools adapter.
// The render session must include muxing and QC. Publish only verified outputs.
import {deliverArtem} from "./client.mjs";
export async function renderArtem(tools, {project, profile, attempt, start, finish, deliver, report = () => {}}) {
  if (!/^[A-Z0-9_-]{2,64}$/.test(project) || !['fast','full','balanced'].includes(profile)
      || !/^[a-zA-Z0-9_.-]{1,48}$/.test(attempt)) throw Error('Invalid public render identifiers');
  const repo = 'dvbfnghkjghkjghkj/Reels_Fabrick';
  const path = '.github/artem-render.json';
  const alerts = [];
  async function send(status) {
    try {
      const file = (await tools.mcp__codex_apps__github_fetch_file({repository_full_name:repo,ref:'main',path})).structuredContent;
      if (!file?.sha) throw Error('Cannot read render state');
      const prev = JSON.parse(file.content);
      if (project===prev.project && profile===prev.profile && attempt===prev.attempt) {
        if(prev.status===status) return;
        if(prev.status!=='started') throw Error('Use a new attempt ID for a new render');
      }
      const result = await tools.mcp__codex_apps__github_update_file({
        repository_full_name:repo, branch:'main', path, sha:file.sha,
        message:['Artem',project,profile,status].join(' '),
        content:JSON.stringify({project,profile,status,attempt},null,2)+'\n'
      });
      const sha = result.structuredContent?.commit_sha;
      if(!sha) throw Error('Status push failed');
      for (let i=0;i<24;i++) {
        const runs=await tools.mcp__codex_apps__github_fetch_commit_workflow_runs({repo_full_name:repo,commit_sha:sha,event:'push'});
        const run=runs.structuredContent?.workflow_runs?.find(r=>r.name==='Telegram - render notifications');
        if(run?.status==='completed'){
          const link='https://github.com/'+repo+'/actions/runs/'+run.id;
          const jobs=await tools.mcp__codex_apps__github_fetch_workflow_run_jobs({repo_full_name:repo,run_id:run.id});
          const job=jobs.structuredContent?.jobs?.find(j=>j.name==='notify');
          if(!job)throw Error('Missing notification job '+link);
          const logs=await tools.mcp__codex_apps__github_fetch_workflow_job_logs({repo_full_name:repo,job_id:job.id});
          const log=logs.structuredContent?.content||'';
          const m=log.match(/Delivered (\d+)\/(\d+)/);
          if(run.conclusion!=='success'||!m||+m[1]===0||m[1]!==m[2]||(log.match(/Recipient \d+: delivered/g)||[]).length!==+m[2])
            throw Error((m?.[0]||'Delivery unverified')+' '+link);
          const entry={status,delivery:m[0],link};alerts.push(entry);report(entry);return;
        }
        await new Promise(resolve=>setTimeout(resolve,2500));
      }
      throw Error('Check notification commit '+sha);
    } catch (e) {
      const entry={status,delivery:'unverified',error:String(e.message)};
      alerts.push(entry);report(entry);
    }
  }
  try {
    let proc=await start();
    if (proc.session_id || proc.exit_code===0) await send('started');
    while(proc.session_id)proc=await tools.write_stdin({session_id:proc.session_id,chars:'',yield_time_ms:15000});
    if(proc.exit_code!==0)throw Object.assign(Error('Render failed: '+proc.exit_code),{cancelled:[130,143].includes(proc.exit_code)});
    const file=await finish();
    if(!file?.success||!file.id||!file.verified)throw Error('QC or Drive verification failed');
    if(deliver){
      try{
        const entry=await deliver(file);alerts.push(entry);report(entry);
      }catch(error){
        const entry={status:'package',delivery:'unverified',error:String(error.message)};
        alerts.push(entry);report(entry);
        return {file,alerts,deliveryFailed:true};
      }
    }else await send('success');
    return {file,alerts};
  } catch(e) {
    await send(e.cancelled?'cancelled':'failed');
    throw Object.assign(e,{alerts});
  }
}

// Default entry point for Fast and Full in the local render workspace.
// Supply a trusted local shell command (render + mux) and absolute paths.
export async function renderToDrive(tools, {project,profile,attempt,workdir,command,output,folder,packetScript,report}) {
  if(!output.startsWith('/')||!workdir.startsWith('/')||!folder||!command)throw Error('Missing local render parameters');
  const quote=s=>"'"+s.replaceAll("'","'\\''")+"'";
  const path=quote(output);
  return renderArtem(tools,{project,profile,attempt,report,
    deliver:()=>deliverArtem(tools,{project,profile,attempt,output,workdir,packetScript,report}),
    start:()=>tools.exec_command({cmd:'set -e\ntest ! -e '+path+'\n'+command,workdir,yield_time_ms:500}),
    finish:async()=>{
      let result=await tools.exec_command({cmd:'set -e\nffmpeg -v error -xerror -i '+path+' -f null -\nffprobe -v error -show_streams -show_format -of json '+path,workdir,yield_time_ms:30000});
      while(result.session_id)result=await tools.write_stdin({session_id:result.session_id,chars:'',yield_time_ms:15000});
      if(result.exit_code!==0)throw Error('Decode failed');
      const info=JSON.parse(result.output);
      const v=info.streams.find(x=>x.codec_type==='video'),a=info.streams.find(x=>x.codec_type==='audio');
      if(!v||!a||v.width*16!==v.height*9||v.height!==(profile==='fast'?960:1920)||v.r_frame_rate!=='30/1'||!(+v.duration>0)||!(Math.abs(+a.duration-v.duration)<0.12))throw Error('Unexpected stream parameters');
      const up=await tools.mcp__codex_apps__google_drive_upload_file({parent_folder_id:folder,file_uri:output});
      const file=up.structuredContent;
      if(!file?.success||file.parent_id!==folder)throw Error('Drive upload failed');
      const list=await tools.mcp__codex_apps__google_drive_list_folder({url:'https://drive.google.com/drive/folders/'+folder});
      return {...file,verified:list.structuredContent?.files?.some(f=>f.id===file.id&&+f.size===+info.format.size)};
    }
  });
}
