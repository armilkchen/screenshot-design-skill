#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const name = 'screenshot-design'
const pkg = dir => JSON.parse(readFileSync(join(dir,'package.json'),'utf8'))

function destinations(args) {
  let agents = ['claude-code','codex','cursor']
  const dirs = []
  let project = false
  for (const arg of args) {
    if (arg === '--project') project = true
    else if (arg === '--global') project = false
    else if (arg.startsWith('--agents=')) agents = arg.slice(9).split(',').map(s=>s.trim())
    else if (arg.startsWith('--dir=') && arg.slice(6).trim()) dirs.push(resolve(arg.slice(6)))
    else if (!['--force','--skip-deps','--yes','-y'].includes(arg)) throw Error('Unknown argument: '+arg)
  }
  const root = project ? process.cwd() : homedir()
  const paths = {
    'claude-code': join(root,'.claude','skills'),
    codex: project ? join(root,'.agents','skills') : join(process.env.CODEX_HOME || join(root,'.codex'),'skills'),
    cursor: join(root,'.cursor','skills'),
    universal: join(root,'.agents','skills')
  }
  for (const agent of agents) if (!Object.hasOwn(paths,agent)) throw Error('Unknown agent: '+agent)
  return [...new Set(dirs.length ? dirs : agents.map(a=>paths[a]))].map(dir=>resolve(dir,name))
}

function install(dest,force,skipDeps) {
  const root = dirname(dest)
  const previous = lstatSync(dest,{throwIfNoEntry:false})
  if (previous) {
    if (!force) throw Error('Already installed at '+dest+'. Use --force to update.')
    if (!previous.isDirectory() || realpathSync(dest)===realpathSync(source) ||
        existsSync(join(dest,'.git')) || !existsSync(join(dest,'SKILL.md')) || pkg(dest).name!==name)
      throw Error('Refusing to replace unrelated directory, checkout, link or source: '+dest)
  }
  mkdirSync(root,{recursive:true})
  const stage = mkdtempSync(join(root,'.screenshot-design-'))
  let backup
  try {
    for (const file of pkg(source).files) cpSync(join(source,file),join(stage,file),{recursive:true})
    if (!skipDeps) {
      const run = spawnSync('npm',['ci','--include=optional','--no-audit','--no-fund'],{
        cwd:stage,stdio:'inherit',shell:process.platform==='win32'
      })
      if (run.status!==0) throw run.error ?? Error('npm ci failed for '+dest)
    }
    if (previous) {
      // Keep backups outside the agent's discovery directory.
      backup = join(dirname(root),'screenshot-design-backups',Date.now().toString())
      mkdirSync(dirname(backup),{recursive:true})
      renameSync(dest,backup)
      console.log('Previous installation:',backup)
    }
    try { renameSync(stage,dest) }
    catch (err) {
      if (backup) renameSync(backup,dest)
      throw err
    }
    console.log('Installed:',dest)
  } finally {
    if (existsSync(stage)) rmSync(stage,{recursive:true,force:true})
  }
}

const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h')) {
  console.log(`npx --yes github:armilkchen/screenshot-design-skill [options]
  --global (default) or --project
  --agents=claude-code,codex,cursor  Select one or more agents
  --dir=PATH   Use only this skills directory (repeatable)
  --force      Update an existing install and keep a backup
  --skip-deps  Copy only, without npm ci`)
} else {
  try {
    for (const dest of destinations(args)) install(dest,args.includes('--force'),args.includes('--skip-deps'))
    console.log('Open a new agent session to use screenshot-design.')
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
