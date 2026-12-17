const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('assert')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await browser.newPage({viewport:{width:1366,height:850}})
const errors=[];p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});p.on('pageerror',e=>console.log(e.message));await p.goto(pathToFileURL(process.cwd()+'/rail-training-classic.html').href)
await p.waitForFunction(()=>window.cabReady,null,{timeout:18000});await p.waitForTimeout(1000);await p.screenshot({path:'asset-tools/game.png',fullPage:true})
for(const [view,n] of [['표시등','lamps'],['주 SW','main'],['좌측 SW','left'],['스위치','sw'],['ADU','adu']]){
 await p.click('[data-view="'+view+'"]');await p.waitForTimeout(400);await p.locator('#viewport').screenshot({path:'asset-tools/'+n+'.png'})
}
await p.click('[data-view="운전석"]');await p.waitForTimeout(400);await p.mouse.click(174,430)
console.log('3D click',await p.textContent('#call'))
await p.click('#reset')
await p.click('#choose');await p.click('[data-task="9"]')
await p.click('#demo');await p.waitForTimeout(1200)
await p.screenshot({path:'asset-tools/normal.png'})
await p.waitForTimeout(1600)
await p.screenshot({path:'asset-tools/fault.png'})
await p.click('#demo')
await p.evaluate(()=>{const draw=window.renderCab;window.renderCab=v=>{window.currentCab=v;draw(v)};start(9)})
assert(await p.evaluate(()=>currentCab.lights.every(x=>!x)))
await p.click('[data-view="표시등"]')
await p.evaluate(()=>start(0))
await p.waitForTimeout(600)
await p.locator('#viewport').screenshot({path:'asset-tools/mcb-dark.png'})
await p.evaluate(()=>{
 const check=(power,on,off)=>{
  const actual=currentCab.lights.slice(3,6).map(Boolean)
  if(actual.join()!==[power,on,off].join())throw Error('MCB '+idx+' step '+pos+' '+actual)
 }
 for(const i of [0,13,14]){
  start(i);check(true,false,false)
  compare(true);check(true,true,false)
  compare(false);check(true,false,false)
  let attempts=0
  for(const k of lesson().steps){
   if(k.startsWith('w')){waiting=1;update()}else act(k)
   if(k==='mc')attempts++
   if(attempts<(i===14?2:1)){
    check(true,false,false)
    if(k==='lamp'&&!historyLog.at(-1).includes('MCB ON 소등 / MCB OFF 소등'))throw Error('lamp log')
   }else check(currentCab.power,true,false)
  }
 }
 start(2);check(false,false,true)
 start(9)
})
await p.click('[data-view="계기판"]')
await p.evaluate(()=>{while(expected()!=='hcr')act(expected());act('hcr')})
assert(await p.evaluate(()=>currentCab.lights.some(Boolean)&&currentCab.trips.length===0))
await p.waitForTimeout(850);await p.screenshot({path:'asset-tools/recovered.png'})
await p.click('#choose');await p.click('[data-task="3"]');await p.click('[data-view=계기판]');await p.waitForTimeout(500);await p.screenshot({path:'asset-tools/dials.png'});await p.click('#book');await p.waitForFunction(()=>document.getElementById('page').naturalWidth>0);await p.keyboard.press('Escape')
await p.click('[data-key="p1"]');assert.equal(await p.textContent('#score'),'95')
await p.click('#reset');await p.click('#bank [data-key=off]');await p.click('#bank [data-key=mon]');await p.click('#bank [data-key=bc]')
const r=await p.locator('#handle').boundingBox()
await p.mouse.move(r.x+r.width/2,r.y+60);await p.mouse.down();await p.mouse.move(r.x+r.width/2+13,r.y+32);await p.mouse.up()
console.log('drag',await p.textContent('#level'),await p.textContent('#call'))
await p.click('#mode');await p.click('#choose');await p.click('[data-task="4"]')
await p.click('[data-key="be"]');await p.waitForTimeout(3150);assert.equal(await p.textContent('#score'),'90')
await p.setViewportSize({width:390,height:844});await p.screenshot({path:'asset-tools/mobile.png',fullPage:true})
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=390))
console.log(await p.evaluate(()=>{
 const checks=[]
 for(mode of ["exam","practice"])for(let i=0;i<15;i++){
 start(i)
 for(const k of lesson().steps){
 if(k.startsWith('w')){waiting=1;update();continue}
 if(area[k]!=='제동')document.querySelector('#tabs [data-bank="'+area[k]+'"]').click()
 const button=document.querySelector('#'+(area[k]==='제동'?'notches':'bank')+' [data-key="'+k+'"]')
 if(!button)throw Error('button '+k)
 button.click()
 }
 if(currentCab.lights.length!==14||currentCab.trips.length||currentCab.alert)throw Error('signal '+i);if(!done||score!==100)throw Error('blocked '+i+' '+expected())
 checks.push(pos)
 }
 return checks
}))
assert.deepStrictEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})





