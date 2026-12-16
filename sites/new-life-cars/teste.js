import test from 'node:test'
import assert from 'node:assert/strict'
import { link, validar } from './public/orcamento.js'
const mensagem = (dados) => new URL(link(dados)).searchParams.get('text')

test('Pedido sem destinatário fixo nem campos obrigatórios', () => {
  const url = new URL(link({}))
  assert.equal(url.origin + url.pathname, 'https://wa.me/')
  assert.equal(url.searchParams.size, 1)
  assert.equal(
    mensagem({ nome: ' ', ano: '' }),
    'Olá, New Life Cars!\nGostaria de pedir um orçamento.',
  )
})
test('Pedido completo preserva caracteres, acentos e linhas', () => {
  const dados = {
    servicos: ['Freios', 'Revisão geral'],
    modelo: 'C3 1.6',
    ano: '2018/19',
    nome: '  Léo & Lu  ',
    km: '72010',
    relato: 'Vibração + ruído?\n#1 & 2',
  }
  assert.deepEqual(validar(dados), {})
  assert.equal(
    mensagem(dados),
    'Olá, New Life Cars! Meu nome é Léo & Lu.\nGostaria de pedir um orçamento.\nServiços: Freios, Revisão geral\nCarro: C3 1.6\nAno: 2018/19\nQuilometragem: 72.010 km\nDetalhes: Vibração + ruído?\n#1 & 2',
  )
})
test('Descrição do problema sem diagnóstico', () => {
  const texto = mensagem({ servicos: ['Outro ou não sei'], relato: 'Barulho na frente' })
  assert.match(texto, /Preciso de ajuda/)
  assert.match(texto, /Barulho na frente/)
  assert.doesNotMatch(texto, /undefined|Carro:|Ano:|Quilometragem:/)
})
test('Quilometragem zero, com e sem pontos', () => {
  for (const km of ['0', '20', '75000', '75.000', '1.250.104'])
    assert.deepEqual(validar({ km }), {})
  assert.match(mensagem({ km: '0' }), /0 km/)
  assert.equal(mensagem({ km: '01900' }), mensagem({ km: '1.900' }))
})
test('Rejeita valores negativos ou incompletos', () => {
  for (const km of ['1.2', '-1', '2,5', 'km', '1..000', '-2500', '123.456.12'])
    assert.ok(validar({ km }).km)
})
test('Ano de fabricação e ano do modelo', () => {
  for (const ano of [
    '1999/00',
    '2019',
    '2019/2020',
    '2018/18',
    String(new Date().getFullYear() + 1),
  ])
    assert.deepEqual(validar({ ano }), {})
})
test('Ano inconsistente ou futuro demais', () => {
  for (const ano of [
    '202',
    '2018/12',
    '2000/2101',
    'ano!',
    '0000',
    '2019/',
    '202x',
    String(new Date().getFullYear() + 2),
  ])
    assert.ok(validar({ ano }).ano)
})
