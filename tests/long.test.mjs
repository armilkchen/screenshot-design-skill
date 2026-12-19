import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import sharp from 'sharp'
import {captureLong} from '../scripts/long-capture.mjs'

const raw=file=>sharp(file).removeAlpha().raw().toBuffer()
const segment=(...args)=>spawnSync(process.execPath,['scripts/segment.mjs',...args],{encoding:'utf8'})
async function temp(t) {
  const dir=await mkdtemp(join(tmpdir(),'long shot '))
  t.after(()=>rm(dir,{force:true,recursive:true}))
  return dir
}

test('offline segments cover every source row once and preserve the original',async t=>{
  const dir=await temp(t),file=join(dir,'input.png'),out=join(dir,'parts')
  const width=120,height=720
  const data=Buffer.alloc(width*height*3,255)
  for(let y=0;y<height;y++){
    if(y%240<15||y%240>=225) continue
    for(let x=0;x<width;x+=2)data[(y*width+x)*3]=y%170
  }
  await sharp(data,{raw:{width,height,channels:3}}).png().toFile(file)
  const run=segment(file,out,'235')
  assert.equal(run.status,0,run.stderr)
  const files=(await readdir(out)).filter(f=>f.endsWith('.png')).sort()
  assert.equal(files.length,3)
  assert.ok(Buffer.concat(await Promise.all(files.map(f=>raw(join(out,f))))).equals(data))
  for(const [i,name] of files.entries()){
    const config=JSON.parse(await readFile(join(out,name.replace('.png','.json')),'utf8'))
    assert.deepEqual(config.focus.crop,{x:0,y:240*i,width,height:240})
  }
  assert.notEqual(segment(file,out,'235').status,0)
  assert.ok((await raw(file)).equals(data))
})

test('metadata favors section boundaries and protects short cards',async t=>{
  const dir=await temp(t),input=join(dir,'source.capture.json')
  const png=join(dir,'image.png')
  await sharp({create:{width:100,height:600,channels:3,background:'white'}}).png().toFile(png)
  const config={source:'image.png',width:100,height:600,breaks:[240],avoid:[[0,220],[260,280],[320,600]]}
  await writeFile(input,JSON.stringify(config))
  const result=segment(input,join(dir,'out'),'300')
  assert.equal(result.status,0,result.stderr)
  assert.match(result.stdout,/0, 240, 600/)
  await writeFile(input,JSON.stringify({...config,width:101}))
  assert.match(segment(input,join(dir,'other'),'300').stderr,/dimensions/)
})

test('guide keeps chapter labels with headings and reassembles exactly',async t=>{
  const dir=await temp(t),out=join(dir,'parts')
  const run=segment('examples/long/guide.capture.json',out,'1100')
  assert.equal(run.status,0,run.stderr)
  const parts=(await readdir(out)).filter(f=>f.endsWith('.png')).sort()
  assert.equal(parts.length,3)
  const last=JSON.parse(await readFile(join(out,'part-03.json'),'utf8'))
  assert.ok(Math.abs(last.focus.crop.y-2089)<40)
  const combined=Buffer.concat(await Promise.all(parts.map(f=>raw(join(out,f)))))
  assert.ok(combined.equals(await raw('examples/long/guide.png')))
  const offline=segment('examples/long/guide.png',join(dir,'offline'),'1100')
  assert.equal(offline.status,0,offline.stderr)
  const boundaries=offline.stdout.match(/boundaries: 0, (\d+), (\d+), 3306/)
  assert.ok(boundaries && Math.abs(boundaries[1]-1216)<40 && Math.abs(boundaries[2]-2089)<40)
})

test('reject unsafe cuts and invalid capture arguments',async t=>{
  const dir=await temp(t),file=join(dir,'busy.png')
  const data=Buffer.alloc(60*400*3)
  for(let i=0;i<data.length;i+=6)data[i]=255
  await sharp(data,{raw:{width:60,height:400,channels:3}}).png().toFile(file)
  assert.match(segment(file,join(dir,'out'),'200').stderr,/No clear break/)
  assert.match(segment(file,join(dir,'out'),'0').stderr,/Target height/)
  for(const args of [['--scroll-area'],['#area','--full-page'],['--bad']]){
    const run=spawnSync(process.execPath,['scripts/capture.mjs','http://localhost','prefix',...args],{encoding:'utf8'})
    assert.match(run.stderr,/Usage:/)
  }
})

const browserTest=process.env.SD_BROWSER==='1'?test:test.skip
async function open(t,html,dpr=2){
  const browser=await createRequire(import.meta.url)('playwright').chromium.launch()
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:400,height:240},deviceScaleFactor:dpr})
  await page.setContent('<!doctype html><style>body{margin:0}</style>'+html)
  return page
}

browserTest('full page preserves all rows, a fixed header and footer, and lazy content',async t=>{
  const rows=Array.from({length:17},(_,i)=>'<div style="height:53px;background:rgb('+i*10+',90,80)"></div>').join('')
  const page=await open(t,`<header style="position:fixed;top:0;width:100%;height:38px;background:red"></header>
    <main>${rows}</main><footer style="position:fixed;bottom:0;width:100%;height:27px;background:blue"></footer>
    <script>onscroll=()=>{if(scrollY>300)document.querySelector('main').lastElementChild.style.background='lime'}</script>`)
  const {png,meta}=await captureLong(page,null,2,true)
  assert.ok(meta.tiles>3)
  assert.deepEqual([meta.width,meta.height],[800,1802])
  const pixels=await raw(png)
  for(let y=0;y<meta.height;y++){
    const i=Math.floor(y/106)
    const expected=y<76?[255,0,0]:y>=1802-54?[0,0,255]:i===16?[0,255,0]:[i*10,90,80]
    assert.deepEqual([...pixels.subarray(y*2400,y*2400+3)],expected,'row '+y)
  }
})

browserTest('scroll area excludes borders, retains one sticky header and covers a partial final tile',async t=>{
  const page=await open(t,`<div style="height:320px"></div>
    <div id="list" style="width:270px;height:200px;border:3px solid red;overflow:auto;margin-left:20px">
    <div style="position:sticky;top:0;height:36px;background:lime"></div>
    <div style="height:607px;background:repeating-linear-gradient(#000 0 1px,#fff 1px 7px)"></div></div>`)
  const {png,meta}=await captureLong(page,'#list',2,false)
  assert.deepEqual([meta.width,meta.height],[540,1286])
  await page.locator('#list').evaluate(el=>{el.scrollTop=0;el.style.height='643px'})
  const reference=await page.locator('#list').screenshot()
  const inner=await sharp(reference).extract({left:6,top:6,width:540,height:1286}).removeAlpha().raw().toBuffer()
  assert.ok((await raw(png)).equals(inner))
})

browserTest('reject changing content, non-scrollable targets and oversized captures',async t=>{
  const page=await open(t,'<main style="height:800px"></main><script>onscroll=()=>document.body.style.background=scrollY?"red":"blue"</script>')
  await assert.rejects(captureLong(page,null,2,false),/stable overlap/)
  await page.setContent('<div id="short" style="height:100px"></div>')
  await assert.rejects(captureLong(page,'#short',2,true),/no vertical overflow/)
  await page.setContent('<div style="height:50000px"></div>')
  await assert.rejects(captureLong(page,null,2,false),/too long/)
})
