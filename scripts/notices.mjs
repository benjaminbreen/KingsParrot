import { readFileSync, readdirSync } from 'node:fs'

export const notices = [
  'node_modules/three/LICENSE',
  ...readdirSync('art')
    .filter((file) => file.endsWith('.txt'))
    .sort()
    .map((file) => 'art/' + file),
]
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n')
