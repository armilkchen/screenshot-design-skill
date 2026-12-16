import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { prepare } from '../scripts/focus.mjs'
import { load } from '../scripts/config.mjs'

const size = {width:300,height:200}
const source = () => sharp({create:{...size,channels:4,background:'#ffffff'}})
const crop = {x:20,y:30,width:260,height:160}
const rect = {x:40,y:50,width:40,height:40}

test('opaque redaction precedes nonzero crop, spotlight and inset',async()=>{
  const target = {rect,zoom:{x:150,y:60,scale:2}}
  const redaction = {x:50,y:60,width:18,height:18}
  const view = await prepare(source(),size,{crop,spotlight:true,targets:[target]},[redaction])
  const {data,info} = await view.raw().toBuffer({resolveWithObject:true})
  assert.deepEqual([info.width,info.height],[260,160])
  const pixel = (x,y) => [...data.subarray((y*260+x)*4,(y*260+x)*4+4)]
  assert.deepEqual(pixel(36,36),[24,35,37,255])
  assert.deepEqual(pixel(162,62),[24,35,37,255])
  assert.deepEqual(pixel(25,25),[255,255,255,255])
  assert.ok(pixel(100,110)[0]<200)
})

test('mosaic samples only masked pixels at overlaps and survives crop',async()=>{
  const solid = {x:54,y:50,width:8,height:40,style:'solid'}
  const mosaic = {...rect,style:'mosaic'}
  async function render(color,regions) {
    const data = Buffer.alloc(size.width*size.height*3,255)
    for(let y=50;y<90;y++) for(let x=40;x<80;x++){
      const i=(y*size.width+x)*3
      data.fill(x>=54 && x<62 ? color : (x%2)*255,i,i+3)
    }
    const view = await prepare(sharp(data,{raw:{...size,channels:3}}),size,{crop},regions)
    return view.removeAlpha().raw().toBuffer()
  }
  const a = await render(0,[solid,mosaic])
  assert.deepEqual(a,await render(255,[mosaic,solid]))
  const pixel = x=>[...a.subarray((30*260+x)*3,(30*260+x+1)*3)]
  assert.deepEqual(pixel(19),[255,255,255])
  assert.deepEqual(pixel(20),pixel(21))
  assert.ok(pixel(20)[0]>0 && pixel(20)[0]<255)
  assert.deepEqual(pixel(35),[24,35,37])
})

test('invalid bounds and collisions fail before export',async()=>{
  for (const [extra,pattern] of [
    [{number:{x:52,y:66,value:1}},/overlaps/],
    [{zoom:{x:260,y:60,scale:2}},/outside/],
    [{arrowFrom:{x:50,y:55}},/too close/],
    [{rect:{...rect,x:12}},/outside/]
  ]) await assert.rejects(prepare(source(),size,{crop,targets:[{rect,...extra}]}),pattern)
  await assert.rejects(prepare(source(),size,{},[{...rect,x:295}]),/redactions/)
})

function rgb(buf,width,x,y) {
  const i = (y*width+x)*3
  return [...buf.subarray(i,i+3)]
}

test('all focus examples match their saved UI regions',async()=>{
  for (const id of ['07-sidebar','08-layout','09-zoom','10-private','33-mosaic']) {
    const c = await load('examples/configs/'+id+'.json')
    const input = sharp(c.source)
    const size = (await input.metadata()).autoOrient
    const view = await prepare(input.autoOrient(),size,c.focus,c.redactions)
    const {data,info} = await view.removeAlpha().raw().toBuffer({resolveWithObject:true})
    const {padding:p} = c.canvas
    const saved = await sharp(c.output).extract({left:p,top:p,width:info.width,height:info.height}).removeAlpha().raw().toBuffer()
    assert.equal(data.length,saved.length,id)
    // Cross-platform CI keeps geometry and privacy checks. Exact pixels stay local:
    // SVG opacity overlays and fonts can differ across Sharp/libvips builds.
    if (process.env.SD_PORTABLE && c.focus?.spotlight) {
      const crop = c.focus.crop ?? {x:0,y:0,width:size.width,height:size.height}
      assert.deepEqual([info.width,info.height],[crop.width,crop.height],id)
      const source = await sharp(c.source).autoOrient()
        .extract({left:crop.x,top:crop.y,width:info.width,height:info.height})
        .removeAlpha().raw().toBuffer()
      for (const {rect} of c.focus.targets) {
        const x = rect.x-crop.x+Math.min(12,Math.floor(rect.width/2))
        const y = rect.y-crop.y+Math.min(12,Math.floor(rect.height/2))
        assert.deepEqual(rgb(data,info.width,x,y),rgb(source,info.width,x,y),id+' hole')
      }
      const dimmed = rgb(data,info.width,8,8)
      const original = rgb(source,info.width,8,8)
      assert.ok(dimmed.some((channel,i)=>channel<original[i]),id+' dim')
      if (id==='09-zoom') assert.deepEqual(data.subarray(0,info.width*3),saved.subarray(0,info.width*3))
    } else assert.ok(data.equals(saved),id)
  }
})
