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
 await p.evaluate(()=>{const draw=window.renderCab;window.renderCab=v=>{window.snapshotCab=v;draw(v)};window.refreshCab()})
 const status=()=>p.evaluate(()=>{const v=window.snapshotCab;return [v.pan,v.mcb,v.stop,v.doors,...[1,3,4,5,9,11].map(i=>!!v.lights[i])]})
 const initial=[false,false,false,false,false,false,false,false,true,false]
 assert.deepStrictEqual(await status(),initial)
 assert(await p.isHidden('#reports'))
 const pan=()=>p.mouse.click(264,361),mc=()=>p.mouse.click(311,361)
 await pan();await mc();assert.deepStrictEqual(await status(),initial)
 await p.mouse.click(911,166)
 await p.click('#ctrl',{timeout:3000})
 assert.equal(await p.getAttribute('#ctrl','aria-pressed'),'true')
 await pan();assert.deepStrictEqual(await status(),initial)
 await p.screenshot({path:'asset-tools/report-first.png'})
 await p.click('#crew')
 const stopped=[false,false,true,true,false,false,false,false,false,false]
 await mc();assert.deepStrictEqual(await status(),stopped)
 await p.waitForTimeout(500);await p.screenshot({path:'asset-tools/doors-open.png'})
 await pan();assert.deepStrictEqual(await status(),[true,false,true,true,true,false,false,false,false,false])
 await p.waitForTimeout(400);await mc()
 assert.deepStrictEqual(await status(),[true,true,true,true,true,false,true,false,false,true])
 await p.waitForTimeout(550);await p.screenshot({path:'asset-tools/first-complete.png'})
 await p.selectOption('#view','모니터');await p.waitForTimeout(450)
 await p.screenshot({path:'asset-tools/monitor-first.png'})
 await p.click('#reset');assert.deepStrictEqual(await status(),initial)
 await p.mouse.click(911,166);await p.click('#crew');await p.click('#ctrl');assert.deepStrictEqual(await status(),stopped)
 await p.selectOption('#view','좌측 SW');await p.waitForTimeout(600)
 await p.screenshot({path:'asset-tools/side.png'});await p.selectOption('#view','배전반');await p.waitForTimeout(500);await p.screenshot({path:'asset-tools/panel-live.png'})
 await p.selectOption('#view','운전석')
 const checks=await p.evaluate(()=>{
 const draw=window.renderCab;window.renderCab=v=>{window.snapshotCab=v;draw(v)}
 const stats=[]
 for(let m of [false,true])for(let n=0;n<15;n++){
 manual=m;start(n);let j=0
 if(!m){advance(2500);if(n===0&&snapshotCab.lights.slice(3,6).map(Boolean).join()!=='false,false,false')throw Error('MCB')}
 while(!done&&++j<65){
 if(manual&&!locked)window.cabPress(expected())
 else advance(20000)
 }
 if(!done||snapshotCab.alert||snapshotCab.trips.length)throw Error('stuck '+n+' '+pos)
 stats.push(j)
 }
 manual=true;start(0);return stats})
 await p.selectOption('#lesson',{label:'L1 트립'})
 await p.waitForTimeout(650)
 await p.screenshot({path:'asset-tools/lamp-check.png'})
 await p.evaluate(()=>{
  const lit=(...ids)=>ids.every(i=>!!snapshotCab.lights[i])
  if(!lit(2,6,7,11))throw Error('L1')
  for(let n=caseStart;n<missions.length;n++)start(n)
  start(caseStart)
  cabPress('test');cabPress('cprs')
  if(!lit(12,13))throw Error('TEST/CPRS')
  cabPress('test');cabPress('cprsr')
  if(snapshotCab.lights[12]||snapshotCab.lights[13])throw Error('switch return')
  start(1)
  if(!lit(6,11))throw Error('SIV')
  start(7)
  if(!lit(11)||snapshotCab.lights[6])throw Error('COMM')
  start(9)
  if(snapshotCab.lights.some(Boolean))throw Error('HCRN')
  start(0)
 })
 console.log(checks)
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500)
 await p.screenshot({path:'asset-tools/live-mobile.png'})
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

