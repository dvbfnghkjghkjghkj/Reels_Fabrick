import {renderArtem} from './artem.mjs';
import assert from 'node:assert/strict';
for (const [code,qc,expected] of [[0,true,'success'],[1,true,'failed'],[0,false,'failed'],[130,false,'cancelled']]) {
 const states=[];
 const tools=new Proxy({}, {get:(_,key)=>async arg=>{
   if(key==='write_stdin')return {exit_code:code};
   if(key.endsWith('_update_file'))states.push(JSON.parse(arg.content).status);
   return {structuredContent:{sha:'abc',content:key.endsWith('logs')?'Recipient 1: delivered\nDelivered 1/1':'{}',commit_sha:'xyz',workflow_runs:[{id:1,name:'Telegram - render notifications',status:'completed',conclusion:'success'}],jobs:[{name:'notify',id:1}]}};
 }});
 let r;
 try {r=await renderArtem(tools,{project:'TEST-1',profile:'fast',attempt:'t1',start:async()=>({session_id:1}),finish:async()=>({success:true,id:1,verified:qc})})}catch(e){r=e}
 assert.deepEqual(states,['started',expected]); assert.equal(r.alerts[1].delivery,'Delivered 1/1'); console.log(expected,'OK');
}
