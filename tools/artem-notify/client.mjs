// Local adapter. Keep packet.py next to the integration, outside media folders.
// Requires Python 3 and cryptography. No bot credentials on the local machine.
export async function deliverArtem(tools,{project,profile,attempt,output,workdir,packetScript,report=()=>{}}){
 const repo='dvbfnghkjghkjghkj/Reels_Fabrick',branch='main';
 if(!/^[A-Z0-9_-]{2,64}$/.test(project)||!['fast','full','balanced'].includes(profile)||!/^[a-zA-Z0-9_.-]{1,48}$/.test(attempt))throw Error('Invalid identifiers');
 const wait=()=>new Promise(r=>setTimeout(r,4000));
 const quote=s=>"'"+s.replaceAll("'","'\\''")+"'";
 async function cmd(command,max_output_tokens=2000){
    const r=await tools.exec_command({cmd:command,workdir,max_output_tokens,yield_time_ms:30000});
    if(r.exit_code!==0)throw Error('Local packaging failed. Check dependencies, video, 3 PNGs and publication.md');
    return r.output.trim();
 }
 async function push(path,obj){
    const file=(await tools.mcp__codex_apps__github_fetch_file({repository_full_name:repo,ref:branch,path})).structuredContent;
    const content=JSON.stringify(obj,null,2)+'\n';
    if(!file?.sha||file.content===content)throw Error('Missing or duplicate request. Verify the previous job first.');
    const res=await tools.mcp__codex_apps__github_update_file({repository_full_name:repo,branch,path,content,sha:file.sha,message:'Artem package '+project+' '+profile});
    if(!res.structuredContent?.commit_sha)throw Error('Delivery state update failed');
    return res.structuredContent.commit_sha;
 }
 const py=quote(packetScript||workdir+'/packet.py');
 const tmp=await cmd('mktemp -d');
 if(!/^\/[^\n]+\/tmp\.[a-zA-Z0-9]+$/.test(tmp))throw Error('Invalid scratch path');
 const bin=quote(tmp+'/packet.bin');
 try{
   const sha=await push('.github/artem-delivery.json',{project,profile,attempt});
   let run_id,pub;
   for(let i=0;i<45&&!pub;i++){
     await wait();
     if(!run_id){
      const res=await tools.mcp__codex_apps__github_fetch_commit_workflow_runs({repo_full_name:repo,commit_sha:sha,event:'push'});
      run_id=res.structuredContent?.workflow_runs?.find(x=>x.name==='Artem - Telegram package')?.id;
     }
     if(!run_id)continue;
     const arts=await tools.mcp__codex_apps__github_fetch_workflow_run_artifacts({repo_full_name:repo,run_id});
     pub=arts.structuredContent?.artifacts?.find(a=>/^artem-key-[a-f0-9]{64}$/.test(a.name))?.name.slice(10);
   }
   if(!pub)throw Error('No ephemeral key for '+sha);
   const link='https://github.com/'+repo+'/actions/runs/'+run_id;
   report({status:'sending',link});
   const info=await cmd('python3 '+py+' pack '+pub+' '+quote(output)+' '+quote(workdir)+' '+bin+' && sha256sum '+bin+' && stat -c%s '+bin);
   const digest=info.split(' ')[0],size=Number(info.split('\n').pop());
   if(!/^[a-f0-9]{64}$/.test(digest)||!(size>0))throw Error('Package missing');
   const chunks=[],step=750000;
   async function upload(i){
      const content=await cmd('dd if='+bin+' bs='+step+' skip='+i+' count=1 status=none|base64 -w0',1500000);
      if(content.length!==4*Math.ceil(Math.min(size-i*step,step)/3))throw Error('Truncated package');
      const r=await tools.mcp__codex_apps__github_create_blob({repository_full_name:repo,encoding:'base64',content});
      if(!r.structuredContent?.sha)throw Error('Encrypted transfer failed');
      chunks[i]=r.structuredContent.sha;
   }
   for(let i=0;i*step<size;i+=3)await Promise.all([i,i+1,i+2].filter(j=>j*step<size).map(upload));
   await push('.github/artem-packet.json',{run:run_id,pub,digest,chunks});
   for(let i=0;i<145;i++){
     await wait();
     const res=await tools.mcp__codex_apps__github_fetch_workflow_run_jobs({repo_full_name:repo,run_id});
     const job=res.structuredContent?.jobs?.find(j=>j.name==='deliver');
     if(!job?.conclusion)continue;
     const log=(await tools.mcp__codex_apps__github_fetch_workflow_job_logs({repo_full_name:repo,job_id:job.id})).structuredContent?.content||'';
     const m=log.match(/Complete packages (\d+)\/(\d+)/);
     if(job.conclusion!=='success'||!m||+m[1]===0||m[1]!==m[2])throw Error((m?.[0]||'Package unverified')+' '+link);
     return {status:'success',delivery:m[0],link};
   }
   throw Error('Check delivery before retrying '+link);
 }finally{await cmd('rm -f -- '+bin+' && rmdir -- '+quote(tmp)).catch(()=>{});}
}
