import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { link, hoje, validar, whatsapp } from './public/pedido.js'
const texto = (d) => new URL(link(d)).searchParams.get('text')
test('O pedido e os atalhos abrem o WhatsApp sem número predefinido', () => {
  assert.equal(whatsapp, 'https://wa.me/')
  const html = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8')
  assert.deepEqual(
    [...html.matchAll(/https:\/\/wa\.me\/\d*(?=\?text=)/g)].map((m) => m[0]),
    [whatsapp, whatsapp],
  )
  assert.ok(link({}).startsWith(whatsapp + '?text='))
})
test('Pedidos vazios omitem campos incompletos', () => {
  assert.match(texto({}), /orçamento/)
  assert.doesNotMatch(
    texto({ treino: [], nome: '  ' }),
    /undefined|null|NaN|nome é|Modalidades:|Observações:|visita|mensal/,
  )
})
test('Plano mensal ignora datas antigas', () => {
  const p = {
    duracao: 'regular',
    treino: ['Musculação', 'Funcional'],
    inicio: '2020-04-25',
    fim: '2020-04-22',
  }
  assert.deepEqual(validar(p), {})
  assert.match(texto(p), /plano mensal/)
  assert.match(texto(p), /Musculação, Funcional/)
  assert.doesNotMatch(texto(p), /2020|dias/)
})
test('Contato com visita, turno, acentos, quebras de linha e caracteres especiais', () => {
  const pedido = {
    nome: 'João & Ana',
    treino: ['HIIT'],
    obs: 'Turno A + B?\n#Verão 100%',
    visita: 'sim',
    turno: 'Manhã',
  }
  const url = new URL(link(pedido))
  assert.equal(url.searchParams.size, 1)
  assert.equal(url.hash, '')
  for (const t of [pedido.nome, pedido.obs, 'visita', 'Manhã', 'HIIT'])
    assert.ok(texto(pedido).includes(t))
})
test('Dias locais e virada do ano em São Paulo', () => {
  assert.equal(hoje(new Date('2027-01-01T02:59Z')), '2026-12-31')
  assert.equal(hoje(new Date('2027-01-01T03:00Z')), '2027-01-01')
})
test('Viagem com um ou vários dias, sem alterar o fuso', () => {
  const p = { duracao: 'viagem', inicio: '2028-02-29', fim: '2028-03-02' }
  assert.deepEqual(validar(p, '2026-12-15'), {})
  assert.match(texto(p), /29\/02\/2028 até 02\/03\/2028/)
  assert.match(texto({ ...p, fim: p.inicio }), /no dia 29\/02\/2028/)
  assert.match(texto({ duracao: 'viagem' }), /curta duração/)
})
test('Validação de datas invertidas, inexistentes ou passadas', () => {
  for (const inicio of ['2026-02-02', '2027-02-29', '2028-04-31', '2027-00-10', 'texto'])
    assert.ok(validar({ duracao: 'viagem', inicio }, '2026-12-15').inicio)
  assert.ok(
    validar({ duracao: 'viagem', inicio: '2027-04-03', fim: '2027-04-01' }, '2026-12-15').fim,
  )
})
