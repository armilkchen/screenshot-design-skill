import test from 'node:test'
import assert from 'node:assert/strict'
import { link, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import sharp from 'sharp'
import { load } from '../scripts/config.mjs'

const source = resolve('examples/inputs/story.jpg')
const interior = (file,x,y) => sharp(file)
  .extract({left:x+20,top:y+20,width:1496,height:984}).removeAlpha().raw().toBuffer()

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(),'screenshot design '))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const file = join(dir,'config.json')
  const output = join(dir,'test.png')
  const run = async options => {
    await writeFile(file, JSON.stringify({version:'1.0',mode:'beautify',source,output:{path:'test.png'},...options}))
    return spawnSync(process.execPath,['scripts/render.mjs',file],{encoding:'utf8'})
  }
  return {run,output,file}
}

test('five examples preserve UI pixels and reproduce saved PNGs', async t=>{
  const {run,output} = await fixture(t)
  const original = await interior(source,0,0)
  for (const [name,x,y] of [['01-paper',24,24],['02-sage',126,84],['03-browser',64,134],['04-wide',224,46],['05-ink',112,148]]) {
    const file = 'examples/configs/'+name+'.json'
    const config = await load(file)
    const result = await run({canvas:config.canvas,image:config.image})
    assert.equal(result.status,0,result.stderr)
    assert.ok(original.equals(await interior(output,x,y)),name)
    const baseline=await sharp(config.output).metadata(),actual=await sharp(output).metadata()
    assert.deepEqual([actual.width,actual.height],[baseline.width,baseline.height],name)
    if (!process.env.SD_PORTABLE) assert.ok((await readFile(config.output)).equals(await readFile(output)),name)
  }
})

test('custom canvas fits without cropping and preserves alpha', async t=>{
  const {run,output} = await fixture(t)
  const result = await run({canvas:{width:640,height:480,padding:20,background:'transparent'},image:{frame:'none',shadow:'none'}})
  assert.equal(result.status,0,result.stderr)
  const {data,info} = await sharp(output).raw().toBuffer({resolveWithObject:true})
  assert.deepEqual([info.width,info.height,info.channels],[640,480,4])
  const alpha = (x,y)=>data[(640*y+x)*4+3]
  assert.deepEqual([alpha(19,40),alpha(20,40),alpha(619,439),alpha(620,440)],[0,255,255,0])
})

test('4:3 stays exact for the small button captured during host tests', async t=>{
  const {run,output}=await fixture(t)
  const result=await run({source:resolve('examples/inputs/host-button.png'),canvas:{ratio:'4:3',padding:24}})
  assert.equal(result.status,0,result.stderr)
  const {width,height}=await sharp(output).metadata()
  assert.deepEqual([width,height],[364,273])
})

test('2x canvas keeps original 2x pixels, warns on unreadable display and lossless optimization is stable',async t=>{
  const {run,output}=await fixture(t)
  const cfg={source:resolve('examples/inputs/cta-2.element.png'),sourceScale:2,textHeight:28,
    canvas:{width:220,height:80,padding:10},image:{frame:'none',shadow:'none'},
    output:{path:'test.png',scale:2,displayWidth:110}}
  const result=await run(cfg)
  assert.equal(result.status,0,result.stderr)
  assert.match(result.stdout,/7.0px/)
  assert.match(result.stderr,/Small text/)
  const {width,height}=await sharp(output).metadata()
  assert.deepEqual([width,height],[440,160])
  const raw=await sharp(cfg.source).removeAlpha().raw().toBuffer()
  const crop=await sharp(output).extract({left:34,top:34,width:372,height:92}).removeAlpha().raw().toBuffer()
  assert.ok(raw.equals(crop))
  const first=await sharp(output).raw().toBuffer()
  cfg.output.optimize=true
  assert.equal((await run(cfg)).status,0)
  assert.ok(first.equals(await sharp(output).raw().toBuffer()))
  cfg.output.scale=5
  assert.notEqual((await run(cfg)).status,0)
})

