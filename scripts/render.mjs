import sharp from 'sharp'
import { mkdir, stat } from 'node:fs/promises'
import { dirname } from 'node:path'
import { load } from './config.mjs'
import { prepare } from './focus.mjs'
import { composeTutorial } from './tutorial.mjs'

const colors = {
  neutral: '#eef0f2', warm: '#ede4d6', cool: '#dce8f5',
  sage: '#ceded2', dark: '#162a29', transparent: '#00000000'
}
const svg = (w, h, body) => Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)
const rect = (w,h,r,fill,x=0,y=0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`

function backdrop(w,h,bg) {
  if (bg !== 'gradient') return sharp({create:{width:w,height:h,channels:4,background:colors[bg] ?? bg}})
  return sharp(svg(w,h,`<linearGradient id="g" x2="100%" y2="90%">
    <stop stop-color="#f6e3c8"/><stop offset=".52" stop-color="#e3e6d9"/>
    <stop offset="1" stop-color="#abcac5"/></linearGradient>${rect(w,h,0,'url(#g)')}`))
}

function layout(sw,sh,c,frame,density) {
  const p = c.padding ?? Math.round(Math.min(sw,sh)*.06)
  const bar = frame === 'browser' ? Math.min(44,Math.round(sw*.04)) : 0
  let w = c.width ?? sw + 2*p, h = c.height ?? sh + bar + 2*p
  if (c.ratio && c.ratio !== 'auto') {
    const [a,b] = c.ratio === 'original' ? [sw,sh] : c.ratio.split(':').map(Number)
    const minimum = Math.max(w/a,h/b)
    const scale = c.ratio === 'original' ? minimum : Math.ceil(minimum)
    w = Math.round(a*scale)
    h = Math.round(b*scale)
  }
  if (w*h*density**2 > 40000000 || Math.max(w,h)*density>16384) throw Error('Canvas exceeds 40 MP or 16384 px per side. Reduce output.scale or canvas dimensions')
  const scaleX = (w-2*p)/sw, scaleY = (h-2*p-bar)/sh
  const scale = Math.min(scaleX,scaleY,1)
  const iw = Math.round(sw*scale), ih = Math.round(sh*scale)
  if (iw<1 || ih<1 || (bar && iw<bar*4)) throw Error('Too little space for image. Reduce padding or enlarge canvas')
  const place = (space,start,end) => c.align===start ? p : c.align===end ? space-p : Math.round(space/2)
  const resize = scaleX <= scaleY ? {width:iw*density} : {height:ih*density}
  return { w:w*density,h:h*density,iw:iw*density,ih:ih*density,bar:bar*density,resize,
    x:place(w-iw,'left','right')*density,y:place(h-ih-bar,'top','bottom')*density }
}

async function screenshot({source,focus,redactions,sourceScale=1,textHeight},numbered,density) {
  const input = sharp(source,{limitInputPixels:40000000})
  const meta = await input.metadata()
  if (!['jpeg','png','webp'].includes(meta.format) || meta.pages>1) throw Error('Expected a static PNG, JPEG or WebP screenshot')
  const { width,height } = focus?.crop ?? meta.autoOrient
  const details = []
  const factor = density/sourceScale
  const view = await prepare(input.autoOrient(),meta.autoOrient,focus,redactions,numbered,{factor,details,sourceScale})
  return { view,width:Math.max(1,Math.round(width*factor)),height:Math.max(1,Math.round(height*factor)),
    native:width,textHeight,details }
}

async function render(file) {
  const config = await load(file)
  const { output, canvas={}, image:i={}, tutorial,exportOptions } = config
  const original = config.mode==='focus' && config.focus.notes
  const c = original ? {padding:0,background:'transparent',...canvas} : canvas
  const {scale:d=1,displayWidth, optimize} = exportOptions
  // Preserve even odd native dimensions when a high-DPI screenshot only needs notes.
  const nativeNotes = original && !exportOptions.scale && !canvas.width && !canvas.height && !canvas.ratio
  const dest = await stat(output).catch(err => { if (err.code!=='ENOENT') throw err })
  if (dest) {
    const json = await stat(file)
    if (dest.dev===json.dev && dest.ino===json.ino) throw Error('Output would overwrite configuration')
  }
  const views = tutorial?.layout==='steps' ? tutorial.steps : [config]
  if (dest) for (const item of views) {
    const extras = (item.focus?.targets??[]).map(t=>t.zoom?.source).filter(Boolean)
    for (const path of [item.source,...extras]) {
      const src = await stat(path)
      if (src.dev===dest.dev && src.ino===dest.ino) throw Error('Output would overwrite source')
    }
  }
  // A later step can reuse the same file under a different path or crop.
  if (views.length>1 && views.some(v=>v.redactions)) {
    const files = await Promise.all(views.map(v=>stat(v.source)))
    const masks = views.map(v=>v.redactions?.filter(r=>r.style!=='mosaic')??[])
    for (const [i,view] of views.entries()) {
      const shared = masks.flatMap((rs,j)=>i!==j && files[i].dev===files[j].dev && files[i].ino===files[j].ino ? rs : [])
      if (shared.length) view.redactions = [...(view.redactions??[]),...shared]
    }
  }
  const shots = []
  async function readShot(item,numbered) {
    const shot = await screenshot(item,numbered,nativeNotes ? item.sourceScale??1 : d)
    shots.push(shot)
    return shot
  }
  const {view,width:sw,height:sh} = tutorial ? await composeTutorial(config,readShot,d) : await readShot(config)
  const { frame=original?'none':'card', shadow='soft', radius=frame==='none'?0:14 } = i
  const r=radius*d
  const { w,h,iw,ih,bar,resize,x,y } = layout(Math.ceil(sw/d),Math.ceil(sh/d),c,frame,d)
  for (const shot of shots) {
    const ratio = (shot.placedWidth??shot.width)/shot.width * iw/sw
    const used = shot.width*ratio
    console.log(`Source ${shot.native}px → ${Math.round(used)}px`)
    if (used>shot.native+1) console.warn('Low resolution: recapture at higher DPR. Upscaling adds no UI detail')
    for (const detail of shot.details) {
      const needed = Math.round(detail.width*ratio)
      if (needed>detail.native+1) console.warn(`Zoom needs ${needed}px, has ${detail.native}px. Recapture the element or reduce zoom`)
    }
    if (shot.textHeight) {
      const size = shot.textHeight*used/shot.native*(displayWidth??w/d)/w
      console.log(`Estimated text: ${size.toFixed(1)}px at ${displayWidth??w/d}px display width`)
      for (const detail of shot.details) console.log(`Estimated text in zoom: ${(size*detail.zoom).toFixed(1)}px`)
      if (size<13) console.warn('Small text: crop tighter or use a larger display width')
    }
  }
  if (displayWidth>w) console.warn('Display width exceeds PNG width')
  const fh = ih+bar
  if (2*r>Math.min(iw,fh)) throw Error('image.radius exceeds half the shorter frame side')
  const layers = []
  if (shadow!=='none' && (iw<w || fh<h)) {
    const blur = Math.max(d,Math.min(x,y,w-x-iw,h-y-fh,(shadow==='lift'?84:54)*d)/3.6)
    const shade = svg(w,h,`<g opacity="${shadow === 'lift' ? 0.26 : 0.15}">${rect(iw,fh,r,'#102129',x,y+blur*.8)}</g>`)
    layers.push({input:await sharp(shade).blur(blur).png().toBuffer()})
  }
  // Both bounds come from one uniform scale. Resize on the limiting axis only.
  if (d>1 || shots.some(s=>s.details.length || s.native!==s.width)) {
    view.resize(iw,ih,{fit:'contain',background:'#00000000',kernel:sharp.kernel.lanczos3})
  } else view.resize(resize)
  if (i.sharpen && !tutorial && !config.focus?.targets && iw<shots[0].native*.8) view.sharpen({sigma:.6})
  const pixels = await view.png().toBuffer()
  const parts = [{input:pixels,top:bar,left:0}]
  if (bar) {
    const dots = [0,1,2].map(j=>`<circle cx="${bar*(.55+.43*j)}" cy="${bar/2}" r="${bar*.12}" fill="#adb5b3"/>`).join('')
    parts.push({input:svg(iw,bar,rect(iw,bar,0,'#f0f2f1')+dots+rect(iw*.46,bar*.52,bar*.15,'white',iw*.27,bar*.24)),top:0,left:0})
  }
  if (frame!=='none') {
    const line = (frame==='window'?3:1)*d
    parts.push({input:svg(iw,fh,`<rect width="${iw}" height="${fh}" rx="${r}" fill="none" stroke="#1a2928" stroke-opacity=".18" stroke-width="${2*line}"/>`)})
  }
  if (r) parts.push({input:svg(iw,fh,rect(iw,fh,r,'white')),blend:'dest-in'})
  const card = await sharp({create:{width:iw,height:fh,channels:4,background:'#00000000'}})
    .composite(parts).png().toBuffer()
  layers.push({input:card,left:x,top:y})
  await mkdir(dirname(output),{recursive:true})
  await backdrop(w,h,c.background??'neutral').composite(layers).png(optimize?{compressionLevel:9,adaptiveFiltering:true}:{}).toFile(output)
  console.log(`${output}  ${w}×${h}  UI ${iw}×${ih} @ ${x},${y+bar}`)
}

if (!process.argv[2]) throw Error('Usage: node scripts/render.mjs design.json')
for (const file of process.argv.slice(2)) {
  try { await render(file) }
  catch (err) { console.error(file + ': ' + err.message); process.exitCode=1 }
}
