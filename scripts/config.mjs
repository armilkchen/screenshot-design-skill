import { readFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import Ajv from 'ajv'
import schema from '../references/configuration.schema.json' with { type: 'json' }

const validate = new Ajv({ allErrors: true }).compile(schema)

export async function load(file) {
  const config = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/,''))
  if (!validate(config)) {
    throw new Error(validate.errors.map(e =>
      (e.instancePath || '/') + ' ' + e.message + ' ' + JSON.stringify(e.params)
    ).join('\n'))
  }
  const base = dirname(resolve(file))
  const views = config.tutorial?.layout === 'steps' ? config.tutorial.steps : [config]
  for (const view of views) {
    view.source = resolve(base,view.source)
    for (const {zoom} of view.focus?.targets??[]) if (zoom?.source) {
      if (view.redactions) throw Error('External zoom.source cannot be used with redactions. Use the masked crop')
      zoom.source = resolve(base,zoom.source)
    }
  }
  return { ...config, exportOptions:config.output, output: resolve(base, config.output.path) }
}
