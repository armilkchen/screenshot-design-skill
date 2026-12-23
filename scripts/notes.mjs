import sharp from 'sharp'
import {appearance,drawMark} from './note-styles.mjs'

const right = r => r.x+r.width
const bottom = r => r.y+r.height
const inside = (a,b) => a.x>=b.x && a.y>=b.y && right(a)<=right(b) && bottom(a)<=bottom(b)
const hits = (a,b) => a.x<right(b) && b.x<right(a) && a.y<bottom(b) && b.y<bottom(a)
const svg = (w,h,body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)

// Reject even small strokes in candidate whitespace. Manual placement can use textured areas.
function blank(data,crop,r) {
  const start = ((r.y-crop.y)*crop.width+r.x-crop.x)*3
  for (let y=0;y<r.height;y++) {
    const offset = start+y*crop.width*3
    for (let i=0;i<r.width*3;i++)
      if (Math.abs(data[offset+i]-data[start+i%3])>14) return false
  }
  return true
}

function candidates(r,w,h,gap) {
  const x=Math.round(r.x+(r.width-w)/2), y=Math.round(r.y+(r.height-h)/2)
  return [gap,gap*2,gap*4].flatMap(g=>[
    [right(r)+g,y],[r.x-w-g,y],
    ...[bottom(r)+g,r.y-h-g].flatMap(top=>[x,r.x,right(r)-w].map(left=>[left,top]))
  ]).map(([x,y])=>({x,y,width:w,height:h}))
}

export async function annotate(input,crop,{notes,noteStyle,avoid=[]},scale,redactions) {
  const {width,height,x:left,y:top}=crop
  const protectedAreas=[...avoid,...redactions,...notes.map(n=>n.rect)]
  const base=input.clone().extract({left,top,width,height})
  const pixels=notes.some(n=>!n.position) && await base.clone().flatten({background:'#fff'}).toColourspace('srgb').raw().toBuffer()
  const labels=[], lines=[], guides=[], highlights=[]
  for (const [i,n] of notes.entries()) {
    if (!inside(n.rect,crop)) throw Error('notes/'+i+'/rect outside visible bounds')
  }
  // Reserve explicit positions first, regardless of JSON order.
  for (const [i,n] of [...notes.entries()].sort((a,b)=>Number(!!b[1].position)-Number(!!a[1].position))) {
    const name='notes/'+i
    const style=appearance(n,noteStyle)
    const font=n.fontSize??Math.round(18*scale)
    const pad=Math.round(font*.55), gap=Math.round(font*.7)
    const text=n.text.trim().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    const {data,info}=await sharp({text:{text:`<span foreground="${style.color}">${text}</span>`,
      font:style.fontFamily+' '+font,fontfile:style.fontfile,spacing:Math.round(font*.24),rgba:true}})
      .rotate(style.hand?-2:0,{background:'#00000000'}).png().toBuffer({resolveWithObject:true})
    const w=info.width+2*pad,h=info.height+2*Math.round(pad*.7)
    const box=n.position ? {...n.position,width:w,height:h} :
      candidates(n.rect,w,h,gap).find(r=>inside(r,crop) && !protectedAreas.some(a=>hits(a,r)) && blank(pixels,crop,r))
    if (!box) throw Error(name+': no clear space. Set position manually or split text across lines')
    if (!inside(box,crop)) throw Error(name+' outside visible bounds. Move position or shorten text')
    if (protectedAreas.some(a=>hits(a,box))) throw Error(name+' overlaps target, protected area or another note. Move position')
    protectedAreas.push(box)
    const stroke=Math.max(1,font/12)
    const mark=drawMark(n.rect,style,stroke)
    const marks=style.mark==='highlight'?highlights:lines
    if (mark) marks.push(`<g transform="translate(${n.rect.x-left} ${n.rect.y-top})">${mark}</g>`)
    if (n.leader) {
      // Closest points on facing edges, with a shared midpoint on overlapping axes.
      const edge=(a,b,c,d)=>Math.min(b,Math.max(a,(Math.max(a,c)+Math.min(b,d))/2))
      const point=(a,b)=>[edge(a.x,right(a),b.x,right(b)),edge(a.y,bottom(a),b.y,bottom(b))]
      const [x1,y1]=point(box,n.rect), [x2,y2]=point(n.rect,box)
      const dx=x2-x1,dy=y2-y1
      const bend=style.hand?Math.min(.22,font/Math.max(1,Math.hypot(dx,dy))):0
      const cx=(x1+x2)/2-dy*bend,cy=(y1+y2)/2+dx*bend
      guides.push({name,box,target:n.rect,x1,y1,x2,y2,cx,cy,stroke})
      const curve=bend?`Q${cx-left} ${cy-top} `:'L'
      lines.push(`<path d="M${x1-left} ${y1-top} ${curve}${x2-left} ${y2-top}" fill="none" stroke="${style.line}" stroke-width="${stroke}"/>`)
    }
    const x=box.x-left,y=box.y-top
    if (style.background!=='transparent')
      labels.push({left:x,top:y,input:svg(w,h,`<rect width="${w}" height="${h}" rx="${pad*.65}" fill="${style.background}"/>`)})
    labels.push({left:x+pad,top:y+(h-info.height)/2,input:data})
  }
  for (const {name,box,target,x1,y1,x2,y2,cx,cy,stroke} of guides) {
    const obstacles=protectedAreas.filter(r=>r!==box && r!==target)
    const steps=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)))
    for (let i=0;i<=steps;i++) {
      const t=i/steps
      const at=(a,b,c)=>(1-t)**2*a+2*t*(1-t)*b+t*t*c-stroke/2
      const dot={x:at(x1,cx,x2),y:at(y1,cy,y2),width:stroke,height:stroke}
      if (obstacles.some(r=>hits(dot,r))) throw Error(name+' leader crosses protected content. Move position or disable leader')
    }
  }
  if (lines.length) labels.unshift({left:0,top:0,input:svg(width,height,lines.join(''))})
  if (highlights.length) {
    // Multiply against white paper so the ink darkens only the highlighted background.
    const ink=sharp(svg(width,height,highlights.join('')))
    const {isOpaque}=await base.clone().stats()
    if (isOpaque) ink.flatten({background:'#fff'})
    labels.unshift({left:0,top:0,input:await ink.png().toBuffer(),blend:isOpaque?'multiply':'over'})
  }
  return sharp(await base.composite(labels).png().toBuffer())
}
