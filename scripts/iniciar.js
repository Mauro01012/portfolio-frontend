import { pasta, projetos } from './projetos.js'

const site = process.argv[2] ?? 'new-life-cars'
if (!projetos.includes(site)) {
  console.error('Escolha um dos projetos abaixo e execute npm start -- <projeto>.')
  console.error(projetos.join('\n'))
  process.exitCode = 1
} else {
  console.log('Abrindo o projeto', site)
  await import(new URL(site + '/servidor.js', pasta))
}
