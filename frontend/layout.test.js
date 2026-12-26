import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const server = await preview({preview:{host:'127.0.0.1',port:4173}})
const browser = await chromium.launch({channel:'chrome',headless:true})
try {
  const page = await browser.newPage({hasTouch:true})
  const base = server.resolvedUrls.local[0]
  await page.route('**/api/**',route=>route.fulfill({json:{
    instituteName:'Central School of Arts and Sciences',email:'office@example.org',contactNumber:'9876543210'
  }}))
  for(const [width,height] of [[320,568],[390,844],[768,1024],[844,390],[1024,768],[1050,720],[1366,768],[1440,900]]){
    await page.setViewportSize({width,height})
    for(const path of ['login','register','forgot','reset','dashboard','terms','privacy']){
      await page.goto(base+path)
      await page.locator('h1').waitFor({timeout:3000})
      if(path==='dashboard') await page.locator('.primary').waitFor()
      const issues = await page.evaluate(()=>{
        const problems = []
        if(document.documentElement.scrollWidth>innerWidth) problems.push('horizontal scroll')
        for(const el of document.querySelectorAll('button,.primary,input:not([type=checkbox]),.outline,.row a')){
          const r = el.getBoundingClientRect()
          if(r.width===0 || r.height<44 || r.right>innerWidth || r.left<0) problems.push(el.outerHTML)
        }
        return problems
      })
      assert.deepEqual(issues,[],width+' '+path+' '+issues.join(', '))
      if(path==='register'){
        const submit = await page.locator('.primary').boundingBox()
        console.log(width+'x'+height,'register button bottom',Math.round(submit.y+submit.height))
        await page.locator('.pass button').first().tap()
        assert.equal(await page.locator('#password').getAttribute('type'),'text')
        await page.locator('.check input').tap()
        assert.ok(await page.locator('.check input').isChecked())
      }
    }
  }
} finally {
  await browser.close()
  await server.close()
}