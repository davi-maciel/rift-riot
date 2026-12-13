const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
module.exports=async function(url,opts={}){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720},...opts})
    page.on('pageerror',err=>console.error('Page error:',err))
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
    page.setDefaultTimeout(15000)
    await page.goto(url||pathToFileURL(resolve(__dirname,'../index.html')).href)
    return {page,browser}
  }catch(e){await browser.close();throw e}
}
