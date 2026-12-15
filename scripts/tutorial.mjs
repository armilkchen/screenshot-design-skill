import sharp from 'sharp'

const paper = '#ffffff'

const escape = str => str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

// Measure the actual wrapped glyphs, including mixed CJK and Latin text.
async function text(str,width,bold,d) {
  const color = bold ? '#153831' : '#40534f'
  const markup = `<span foreground="${color}">${escape(str.trim())}</span>`
  const {data,info} = await sharp({text:{text:markup,rgba:true,width,
    font:'Microsoft YaHei, Noto Sans CJK SC, PingFang SC, sans-serif '+(bold?'bold '+20*d:String(17*d)),wrap:'word-char',spacing:6*d}})
    .png().toBuffer({resolveWithObject:true})
  if (info.width>width || info.height>(bold?84:208)*d) throw Error('Tutorial text too long. Shorten the caption')
  return {input:data,height:info.height}
}

async function caption({title,text:body},n,width,accent,d) {
  const badge = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${32*d}" height="${32*d}" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="16" fill="${accent}"/>
    <text x="16" y="22" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="bold" fill="white">${n}</text></svg>`)
  const heading = await text(title,width-46*d,true,d)
  const layers = [{input:badge,left:0,top:0},{input:heading.input,left:46*d,top:6*d}]
  let height = Math.max(32*d,heading.height+6*d)
  if (body) {
    const desc = await text(body,width-46*d,false,d)
    layers.push({input:desc.input,left:46*d,top:height+7*d})
    height += desc.height+7*d
  }
  return {layers,height}
}

function place(layers,x,y) {
  return layers.map(l=>({...l,left:l.left+x,top:l.top+y}))
}

async function page(width,height,layers) {
  if (width>16384 || height>16384 || width*height>40000000) throw Error('Tutorial too large. Split the steps')
  const view = sharp({create:{width,height,channels:4,background:paper}}).composite(layers)
  // Finish composition before applying the shared canvas resize.
  return {width,height,view:sharp(await view.png().toBuffer())}
}

async function sidebar(shot,steps,accent,d) {
  const column = 336*d, gap=24*d
  const notes = await Promise.all(steps.map((s,i)=>caption(s,i+1,column,accent,d)))
  const total = notes.reduce((h,n)=>h+n.height+gap, -gap)
  const height = Math.max(shot.height,total+gap*2)
  const layers = [{input:await shot.view.resize(shot.width,shot.height,{fit:"contain",background:paper}).png().toBuffer(),left:0,top:Math.floor((height-shot.height)/2)}]
  let top = Math.floor((height-total)/2)
  for (const note of notes) {
    layers.push(...place(note.layers,shot.width+gap,top))
    top += note.height+gap
  }
  return page(shot.width+column+gap*2,height,layers)
}

async function sequence({steps,direction='column'},screenshot,d) {
  const row = direction==='row'
  const width = (row ? 360 : 448)*d, gap=24*d
  const notes = await Promise.all(steps.map((step,i)=>
    caption(step.caption,i+1,width,step.focus?.accent??'#006955',d)))
  const headerHeight = Math.max(...notes.map(note=>note.height))
  let x = gap, y = gap, bottom = 0
  const layers = []
  for (const [i,step] of steps.entries()) {
    const shot = await screenshot(step,false)
    const note = notes[i]
    const {data,info} = await shot.view.resize({width:Math.min(width,shot.width)}).png().toBuffer({resolveWithObject:true})
    shot.placedWidth = info.width
    if (info.height>width*3) throw Error('Step '+(i+1)+' too tall. Crop the relevant panel')
    layers.push(...place(note.layers,x,y))
    const top = y+(row?headerHeight:note.height)+14*d
    layers.push({input:data,left:x+Math.floor((width-info.width)/2),top})
    bottom = Math.max(bottom,top+info.height)
    if (row) x += width+gap
    else y = bottom+gap*1.5
  }
  return page(row?x:width+gap*2,bottom+gap,layers)
}

export async function composeTutorial(config,screenshot,d=1) {
  const {tutorial,focus} = config
  const {layout,steps} = tutorial
  if (layout==='steps') return sequence(tutorial,screenshot,d)
  if (layout==='zoom' && !focus.targets.some(t=>t.zoom)) throw Error('zoom layout requires a target with zoom')
  if (layout==='sidebar' && steps.length!==focus.targets.length) throw Error('Match one sidebar step to each target')
  const shot = await screenshot(config,true)
  return layout==='sidebar' ? sidebar(shot,steps,focus.accent??'#006955',d) : shot
}
