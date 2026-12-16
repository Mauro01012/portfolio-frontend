import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { hoje, pedido, numero, fotos, ocasioes } from './public/dados.js'

const data = {
  nome: '  Júlia & José  ',
  tipo: 'Casamento',
  data: '2030-06-16',
  periodo: 'Noite',
  pessoas: 140,
  notas: 'Decoração #3 + buffet? 100% 🌺',
}
const texto = (url) => new URL(url).searchParams.get('text')

test('O contato do WhatsApp coincide com os links alternativos do HTML', () => {
  const link = new URL(pedido(data))
  assert.equal(link.origin + link.pathname, 'https://wa.me/')
  assert.equal(link.searchParams.size, 1)
  assert.equal(link.hash, '')
  const html = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8')
  const links = html.match(/https:\/\/wa\.me\/\d*(?=\?text=)/g)
  assert.equal(links.length, 3)
  assert(links.every((href) => href === 'https://wa.me/' + numero))
})
test('A data mínima acompanha o horário de Salvador mesmo após a meia-noite UTC', () => {
  assert.equal(hoje(new Date('2030-06-16T02:59:59Z')), '2030-06-15')
  assert.equal(hoje(new Date('2030-06-16T03:00:00Z')), '2030-06-16')
})
test('O orçamento mantém os caracteres, a data no formato brasileiro e a ideia da galeria', () => {
  const msg = texto(pedido(data, false, fotos[0]))
  for (const item of [
    data.nome.trim(),
    data.tipo,
    data.notas,
    '16/06/2030',
    '140',
    data.periodo,
    fotos[0].ideia,
  ])
    assert(msg.includes(item))
})
test('O cliente pode perguntar sobre disponibilidade sem ter data nem número de convidados', () => {
  const msg = texto(pedido())
  assert.match(msg, /Data do evento: A combinar/)
  assert.match(msg, /Convidados: A definir/)
  assert.doesNotMatch(msg, /undefined|null|Meu nome|Observações|Inspiração/)
})
test('O agendamento não envia detalhes exclusivos de um orçamento', () => {
  const msg = texto(pedido(data, true, fotos[0]))
  assert.match(msg, /agendar uma visita/)
  assert.match(msg, /16\/06\/2030/)
  assert.doesNotMatch(msg, /Casamento|Inspiração|Convidados|140/)
})
test('A galeria e os eventos usam arquivos locais e possuem descrições de referência', () => {
  const ids = new Set(fotos.map((f) => f.id))
  assert.equal(ids.size, 6)
  for (const f of fotos) {
    assert(f.ideia && f.alt && f.titulo)
    assert(existsSync(new URL('./public/images/' + f.id + '.webp', import.meta.url)))
  }
  for (const evento of ocasioes) assert(ids.has(evento.id))
})
