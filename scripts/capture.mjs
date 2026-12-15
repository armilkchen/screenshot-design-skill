import { createRequire } from 'node:module'
import { resolve, dirname } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// Fresh public pages only. For an authenticated or transient state use the host browser.
const [url,prefix,selector,ratio='auto',viewport='1280x800'] = process.argv.slice(2)
const [width,height] = viewport.split('x').map(Number)
const hasTarget = selector && selector!=='-'
const scale = ratio==='auto' ? [4,3,2,1].find(n=>(hasTarget||n<=2) &&
  width*height*n*n<=40000000 && Math.max(width,height)*n<=16384) : Number(ratio)
if (!/^https?:\/\//.test(url) || !prefix || !scale || !/^(auto|[1-4])$/.test(ratio) ||
    !/^\d+x\d+$/.test(viewport) || !width || !height || width*height*scale**2>40000000 ||
    Math.max(width,height)*scale>16384) {
  throw Error('Usage: node scripts/capture.mjs URL output-prefix [selector|-] [auto|1..4] [1280x800] (max 40 MP)')
}
let chromium
try {
  const require = createRequire(import.meta.url)
  chromium = require(require.resolve('playwright',{paths:[process.cwd(),dirname(require.resolve('sharp'))]})).chromium
} catch { throw Error('Optional capture requires playwright and its Chromium browser. See references/quality.md') }
const browser = await chromium.launch()
try {
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:scale})
  const response = await page.goto(url,{waitUntil:'load',timeout:45000})
  if (!response?.ok()) throw Error('Page returned HTTP '+response?.status())
  const locator = hasTarget ? page.locator(selector) : null
  if (locator) {
    await locator.waitFor({state:'visible',timeout:12000})
    await locator.scrollIntoViewIfNeeded()
  }
  await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all(Array.from(document.images).filter(img=>img.complete).map(img=>img.decode().catch(()=>{})))
  })
  const options = {animations:'disabled',scale:'device'}
  const box = await locator?.boundingBox()
  const screen = await page.screenshot(options)
  const meta = await sharp(screen).metadata()
  const result = {source:resolve(prefix+'.png'),sourceScale:scale,width:meta.width,height:meta.height}
  if (locator) {
    if (!box || box.x<0 || box.y<0 || box.x+box.width>width || box.y+box.height>height)
      throw Error('Target does not fit in viewport. Increase viewport or select a smaller element')
    const x=Math.floor(box.x), y=Math.floor(box.y)
    const w=Math.ceil(box.x+box.width)-x, h=Math.ceil(box.y+box.height)-y
    result.rect={x:x*scale,y:y*scale,width:w*scale,height:h*scale}
    result.cssRect={x,y,width:w,height:h}
    const element = await page.screenshot({...options,clip:result.cssRect})
    const after = await locator.boundingBox()
    if (!after || Object.keys(box).some(k=>Math.abs(box[k]-after[k])>.1)) throw Error('Target moved. Retry on a stable page')
    const region=await sharp(screen).extract({left:x*scale,top:y*scale,width:w*scale,height:h*scale}).raw().toBuffer()
    if (!region.equals(await sharp(element).raw().toBuffer())) throw Error('Element changed between captures. Retry on a stable page')
    result.element=resolve(prefix+'.element.png')
    result.fontCssPx=await locator.evaluate(el=>parseFloat(getComputedStyle(el).fontSize))
    await mkdir(dirname(result.source),{recursive:true})
    await writeFile(result.element,element)
  }
  await mkdir(dirname(result.source),{recursive:true})
  await writeFile(result.source,screen)
  await writeFile(prefix+'.capture.json',JSON.stringify(result,null,2)+'\n')
  console.log(JSON.stringify(result))
} finally { await browser.close() }
