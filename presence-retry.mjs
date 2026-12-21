// Transport-level recovery. The caller owns the room path, payload and backend policy.
export function createPresence({send,register,status,now=()=>Date.now(),later=setTimeout,cancel=clearTimeout}){
 let connected=false,epoch=0,inFlight=false,pending=false,latest=null,acked='',ackedAt=-Infinity;
 let retry=null,registerTimer=null,failures=0,regFailures=0,attemptAt=-Infinity,mode='offline';
 const backoff=n=>Math.min(4800,300*2**Math.min(n-1,4));
 const mark=s=>{mode=s;status(s);};
 function schedule(ms){
  if(retry!==null)return;
  retry=later(()=>{retry=null;run();},ms);
 }
 function request(data,force=false){
  latest=data;
  if(!connected)return;
  if(!force&&acked===data.key&&now()-ackedAt<4300&&!inFlight&&!pending)return;
  if(!force&&inFlight&&activeKey===data.key)return;
  pending=true;run();
 }
 let activeKey='';
 function run(){
  if(!connected||inFlight||!pending||!latest||retry!==null)return;
  const gap=140-(now()-attemptAt);
  if(gap>0){schedule(gap);return;}
  const current=latest,seq=epoch;activeKey=current.key;pending=false;inFlight=true;attemptAt=now();
  Promise.resolve().then(()=>send(current.payload)).then(()=>{
   if(seq!==epoch||!connected)return;
   inFlight=false;failures=0;acked=current.key;ackedAt=now();
   if(mode!=='ready')mark('ready');
   if(latest?.key!==acked)pending=true;
   run();
  },()=>{
   if(seq!==epoch||!connected)return;
   inFlight=false;pending=true;failures++;
   if(mode!=='retrying')mark('retrying');
   schedule(backoff(failures));
  });
 }
 function setup(seq){
  if(seq!==epoch||!connected)return;
  Promise.resolve().then(register).then(()=>{if(seq===epoch)regFailures=0;},()=>{
   if(seq!==epoch||!connected)return;
   regFailures++;
   registerTimer=later(()=>{registerTimer=null;setup(seq);},Math.max(1500,backoff(regFailures)));
  });
 }
 function link(on){
  if(on===connected){if(!on)mark('offline');return;}
  connected=on;epoch++;if(retry!==null)cancel(retry);if(registerTimer!==null)cancel(registerTimer);
  retry=registerTimer=null;inFlight=false;pending=on;failures=regFailures=0;acked='';resetTimes();
  mark(on?'syncing':'offline');
  if(on){setup(epoch);run();}
 }
 function resetTimes(){ackedAt=-Infinity;attemptAt=-Infinity;}
 return {link,request};
}
