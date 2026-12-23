import sharp from 'sharp'
import { annotate } from './notes.mjs'

const extract = ({x,y,width,height}) => ({left:x,top:y,width,height})
const overlaps = (a,b) => a.x < b.x+b.width && b.x < a.x+a.width &&
  a.y < b.y+b.height && b.y < a.y+a.height

function check(r,bounds,name) {
  if (r.x<bounds.x || r.y<bounds.y || r.x+r.width>bounds.x+bounds.width ||
      r.y+r.height>bounds.y+bounds.height) throw Error(name+' outside visible bounds')
}

// Aim at the nearest edge along a ray to the target center.
function arrow(p,r,line=false) {
  const x = r.x+r.width/2, y = r.y+r.height/2
  const dx = x-p.x, dy = y-p.y, length = Math.hypot(dx,dy)
  const stop = length*(1-1/Math.max(Math.abs(dx)*2/r.width,Math.abs(dy)*2/r.height))-5
  if (!(stop>=(line?4:22))) throw Error((line?'connectorFrom':'arrowFrom')+' too close to target')
  if (line) return `<path d="M${p.x} ${p.y} l${dx*stop/length} ${dy*stop/length}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`
  return `<g transform="translate(${p.x} ${p.y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})">
    <path d="M0 0 H${stop-12}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    <path d="M${stop} 0 l-15 -8 v16 Z" fill="currentColor"/></g>`
}

