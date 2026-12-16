import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { diaLocal, validar, linkDoPedido } from './public/mensagem.js'

const texto = (dados) => new URL(linkDoPedido(dados)).searchParams.get('text')
test('Todos os links permitem escolher o contato', () => {
  const site = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8')
  const u = new URL(linkDoPedido({}))
  assert.equal(u.origin + u.pathname, 'https://wa.me/')
  assert.equal(
    [...site.matchAll(/wa\.me\/(\d*)(?=\?text=)/g)].filter((m) => m[1] === '').length,
    2,
  )
})
test('Data local na virada do dia em Campinas', () => {
  assert.equal(diaLocal(new Date('2027-01-01T02:45:00Z')), '2026-12-31')
  assert.equal(diaLocal(new Date('2027-01-01T03:01:00Z')), '2027-01-01')
})
test('Datas impossíveis e anteriores', () => {
  for (const data of ['2027-02-29', '2026-10-02', '2027-18-01', '2027-02-30', '1'])
    assert.ok(validar({ data }, '2026-12-15').data)
  for (const data of ['2026-12-15', '2028-02-29', ''])
    assert.deepEqual(validar({ data }, '2026-12-15'), {})
})
test('Números inteiros positivos e campo opcional', () => {
  for (const pessoas of ['-10', '0', '1.5', '1,2', '1e3', 'abc', '000'])
    assert.ok(validar({ pessoas }).pessoas)
  for (const pessoas of ['30', '', ' 75 ']) assert.deepEqual(validar({ pessoas }), {})
})
test('Consulta sem data, sem linhas vazias ou campos incompletos', () => {
  assert.deepEqual(validar({}), {})
  assert.match(texto({}), /datas disponíveis/)
  assert.doesNotMatch(
    texto({ nome: '   ', obs: ' ' }),
    /undefined|null|NaN|nome é|Evento:|Data:|visita|Observações:|Convidados:/,
  )
})
test('Visita, dados com acentos, quebras de linha e símbolos', () => {
  const pedido = {
    tipo: 'Aniversário',
    pessoas: '42',
    nome: 'Luís & Ana',
    data: '2027-04-18',
    turno: 'Tarde',
    visita: 'sim',
    obs: 'Som + DJ? 100%\nMesa #4 & 5',
  }
  const mensagem = texto(pedido)
  for (const t of ['18/04/2027', 'Luís & Ana', '42', 'Aniversário', 'Tarde', 'visita', pedido.obs])
    assert.ok(mensagem.includes(t))
  const url = new URL(linkDoPedido(pedido))
  assert.equal(url.searchParams.size, 1)
  assert.equal(url.hash, '')
})
