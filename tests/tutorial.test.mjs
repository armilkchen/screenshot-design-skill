import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import sharp from 'sharp'
import {prepare} from '../scripts/focus.mjs'
import {composeTutorial} from '../scripts/tutorial.mjs'
import {load} from '../scripts/config.mjs'

async function fixture(t) {
  const dir=await mkdtemp(join(tmpdir(),'tutorial '))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const file=join(dir,'design.json'), out=join(dir,'result.png')
  async function run(config) {
    await writeFile(file,JSON.stringify({...config,output:{path:'result.png'}}))
    return spawnSync(process.execPath,['scripts/render.mjs',file],{encoding:'utf8'})
  }
  return {run,out}
}

test('all four layouts and both directions render repeatably',async t=>{
  const {out}=await fixture(t)
  const files=[]
  for (const id of ['11-markers','12-detail','13-sidebar','14-steps','15-row']) {
    const {exportOptions,...config}=await load('examples/configs/'+id+'.json')
    const path=out+id+'.json'
    await writeFile(path,JSON.stringify({...config,output:{...exportOptions,path:out+id+'.png'}}))
    files.push(path)
  }
  function render() {
    const result=spawnSync(process.execPath,['scripts/render.mjs',...files],{encoding:'utf8'})
    assert.equal(result.status,0,result.stderr)
    return Promise.all(files.map(file=>readFile(file.replace(/json$/,'png'))))
  }
  const first=await render(),second=await render()
  for (const [i,data] of first.entries()) assert.ok(data.equals(second[i]))
  const column=await sharp(first[3]).metadata(),row=await sharp(first[4]).metadata()
  assert.ok(column.height>column.width && row.width>row.height)
})

test('auto badges avoid protected areas and reject impossible placement',async()=>{
  const size={width:200,height:120}
  const input=()=>sharp({create:{...size,channels:3,background:'white'}})
  const rect={x:70,y:40,width:60,height:40}
  const focus={targets:[{rect}],avoid:[{x:20,y:30,width:50,height:60}]}
  const image=await prepare(input(),size,focus,[],true)
  const data=await image.removeAlpha().raw().toBuffer()
  assert.equal(data[(60*200+38)*3],255)
  assert.equal(data[(60*200+144)*3],0)
  await assert.rejects(prepare(input(),size,{targets:[{rect}],crop:rect},[],true),/No room/)
  await assert.rejects(prepare(input(),size,{targets:[{rect,number:{x:30,y:60,value:2}}]},[],true),/order/)
})

test('reject missing zoom or inconsistent sidebar steps',async()=>{
  const focus={targets:[{}]}
  await assert.rejects(composeTutorial({focus,tutorial:{layout:'zoom'}}),/requires/)
  await assert.rejects(composeTutorial({focus,tutorial:{layout:'sidebar',steps:[]}}),/one sidebar/)
})

test('each step masks before crop, wraps escaped text and protects all inputs',async t=>{
  const {run,out}=await fixture(t)
  const source=resolve('examples/inputs/layout.png')
  const crop={x:30,y:40,width:180,height:100}
  const step={source,focus:{crop},redactions:[crop],caption:{title:'一 < 二 & 三',text:'检查中文换行与 Panels '.repeat(5)}}
  const config={mode:'tutorial',version:'1.0',tutorial:{layout:'steps',steps:[step,structuredClone(step)]}}
  const result=await run(config)
  assert.equal(result.status,0,result.stderr)
  const data=await sharp(out).removeAlpha().raw().toBuffer()
  let masked=0
  for (let i=0;i<data.length;i+=3) if(data[i]===24 && data[i+1]===35 && data[i+2]===37) masked++
  assert.ok(masked>=36000)
  delete config.tutorial.steps[1].redactions
  config.tutorial.steps[1].sourceScale=2
  const mixed=await run(config)
  assert.equal(mixed.status,0,mixed.stderr)
  const pixels=await sharp(out).removeAlpha().raw().toBuffer()
  let count=0
  for(let i=0;i<pixels.length;i+=3) if(pixels[i]===24 && pixels[i+1]===35 && pixels[i+2]===37) count++
  assert.equal(count,180*100+90*50)
  config.tutorial.steps[1].source=out
  assert.match((await run(config)).stderr,/overwrite/)
  assert.match((await run({...config,source})).stderr,/must NOT/)
})