test('external element preserves native detail, blocks redaction bypass and overwrites',async t=>{
  const {run,output}=await fixture(t)
  const cfg=JSON.parse(await readFile('examples/configs/23-hires.json','utf8'))
  const zoom=cfg.focus.targets[0].zoom
  cfg.source=resolve('examples/configs',cfg.source)
  zoom.source=resolve('examples/configs',zoom.source)
  cfg.output.path='test.png'
  const result=await run(cfg)
  assert.equal(result.status,0,result.stderr)
  assert.doesNotMatch(result.stderr,/Zoom needs/)
  const area={left:20,top:20,width:704,height:144}
  const native=await sharp(zoom.source).extract(area).removeAlpha().raw().toBuffer()
  const actual=await sharp(output).extract({...area,left:52+zoom.x-cfg.focus.crop.x,top:52+zoom.y-cfg.focus.crop.y}).removeAlpha().raw().toBuffer()
  assert.ok(native.equals(actual))
  assert.match((await run({...cfg,redactions:[cfg.focus.crop]})).stderr,/redactions/)
  zoom.source=output
  assert.match((await run(cfg)).stderr,/overwrite/)
  delete zoom.source
  assert.match((await run(cfg)).stderr,/Zoom needs 744px/)
})

test('2x tutorial scales the screenshot, caption and canvas together',async t=>{
  const {run,output}=await fixture(t)
  const cfg=JSON.parse(await readFile('examples/configs/13-sidebar.json','utf8'))
  cfg.source=resolve('examples/configs',cfg.source)
  cfg.output={path:'test.png',scale:2}
  const result=await run(cfg)
  assert.equal(result.status,0,result.stderr)
  const {width,height}=await sharp(output).metadata()
  assert.deepEqual([width,height],[1580,690])
  assert.match(result.stderr,/Low resolution/)
})

test('reject invalid schema, impossible layout and source overwrite', async t=>{
  const {run,output} = await fixture(t)
  for (const [options,pattern] of [
    [{canvas:{ratio:'4:3',width:300,height:200}},/canvas/],
    [{canvas:{width:300}},/height/],
    [{image:{blur:5}},/blur/],
    [{canvas:{width:100,height:100,padding:50}},/padding/],
    [{canvas:{width:10000,height:10000}},/40 MP/],
    [{output:{path:'config.json'}},/pattern/],
  ]) assert.match((await run(options)).stderr,pattern)
  await writeFile(output,'keep')
  assert.match((await run({source:output})).stderr,/overwrite/)
  assert.equal(await readFile(output,'utf8'),'keep')
})

test('an output hard link cannot overwrite the design JSON', async t=>{
  const {file,output,run}=await fixture(t)
  await writeFile(file,'')
  await link(file,output)
  assert.match((await run({})).stderr,/overwrite configuration/)
  assert.equal(JSON.parse(await readFile(file,'utf8')).mode,'beautify')
})

test('EXIF orientation precedes crop and masking, extreme ratios fail cleanly', async t=>{
  const {run,output}=await fixture(t)
  const input=output+'.jpg'
  await sharp({create:{width:120,height:60,channels:3,background:'white'}}).jpeg().withMetadata({orientation:6}).toFile(input)
  const crop={x:5,y:75,width:48,height:30}
  const result=await run({mode:'focus',source:input,focus:{crop},redactions:[crop],image:{frame:'none',shadow:'none'},canvas:{padding:0}})
  assert.equal(result.status,0,result.stderr)
  const data=await sharp(output).removeAlpha().raw().toBuffer()
  assert.deepEqual(data,Buffer.alloc(48*30*3,Buffer.from([24,35,37])))
  await sharp({create:{width:1,height:10000,channels:3,background:'white'}}).jpeg().toFile(input)
  assert.match((await run({source:input,canvas:{width:100,height:100,padding:0}})).stderr,/Too little space/)
})
