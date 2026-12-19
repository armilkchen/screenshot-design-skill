import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'

// Work in oriented source pixels. Score blank runs by length, proximity to
// the balanced cut and nearby section starts. Never force a cut through text.
function cuts(pixels,width,height,target,{breaks=[],avoid=[]}) {
  const count=Math.max(1,Math.round(height/target))
  if(count>64) throw Error('Too many segments. Increase target height (max 64 parts)')
  if(count===1) return [0,height]
  const quiet=new Uint8Array(height)
  for(let y=0;y<height;y++){
    const end=(y+1)*width*3
    const first=end-width*3
    let edges=0,contrast=0
    for(let p=end-width*3+3;p<end;p+=3){
      if(Math.abs(pixels[p]-pixels[p-3])+Math.abs(pixels[p+1]-pixels[p-2])+Math.abs(pixels[p+2]-pixels[p-1])>32) edges++
      if(Math.abs(pixels[p]-pixels[first])+Math.abs(pixels[p+1]-pixels[first+1])+Math.abs(pixels[p+2]-pixels[first+2])>36) contrast++
      if(edges>4 || contrast>width*.03) break
    }
    quiet[y]=Number(edges<=4 && contrast<=width*.03)
  }
  // A thin horizontal divider between generous margins is a section gap.
  const margin=Math.max(8,Math.round(width*.015))
  for(let y=margin;y<height-margin;y++){
    if(quiet[y]) continue
    let end=y+1
    while(end<height && !quiet[end]) end++
    if(end-y<=4 && quiet.subarray(y-margin,y).every(Boolean) && quiet.subarray(end,end+margin).every(Boolean))
      quiet.fill(1,y,end)
    y=end
  }
  for(const [a,b] of avoid){
    if(b-a<=target*1.35) quiet.fill(0,Math.max(0,a),Math.max(0,b))
  }
  const candidates=[]
  for(let y=0;y<height;){
    if(!quiet[y]) { y++;continue }
    const a=y
    while(y<height && quiet[y]) y++
    if(y-a>=6) candidates.push({a,b:y})
  }
  const result=[0]
  for(let index=1;index<count;index++){
    const ideal=Math.round(height*index/count)
    let cut,best=Infinity
    for(const {a,b} of candidates){
      if(a>ideal+target*.4 || b<ideal-target*.4) continue
      const mid=b-a>target*.25 ? Math.max(a+3,Math.min(b-3,ideal)) : Math.round((a+b)/2)
      if(mid-result.at(-1)<target*.45 || height-mid<target*.45 || mid-result.at(-1)>16384) continue
      const section=breaks.some(y=>y>=a-2 && y<=b+target*.04)
      const score=Math.abs(mid-ideal)-Math.min(b-a,target*.16)-(section?target*.23:0)
      if(score<best) { best=score;cut=mid }
    }
    if(!cut) throw Error('No clear break near row '+ideal+'. Change target height or use manual focus.crop rectangles')
    result.push(cut)
  }
  return [...result,height]
}

async function main([input,directory,arg,...extra]) {
  if(!input || !directory || extra.length) throw Error('Usage: node scripts/segment.mjs image.png|prefix.capture.json new-directory [target-height-in-pixels]')
  const meta=input.endsWith('.capture.json') ? JSON.parse(await readFile(input,'utf8')) : null
  const file=meta ? resolve(dirname(input),meta.source) : resolve(input)
  const image=sharp(file,{limitInputPixels:40000000})
  const info=await image.metadata()
  if(!['png','jpeg','webp'].includes(info.format)||info.pages>1) throw Error('Expected a static PNG, JPEG or WebP screenshot')
  const {width,height}=info.autoOrient
  if(meta && (meta.width!==width || meta.height!==height)) throw Error('Capture dimensions do not match the screenshot')
  const target=arg===undefined?Math.min(12000,Math.max(32,Math.round(width*1.25))):Number(arg)
  if(!Number.isInteger(target)||target<32||target>16384) throw Error('Target height must be 32–16384 source pixels')
  const pixels=await image.autoOrient().toColourspace('srgb').flatten({background:'#fff'}).raw().toBuffer()
  const rows=cuts(pixels,width,height,target,meta??{})
  const configs=rows.slice(1).map((bottom,index)=>{
    const id='part-'+String(index+1).padStart(2,'0')
    const crop={x:0,y:rows[index],width,height:bottom-rows[index]}
    if(crop.height>16384 || width>16384) throw Error('Part exceeds 16384 pixels. Reduce target height or image width')
    const design={version:'1.0',mode:'focus',source:relative(directory,file).replaceAll('\\','/'),
      canvas:{padding:0,background:'transparent'},image:{frame:'none',radius:0,shadow:'none'},
      focus:{crop},output:{path:id+'.png'}}
    return {file:join(directory,id+'.json'),design}
  })
  await mkdir(dirname(resolve(directory)),{recursive:true})
  await mkdir(directory)
  for(const c of configs) await writeFile(c.file,JSON.stringify(c.design,null,2)+'\n')
  execFileSync(process.execPath,[fileURLToPath(new URL('./render.mjs',import.meta.url)),...configs.map(c=>c.file)],{stdio:'inherit'})
  console.log('Source row boundaries: '+rows.join(', '))
}

main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1})
