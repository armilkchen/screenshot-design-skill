import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

test('project install respects agent selection and keeps the old copy on update', t=>{
  const cwd = mkdtempSync(join(tmpdir(),'screenshot install '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  function run(...args) {
    return spawnSync(process.execPath,[resolve('scripts/install.mjs'),'--skip-deps',...args],{
      cwd,encoding:'utf8',env:{...process.env,HOME:cwd,USERPROFILE:cwd}
    })
  }
  const flags = ['--project','--agents=codex']
  const first = run(...flags)
  assert.equal(first.status,0,first.stderr)
  assert.deepEqual(readdirSync(cwd),['.agents'])
  const dest = join(cwd,'.agents','skills','screenshot-design')
  assert.ok(existsSync(join(dest,'npm-shrinkwrap.json')))
  const local = join(dest,'local.txt')
  writeFileSync(local,'keep')
  assert.notEqual(run(...flags).status,0)
  assert.equal(readFileSync(local,'utf8'),'keep')
  const updated = run(...flags,'--force')
  assert.equal(updated.status,0,updated.stderr)
  const backup = join(cwd,'.agents','screenshot-design-backups')
  assert.equal(readFileSync(join(backup,readdirSync(backup)[0],'local.txt'),'utf8'),'keep')
  assert.equal(run('--dir=custom').status,0)
  assert.ok(existsSync(join(cwd,'custom','screenshot-design','SKILL.md')))
  assert.ok(!existsSync(join(cwd,'.claude')))
})

test('fresh default install loads native Sharp, renders and survives npm failure', t=>{
  const cwd=mkdtempSync(join(tmpdir(),'clean codex install '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const home=join(cwd,'codex home')
  const env={...process.env,HOME:cwd,USERPROFILE:cwd,CODEX_HOME:home}
  const run=(args,environment=env)=>spawnSync(process.execPath,[resolve('scripts/install.mjs'),...args],{
    cwd,env:environment,encoding:'utf8',timeout:120000
  })
  const first=run([])
  assert.equal(first.status,0,first.stderr)
  assert.match(first.stdout,/Screenshot Design v\d+\.\d+\.\d+/)
  assert.match(first.stdout,/Target: codex/)
  assert.match(first.stdout,/attach a screenshot/)
  assert.ok(!existsSync(join(cwd,'.cursor')) && !existsSync(join(cwd,'.claude')))
  const dest=join(home,'skills','screenshot-design')
  const sample='examples/configs/33-mosaic.json'
  const out=join(dest,'examples/outputs/33-mosaic.png')
  rmSync(out)
  const result=spawnSync(process.execPath,['scripts/render.mjs',sample],{cwd:dest,encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  const png=readFileSync(out)
  assert.equal(png.readUInt32BE(16),676)
  assert.equal(png.readUInt32BE(20),428)
  const marker=join(dest,'custom.txt')
  writeFileSync(marker,'local')
  const broken=Object.fromEntries(Object.entries(env).filter(([k])=>k.toLowerCase()!=='path'))
  const failed=run(['--force'],{...broken,PATH:cwd})
  assert.match(failed.stderr,/npm ci failed/)
  assert.equal(readFileSync(marker,'utf8'),'local')
  const unrelated=join(cwd,'other','screenshot-design')
  mkdirSync(unrelated,{recursive:true})
  writeFileSync(join(unrelated,'notes'),'safe')
  assert.match(run(['--force','--dir=other']).stderr,/unrelated/)
  assert.equal(readFileSync(join(unrelated,'notes'),'utf8'),'safe')
})
