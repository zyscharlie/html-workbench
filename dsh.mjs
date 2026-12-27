// Expose one bundled skill through the DSH registry, leaving project and user skills first.
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, sep } from 'node:path'

export const name = 'html-workbench'
export const inject = ['skills']
const file = fileURLToPath(new URL('./plugins/html-workbench/skills/html-workbench/SKILL.md', import.meta.url))
const provider = 'html-workbench-bundle'

export function apply(ctx) {
  ctx.skills.registerProvider(() => ({
    name: provider,
    async list({signal} = {}) {
      const raw = await readFile(file, {encoding: 'utf8', signal})
      const header = /^---\r?\nname: html-workbench\r?\ndescription: ([^\r\n]+)\r?\n---\r?\n/.exec(raw)
      if (!header) throw new Error('Invalid HTML Workbench skill metadata')
      return {complete:true, candidates:[{
        name, provider, description:header[1], source:'bundled', rank:600,
        invocation:{modelInvocable:true, userInvocable:true},
        resourceBase:{kind:'directory', path:dirname(file).split(sep).join('/')},
        locator:file
      }]}
    },
    async get(candidate, {signal} = {}) {
      if (candidate.name !== name || candidate.locator !== file) return
      const raw = await readFile(file, {encoding:'utf8', signal})
      const {locator, rank, ...summary} = candidate
      return {...summary, content:raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim()}
    }
  }))
}
