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

test('invalid bounds and collisions fail before export',async()=>{
  for (const [extra,pattern] of [
    [{number:{x:52,y:66,value:1}},/overlaps/],
    [{zoom:{x:260,y:60,scale:2}},/outside/],
    [{arrowFrom:{x:50,y:55}},/too close/],
    [{rect:{...rect,x:12}},/outside/]
  ]) await assert.rejects(prepare(source(),size,{crop,targets:[{rect,...extra}]}),pattern)
  await assert.rejects(prepare(source(),size,{},[{...rect,x:295}]),/redactions/)
})

test('all focus examples match their saved UI regions',async()=>{
  for (const id of ['07-sidebar','08-layout','09-zoom','10-private']) {
    const c = await load('examples/configs/'+id+'.json')
    const input = sharp(c.source)
    const view = await prepare(input.autoOrient(),(await input.metadata()).autoOrient,c.focus,c.redactions)
    const {data,info} = await view.removeAlpha().raw().toBuffer({resolveWithObject:true})
    const {padding:p} = c.canvas
    const saved = await sharp(c.output).extract({left:p,top:p,width:info.width,height:info.height}).removeAlpha().raw().toBuffer()
    assert.ok(data.equals(saved),id)
  }
})
