import sharp from 'sharp'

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

export async function annotate(input,crop,{notes,avoid=[]},scale,redactions) {
  const {width,height,x:left,y:top}=crop
  const protectedAreas=[...avoid,...redactions,...notes.map(n=>n.rect)]
  const base=input.clone().extract({left,top,width,height})
  const pixels=notes.some(n=>!n.position) && await base.clone().flatten({background:'#fff'}).toColourspace('srgb').raw().toBuffer()
  const labels=[], lines=[], guides=[]
  for (const [i,n] of notes.entries()) {
    if (!inside(n.rect,crop)) throw Error('notes/'+i+'/rect outside visible bounds')
  }
  // Reserve explicit positions first, regardless of JSON order.
  for (const [i,n] of [...notes.entries()].sort((a,b)=>Number(!!b[1].position)-Number(!!a[1].position))) {
    const name='notes/'+i
    const font=n.fontSize??Math.round(18*scale)
    const pad=Math.round(font*.55), gap=Math.round(font*.7)
    const text=n.text.trim().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    const {data,info}=await sharp({text:{text:`<span foreground="#075b50">${text}</span>`,
      font:'Microsoft YaHei '+font,spacing:Math.round(font*.24),rgba:true}}).png().toBuffer({resolveWithObject:true})
    const w=info.width+2*pad,h=info.height+2*Math.round(pad*.7)
    const box=n.position ? {...n.position,width:w,height:h} :
      candidates(n.rect,w,h,gap).find(r=>inside(r,crop) && !protectedAreas.some(a=>hits(a,r)) && blank(pixels,crop,r))
    if (!box) throw Error(name+': no clear space. Set position manually or split text across lines')
    if (!inside(box,crop)) throw Error(name+' outside visible bounds. Move position or shorten text')
    if (protectedAreas.some(a=>hits(a,box))) throw Error(name+' overlaps target, protected area or another note. Move position')
    protectedAreas.push(box)
    if (n.leader) {
      // Closest points on facing edges, with a shared midpoint on overlapping axes.
      const edge=(a,b,c,d)=>Math.min(b,Math.max(a,(Math.max(a,c)+Math.min(b,d))/2))
      const point=(a,b)=>[edge(a.x,right(a),b.x,right(b)),edge(a.y,bottom(a),b.y,bottom(b))]
      const [x1,y1]=point(box,n.rect), [x2,y2]=point(n.rect,box)
      const stroke=Math.max(1,font/12)
      guides.push({name,box,target:n.rect,x1,y1,x2,y2,stroke})
      lines.push(`<path d="M${x1-left} ${y1-top} L${x2-left} ${y2-top}" stroke="#278377" stroke-width="${stroke}" stroke-linecap="butt"/>`)
    }
    const x=box.x-left,y=box.y-top
    labels.push({left:x,top:y,input:svg(w,h,`<rect width="${w}" height="${h}" rx="${pad*.65}" fill="#dcf5ed"/>`)},
      {left:x+pad,top:y+(h-info.height)/2,input:data})
  }
  for (const {name,box,target,x1,y1,x2,y2,stroke} of guides) {
    const obstacles=protectedAreas.filter(r=>r!==box && r!==target)
    const steps=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)))
    for (let i=0;i<=steps;i++) {
      const dot={x:x1+(x2-x1)*i/steps-stroke/2,y:y1+(y2-y1)*i/steps-stroke/2,width:stroke,height:stroke}
      if (obstacles.some(r=>hits(dot,r))) throw Error(name+' leader crosses protected content. Move position or disable leader')
    }
  }
  if (lines.length) labels.unshift({left:0,top:0,input:svg(width,height,lines.join(''))})
  return sharp(await base.composite(labels).png().toBuffer())
}
