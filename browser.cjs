const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
async function run(){
 const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true})
 try{
  for(const width of [360,1280]){
   const page=await browser.newPage({viewport:{width,height:860}})
   page.setDefaultTimeout(3500)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('dialog',d=>d.accept())
   await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
   await page.setInputFiles('#csv',path.join(__dirname,'sample.csv'))
   await page.waitForSelector('#cards .late')
   await page.click('#fix')
   assert.equal(await page.locator('#cards .late').count(),0)
   await page.click('#undo')
   await page.click('#theme')
   await page.reload()
   assert.equal(await page.locator('body').getAttribute('class'),'dark')
   await page.click('summary')
   const first='#grid section:first-child button'
   const last='#grid section:last-child'
   if(width===1280)await page.dragAndDrop(first,last)
   else{
    await page.locator(first).first().click()
    await page.selectOption('#target','6')
    await page.click('[type=submit]')
   }
   assert.match(await page.innerText(last),/Calculus/)
   await page.click('#undo')
   assert.match(await page.innerText('#report'),/6 classes this week · 2 delayed/)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   await page.emulateMedia({media:'print'})
   assert.ok(await page.isVisible('#printout'))
   assert.ok(!await page.isVisible('form'))
   if(width===1280)await page.pdf({path:'sample-week.pdf',format:'A4'})
   assert.deepEqual(errors,[])
   console.log(width,'passed')
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
