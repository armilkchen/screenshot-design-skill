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
  let agents = ['codex']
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
  const targets = dirs.length ? dirs.map(dir=>['custom',dir]) : agents.map(a=>[a,paths[a]])
  return new Map(targets.map(([agent,dir])=>[resolve(dir,name),agent]))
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
      if (run.status!==0) throw Error('npm ci failed for '+dest+'. Check npm access, network and Node version. Retry the same command. No replacement was made here.')
      const check = spawnSync(process.execPath,['-e',"require('sharp'); require('ajv')"],{cwd:stage,encoding:'utf8'})
      if (check.status!==0) throw Error('Cannot load Sharp or Ajv. Check native optional packages and CPU support. Existing installation unchanged. '+check.stderr.split('\n').find(line=>line.startsWith('Error:')))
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
      if (backup) {
        try { renameSync(backup,dest) }
        catch { throw Error('Restore the previous installation from '+backup+' to '+dest+' after closing files in use.') }
      }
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
  --agents=claude-code,codex,cursor  Select one or more agents (default: codex)
  --dir=PATH   Use only this skills directory (repeatable)
  --force      Update an existing install and keep a backup
  --skip-deps  Copy only, without npm ci`)
} else {
  try {
    const [major,minor] = process.versions.node.split('.').map(Number)
    if (major<22 || (major===22 && minor<12)) throw Error('Install Node.js 22.12 or newer and try again.')
    console.log('Screenshot Design v'+pkg(source).version)
    for (const [dest,agent] of destinations(args)) {
      console.log('Target: '+agent)
      install(dest,args.includes('--force'),args.includes('--skip-deps'))
    }
    if (args.includes('--skip-deps')) console.log('Run npm ci in each installation directory before use.')
    console.log('Open a new session and attach a screenshot. Try this prompt:')
    console.log('Use screenshot-design to prepare this screenshot for a blog post. Keep the full UI and add no text.')
  } catch (error) {
    console.error(error.message)
    console.error('Check the target directory and write permissions. Run with --help for installation options.')
    process.exitCode = 1
  }
}
