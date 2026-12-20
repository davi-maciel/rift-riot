const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
module.exports=async function(url,opts={}){
  const {archive,windowed=false,...settings}=opts
  const browser=await chromium.launch({headless:!windowed,executablePath:process.env.CHROME_BIN||undefined,
    ...(windowed?{args:['--mute-audio']}:{})})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720},...settings})
    if(archive){
      // Recreate the frozen v09 capture entry point in this tab. The live
      // game never downloads the retired renderer or its stage atlases.
      const read=file=>require('node:fs').readFileSync(resolve(__dirname,'../'+file),'utf8')
      const old=read('demos/orbit.html').match(/<script src="src\/tiles\.js"[\s\S]*?(?=<script src="src\/load\.js")/)[0]
      const html=read('index.html').replace(/<script src="src\/sculpt\.js"[\s\S]*?(?=<script src="src\/load\.js")/,()=>old)
      await page.route(url.split('#')[0],route=>route.fulfill({contentType:'text/html',body:html}))
    }
    page.on('pageerror',err=>console.error('Page error:',err))
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
    page.setDefaultTimeout(15000)
    await page.goto(url||pathToFileURL(resolve(__dirname,'../index.html')).href)
    return {page,browser}
  }catch(e){await browser.close();throw e}
}
