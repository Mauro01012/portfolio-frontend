import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { numero, veiculos, opcoesValidas, orcamento } from './public/dados.js'
const texto = (dados) => new URL(orcamento(dados)).searchParams.get('text')
const aluno = {
  nome: '  Luís & Ana  ',
  objetivo: 'primeira',
  veiculo: 'carro',
  cambio: 'Automático',
  aulas: 'Comparar pacotes e aulas avulsas',
  turno: 'Tarde',
  notas: 'Baliza #4 + subida, 100% prática 🚗',
}
test('A página e o orçamento permitem escolher o contato', () => {
  const u = new URL(orcamento(aluno))
  assert.equal(u.origin + u.pathname, 'https://wa.me/')
  assert.equal(u.hash, '')
  assert.equal(u.searchParams.size, 1)
  const links = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8').match(/https:\/\/wa\.me\/\d*(?=\?text=)/g)
  assert.equal(links.length, 4)
  assert(links.every((l) => l === 'https://wa.me/' + numero))
})
test('A mensagem para carro transporta todos os dados sem perder acentos nem símbolos', () => {
  const msg = texto(aluno)
  for (const item of [
    aluno.nome.trim(),
    aluno.cambio,
    aluno.notas,
    aluno.turno,
    aluno.aulas,
    'Primeira habilitação',
    'B — Carro',
  ])
    assert(msg.includes(item))
})
test('A consulta de moto exclui o câmbio mesmo quando o usuário já selecionou carro', () => {
  const msg = texto({ ...aluno, veiculo: 'moto' })
  assert.match(msg, /A — Moto/)
  assert.doesNotMatch(msg, /Automático|Câmbio/)
})
test('A adição de categoria restringe as escolhas a A ou B', () => {
  assert.deepEqual(
    opcoesValidas('adicao').map((v) => v.categoria),
    ['B', 'A'],
  )
  assert.doesNotMatch(texto({ ...aluno, veiculo: 'dupla', objetivo: 'adicao' }), /AB|Automático/)
})
test('O pedido de aulas práticas para ambos mantém a opção de câmbio', () => {
  const msg = texto({ ...aluno, veiculo: 'dupla', objetivo: 'pratica' })
  assert.match(msg, /AB — Carro e moto/)
  assert.match(msg, /Aulas práticas/)
  assert.match(msg, /Automático/)
})
test('Dados pessoais em branco não geram campos vazios', () => {
  const msg = texto({ nome: '   ', notas: '' })
  assert.doesNotMatch(msg, /undefined|null|Observações|Meu nome|NaN/)
  assert.match(msg, /orçamento/)
})
test('Todas as opções de veículo têm imagem local', () => {
  for (const v of veiculos) assert(existsSync(new URL('public/images/' + v.id + '.webp', import.meta.url)))
})
