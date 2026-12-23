import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import sharp from 'sharp'
import {prepare} from '../scripts/focus.mjs'

const size={width:601,height:301}
const rect={x:230,y:90,width:70,height:30}
const input=()=>sharp({create:{...size,channels:3,background:'#fff'}})
const note={rect,text:'变量 <x>\n说明 & y',fontSize:16,leader:true}

test('pen styles are deterministic and minimal remains the default',async()=>{
  const draw=async(noteStyle,custom={})=>{
    const n={...note,position:{x:10,y:80},...custom}
    return (await prepare(input(),size,{noteStyle,notes:[n]})).png().toBuffer()
  }
  assert.deepEqual(await draw(),await draw('minimal'))
  const results=new Set()
  for (const mark of ['none','box','wave','underline','circle','highlight']) {
    const ink=await draw('handwritten',{mark})
    assert.deepEqual(ink,await draw('handwritten',{mark}))
    results.add(ink.toString('base64'))
  }
  assert.equal(results.size,6)
  assert.notDeepEqual(await draw('minimal'),await draw('minimal',{color:'#ed1212',background:'transparent'}))
})

test('highlighter preserves black type and pixels outside the mark',async()=>{
  const base=Buffer.alloc(size.width*size.height*3,255)
  const offset=x=>(105*size.width+x)*3
  base.fill(0,offset(250),offset(251))
  const source=sharp(base,{raw:{...size,channels:3}})
  const out=await prepare(source,size,{noteStyle:'highlighter',notes:[{rect,text:'test',position:{x:10,y:10}}]})
  const pixels=await out.removeAlpha().raw().toBuffer()
  assert.deepEqual(pixels.subarray(offset(250),offset(251)),Buffer.alloc(3))
  assert.ok(pixels[offset(260)+2]<240)
  assert.deepEqual(pixels.subarray(offset(310),offset(311)),Buffer.alloc(3,255))
})

test('notes preserve native dimensions and source text, avoid busy space and adjacent notes',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'notes '))
  t.after(()=>rm(dir,{recursive:true,force:true}))
  const source=join(dir,'source.png'), output=join(dir,'out.png'), file=join(dir,'notes.json')
  const ink=Buffer.from('<svg width="601" height="301" xmlns="http://www.w3.org/2000/svg"><rect x="230" y="90" width="70" height="30"/><rect x="350" y="90" width="20" height="30"/></svg>')
  await input().composite([{input:ink}]).png().toFile(source)
  const notes=[note,{rect:{...rect,y:175},text:'第二条',position:{x:70,y:160},fontSize:16}]
  await writeFile(file,JSON.stringify({version:'1.0',mode:'focus',source,sourceScale:2,focus:{notes},output:{path:output}}))
  execFileSync(process.execPath,['scripts/render.mjs',file])
  const meta=await sharp(output).metadata()
  assert.deepEqual([meta.width,meta.height],[601,301])
  const region=(file,left,top,width,height)=>sharp(file).extract({left,top,width,height}).removeAlpha().raw().toBuffer()
  assert.deepEqual(await region(output,230,90,160,30),await region(source,230,90,160,30))
  for (const y of [90,160]) assert.ok((await region(output,40,y,180,30)).some(v=>v<230))
})

test('notes reject unsafe manual placement and do not guess when crowded',async()=>{
  const run=(position,avoid=[])=>prepare(input(),size,{notes:[{...note,position}],avoid})
  await assert.rejects(run({x:590,y:270}),/outside visible/)
  await assert.rejects(run({x:230,y:90}),/overlaps target/)
  await assert.rejects(run({x:10,y:90},[{x:210,y:80,width:10,height:80}]),/leader crosses/)
  await assert.rejects(run(undefined,[{x:0,y:0,...size}]),/no clear space/)
  const fixed={...note,position:{x:10,y:10}}
  await assert.rejects(prepare(input(),size,{notes:[fixed,fixed]}),/another note/)
})
