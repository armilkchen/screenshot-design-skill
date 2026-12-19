import sharp from 'sharp'

// Measure actual scroll positions after snapping and lazy layout changes.
async function move(root, pageMode, top) {
  return root.evaluate(async (node,{pageMode,top})=>{
    const el=pageMode ? document.scrollingElement : node
    el.scrollTo({left:0,top,behavior:'instant'})
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const visible=[...el.querySelectorAll('img')].filter(img=>{
      const r=img.getBoundingClientRect()
      return r.bottom>=0 && r.top<innerHeight && img.getClientRects().length && (img.currentSrc || img.src)
    })
    await Promise.race([
      Promise.all([document.fonts.ready,...visible.map(img=>img.decode())]),
      new Promise((_,reject)=>setTimeout(()=>reject(Error('Timed out loading visible images or fonts')),8000))
    ])
    const r=el.getBoundingClientRect()
    if (!pageMode && (Math.abs(r.width-el.offsetWidth)>1 || Math.abs(r.height-el.offsetHeight)>1))
      throw Error('Scaled scroll containers are unsupported')
    const left=pageMode ? 0 : Math.round(r.left)+el.clientLeft
    const y=pageMode ? 0 : Math.round(r.top)+el.clientTop
    const width=pageMode ? innerWidth : el.clientWidth
    const height=pageMode ? innerHeight : el.clientHeight
    if (!width || height<32 || left<0 || y<0 || left+width>innerWidth || y+height>innerHeight)
      throw Error('Scroll area must fit the viewport. Increase viewport size or select its visible scroll container')
    if (el.scrollWidth>width+1) throw Error('Horizontal overflow. Widen the viewport or choose a narrower area')
    return {left,top:y,width,height,total:Math.max(height,el.scrollHeight),offset:el.scrollTop}
  },{pageMode,top},{timeout:15000})
}

// Preserve only geometry, never DOM text or URLs.
async function boundaries(root,pageMode,scale) {
  return root.evaluate((node,{pageMode,scale})=>{
    const el=pageMode ? document.scrollingElement : node
    const origin=pageMode ? 0 : el.getBoundingClientRect().top+el.clientTop
    const breaks=[],avoid=[]
    for (const e of el.querySelectorAll('section,article,h1,h2,h3,h4,figure,img,pre,li,tr,p,[data-shot-section]')) {
      const box=e.getBoundingClientRect()
      if (!box.height || !box.width || ['fixed','sticky'].includes(getComputedStyle(e).position)) continue
      const start=Math.round((box.top-origin)*scale), end=Math.round((box.bottom-origin)*scale)
      if (e.matches('section,article,[data-shot-section]')) breaks.push(start)
      if (e.matches('h1,h2,h3,h4')) {
        // Keep a short section lead-in (e.g. chapter number) with its heading.
        const parent=e.closest('section,article,[data-shot-section]')
        const lead=parent && parent.querySelector('h1,h2,h3,h4')===e && parent.firstElementChild
        const first=lead ? Math.round((lead.getBoundingClientRect().top-origin)*scale) : start
        if (!lead) breaks.push(start)
        avoid.push([start-first<=160*scale ? Math.min(first,start) : start,end+32*scale])
      } else if (!e.matches('section')) avoid.push([start,end])
    }
    return {breaks,avoid}
  },{pageMode,scale})
}

// Join inside a shared run of pixels. Pinned bars at opposite edges are
// discarded naturally. Never guess a seam when content has moved.
function seam(prev,next,delta,stride,scale) {
  const overlap=prev.length/stride-delta
  const minimum=Math.min(8*scale,Math.floor(overlap/2))
  let run=0,best=0,cut
  for (let y=0;y<overlap;y++) {
    const row=next.subarray(y*stride,(y+1)*stride)
    run=row.equals(prev.subarray((delta+y)*stride,(delta+y+1)*stride)) ? run+1 : 0
    if (run>best) {
      best=run
      cut=y+1-Math.ceil(run/2)
    }
  }
  if (!minimum || best<minimum) throw Error('No stable overlap. Check floating controls, virtual lists or changing content')
  return cut
}

export async function captureLong(page,selector,density,auto) {
  const pageMode=!selector
  const root=page.locator(selector??'html')
  await root.waitFor({state:'visible',timeout:12000})
  if (!pageMode) await root.scrollIntoViewIfNeeded()
  const visit=top=>move(root,pageMode,top)
  const limit=({width,total},d)=>width*total*d*d>40000000 || total*d>65535
  let box=await visit(0)
  if (!pageMode && box.total===box.height) throw Error('Selected element has no vertical overflow')
  for(let i=0;box.offset+box.height<box.total;i++){
    if(i>=160 || limit(box,auto?1:density)) throw Error('Page too long or infinite. Select a smaller area or reduce density')
    const before=box.offset
    box=await visit(before+Math.floor(box.height*.8))
    if(box.offset<=before) throw Error('Scroll did not advance. Check scroll snapping or container selection')
  }
  box=await visit(0)
  if(box.offset!==0) throw Error('Cannot reach the start of the scroll area')
  const scale=auto && limit(box,density) ? 1 : density
  if(limit(box,scale)) throw Error('Long capture exceeds 40 MP or 65535 rows. Reduce density or select a smaller area')
  const {width,height,total,left,top}=box
  const hints=await boundaries(root,pageMode,scale)
  const stride=width*scale*3
  const buffer=Buffer.alloc(stride*total*scale)
  let prev,offset=0,tiles=0
  while(true){
    const pos=box.offset*scale
    if(++tiles>256 || !Number.isInteger(pos) || (prev && (pos<=offset || pos-offset>height*scale*.8)))
      throw Error('Unsafe scroll step. Check scroll snapping, virtual content or an infinite feed')
    const bytes=await page.screenshot({animations:'disabled',scale:scale===density?'device':'css'})
    const frame=await sharp(bytes).extract({left:left*scale,top:top*scale,width:width*scale,height:height*scale})
      .removeAlpha().raw().toBuffer()
    const after=await visit(box.offset)
    if(after.offset!==box.offset || after.total!==total || after.width!==width || after.height!==height ||
       after.left!==left || after.top!==top) throw Error('Page changed during capture. Retry after the layout settles')
    const cut=prev ? seam(prev,frame,pos-offset,stride,scale) : 0
    frame.copy(buffer,(pos+cut)*stride,cut*stride)
    if(box.offset+height===total) break
    prev=frame
    offset=pos
    box=await visit(Math.min(total-height,box.offset+Math.floor(height/2)))
  }
  const raw={width:width*scale,height:total*scale,channels:3}
  return {png:await sharp(buffer,{raw}).png().toBuffer(),meta:{
    kind:pageMode?'full-page':'scroll-area',width:raw.width,height:raw.height,sourceScale:scale,tiles,...hints
  }}
}
