import { readdirSync } from 'node:fs'

export const pasta = new URL('../sites/', import.meta.url)
export const projetos = readdirSync(pasta, { withFileTypes: true })
  .filter((item) => item.isDirectory())
  .map((item) => item.name)
  .sort()
