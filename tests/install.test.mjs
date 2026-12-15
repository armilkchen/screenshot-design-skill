import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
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
