#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const results = JSON.parse(fs.readFileSync(0, 'utf8'))
const only = new Set(process.argv.slice(2).map((p) => path.resolve(p)))
const inline = []
let removed = 0

for (const result of results) {
  if (only.size && !only.has(result.filePath)) continue
  const messages = result.messages.filter(
    (m) => m.ruleId === 'local/no-comments',
  )
  if (!messages.length) continue
  const lines = fs.readFileSync(result.filePath, 'utf8').split('\n')
  const drop = new Set()
  for (const m of messages) {
    const start = m.line - 1
    const end = m.endLine - 1
    const before = lines[start].slice(0, m.column - 1)
    const after = lines[end].slice(m.endColumn - 1)
    const ownLine = before.trim() === '' && after.trim() === ''
    const jsx = /^\s*\{\s*$/.test(before) && /^\s*\}\s*$/.test(after)
    if (ownLine || jsx) {
      for (let i = start; i <= end; i++) drop.add(i)
    } else {
      inline.push(`${result.filePath}:${m.line}`)
    }
  }
  removed += drop.size
  fs.writeFileSync(
    result.filePath,
    lines.filter((_, i) => !drop.has(i)).join('\n'),
  )
}

console.log(
  JSON.stringify({ removedLines: removed, inlineLeft: inline }, null, 2),
)
