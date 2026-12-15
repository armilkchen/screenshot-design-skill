import { readdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import sharp from 'sharp'
import { load } from './config.mjs'

// Keep candidates separate. Updating reference images is a visual decision.
const dir = await mkdtemp(join(tmpdir(),'screenshot-review-'))
const configs = []
for (const file of (await readdir('examples/configs')).filter(f=>f.endsWith('.json')).sort()) {
  const {exportOptions,...c} = await load(resolve('examples/configs',file))
  const candidate = join(dir,file.replace(/\.json$/,'.png'))
  const config = join(dir,file)
  await writeFile(config,JSON.stringify({...c,output:{...exportOptions,path:candidate}}))
  configs.push({config,candidate,original:c.output})
}
if (!configs.length) throw Error('No examples found')
const run = spawnSync(process.execPath,['scripts/render.mjs',...configs.map(c=>c.config)],{encoding:'utf8'})
if (run.status!==0) throw run.error ?? Error(run.stderr)
const pixels = file=>sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
let changes = 0
for (const {candidate,original} of configs) {
  const [a,b] = await Promise.all([pixels(original),pixels(candidate)])
  if (a.info.width===b.info.width && a.info.height===b.info.height && a.data.equals(b.data)) continue
  changes++
  console.log('Reference:',original,'\nCandidate:',candidate)
}
console.log(`${configs.length} renders, ${changes} changed. Review directory: ${dir}`)
if (changes) process.exitCode=1
