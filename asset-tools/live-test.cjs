const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto(pathToFileURL(process.cwd()+'/rail-training.html').href)
 await p.waitForFunction(()=>window.cabReady,null,{timeout:10000})
 await p.waitForTimeout(3200)
 await p.screenshot({path:'asset-tools/live.png'})
 await p.mouse.move(34,54);await p.click('#manual')
 await p.mouse.click(911,166);console.log('EPanDS',await p.evaluate(()=>expected()));await p.selectOption('#view','좌측 SW');await p.waitForTimeout(600)
 await p.screenshot({path:'asset-tools/side.png'});await p.selectOption('#view','배전반');await p.waitForTimeout(500);await p.screenshot({path:'asset-tools/panel-live.png'})
 await p.selectOption('#view','운전석')
 const checks=await p.evaluate(()=>{
 const draw=window.renderCab;window.renderCab=v=>{window.snapshotCab=v;draw(v)}
 const stats=[]
 for(let m of [false,true])for(let n=0;n<15;n++){
 manual=m;start(n);let j=0
 if(!m){advance(2500);if(n===0&&snapshotCab.lights.slice(3,6).map(Boolean).join()!=='true,false,false')throw Error('MCB')}
 while(!done&&++j<65){
 if(manual&&!locked)window.cabPress(expected())
 else advance(20000)
 }
 if(!done||snapshotCab.alert||snapshotCab.trips.length)throw Error('stuck '+n+' '+pos)
 stats.push(j)
 }
 manual=true;start(0);return stats})
 console.log(checks)
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500)
 await p.screenshot({path:'asset-tools/live-mobile.png'})
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