export async function prepare(input,size,focus={},redactions=[],numbered=false,quality={}) {
  const {factor=1,details=[],sourceScale:d=1} = quality
  const full = {x:0,y:0,width:size.width,height:size.height}
  const {crop=full,targets=[],accent='#006955',spotlight=false} = focus
  check(crop,full,'crop')
  redactions.forEach((r,i)=>check(r,full,'redactions/'+i))
  // Exclude secrets from mosaic sampling, then keep solid masks on top at overlaps.
  const masks = redactions.filter(r=>r.style!=='mosaic').map(r=>
    `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="#182325"/>`)
  const solids = masks.length ? [{input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${full.width}" height="${full.height}">${masks.join('')}</svg>`)}] : []
  if (solids.length) input = sharp(await input.composite(solids).png().toBuffer())
  for (const r of redactions.filter(r=>r.style==='mosaic')) {
    const {width,height,x:left,y:top} = r
    const blocks = n=>Math.max(1,Math.round(n/(10*d)))
    const small = await input.clone().extract(extract(r)).flatten({background:'#fff'})
      .resize(blocks(width),blocks(height),{fit:'fill'}).png().toBuffer()
    const tile = await sharp(small).resize(width,height,{fit:'fill',kernel:'nearest'}).png().toBuffer()
    input = sharp(await input.composite([{input:tile,left,top},...solids]).png().toBuffer())
  }
  if (focus.notes) return annotate(input,crop,focus,d,redactions)
  if (!targets.length) return focus.crop ? input.extract(extract(crop)) : input
  const {width,height} = crop
  const px = n=>Math.round(n*factor)
  if (!px(width) || !px(height)) throw Error('Crop too small for sourceScale')
  if (px(width)*px(height)>40000000 || Math.max(px(width),px(height))>16384) throw Error('Focus exceeds 40 MP or 16384 px. Crop or reduce scale')
  const svg = body => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px(width)}" height="${px(height)}"
    viewBox="${crop.x} ${crop.y} ${width} ${height}" color="${accent}">${body}</svg>`)
  const box = (r,style) => `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" ${style}/>`
  const occupied = targets.map(({rect},i)=>{
    check(rect,crop,'targets/'+i+'/rect')
    return rect
  })
  for (const rect of focus.avoid??[]) {
    check(rect,full,'avoid')
    occupied.push(rect)
  }
  function reserve(r,name) {
    check(r,crop,name)
    if (occupied.some(other=>overlaps(other,r))) throw Error(name+' overlaps target or another annotation')
    occupied.push(r)
  }
  const badge = ({x,y})=>({x:x-17*d,y:y-17*d,width:34*d,height:34*d})
  const insets = targets.map(({rect,zoom,number},index)=>{
    if (number) {
      if (numbered && number.value!==index+1) throw Error('number.value must match tutorial order')
      reserve(badge(number),'number')
    }
    if (!zoom) return
    const width = Math.round(rect.width*zoom.scale)
    const z = {x:zoom.x,y:zoom.y,width,height:Math.round(rect.height*width/rect.width)}
    reserve({x:z.x-3*d,y:z.y-3*d,width:z.width+6*d,height:z.height+6*d},'zoom')
    return z
  })
  function placeNumber(r,value) {
    const midX = r.x+Math.round(r.width/2), midY = r.y+Math.round(r.height/2)
    for (const [x,y] of [[r.x-23*d,midY],[r.x+r.width+23*d,midY],[midX,r.y-23*d],[midX,r.y+r.height+23*d]]) {
      const b = badge({x,y})
      if (b.x<crop.x || b.y<crop.y || b.x+b.width>crop.x+crop.width || b.y+b.height>crop.y+crop.height) continue
      if (occupied.some(other=>overlaps(other,b))) continue
      occupied.push(b)
      return {x,y,value}
    }
    throw Error('No room for number '+value+'. Set number coordinates or widen crop')
  }
  const layers = [], marks = []
  if (spotlight) {
    const holes = targets.map(t=>box(t.rect,'fill="black"')).join('')
    layers.push({input:svg(`<mask id="m" maskUnits="userSpaceOnUse" x="${crop.x}" y="${crop.y}" width="${width}" height="${height}">
      ${box(crop,'fill="white"')}${holes}</mask>${box(crop,'fill="#0c2020" opacity=".40" mask="url(#m)"')}`)})
  }
  for (const [index,target] of targets.entries()) {
    const {rect,arrowFrom,connectorFrom} = target
    const number = target.number ?? (numbered && placeNumber(rect,index+1))
    marks.push(box(rect,`rx="${6*d}" fill="none" stroke="${accent}" stroke-width="${3*d}"`))
    const z = insets[index]
    if (z) {
      const external = target.zoom.source
      if (external && redactions.length) throw Error('External zoom cannot bypass redactions')
      const src = external ? sharp(external,{limitInputPixels:40000000}).autoOrient() : input.clone().extract(extract(rect))
      const meta = external && await src.metadata()
      if (external && (!['png','jpeg','webp'].includes(meta.format) || meta.pages>1)) throw Error('Expected static screenshot for zoom.source')
      const native = external ? meta.autoOrient : rect
      if (Math.abs(native.width*rect.height/rect.width-native.height)>1)
        throw Error('zoom.source aspect ratio differs from target. Recapture the same element')
      details.push({width:px(z.width),native:native.width,zoom:target.zoom.scale})
      const detail = await src.resize({width:px(z.width)}).png().toBuffer()
      layers.push({input:detail,left:px(z.x-crop.x),top:px(z.y-crop.y)})
      marks.push(box(z,`fill="none" stroke="white" stroke-width="${6*d}"`),box(z,`fill="none" stroke="${accent}" stroke-width="${2*d}"`))
    }
    if (number) {
      const {x,y,value} = number
      marks.push(`<circle cx="${x}" cy="${y}" r="${15*d}" fill="${accent}" stroke="white" stroke-width="${2*d}"/>
        <text x="${x}" y="${y+6*d}" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="${17*d}" fill="white">${value}</text>`)
    }
    const start = arrowFrom ?? connectorFrom
    if (start) {
      check({x:start.x-8*d,y:start.y-8*d,width:16*d,height:16*d},crop,'guide start')
      const guide = arrow({x:start.x/d,y:start.y/d},{x:rect.x/d,y:rect.y/d,width:rect.width/d,height:rect.height/d},!!connectorFrom)
      marks.push(d===1 ? guide : `<g transform="scale(${d})">${guide}</g>`)
    }
  }
  layers.push({input:svg(marks.join(''))})
  const base = input.extract(extract(crop))
  if (factor!==1) base.resize(px(width),px(height),{fit:'contain',background:'#00000000'})
  return sharp(await base.composite(layers).png().toBuffer())
}
