import { writeFileSync } from 'node:fs'
writeFileSync(new URL('../dist-test/package.json', import.meta.url), '{"type":"commonjs"}\n')
