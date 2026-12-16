import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { hoje, pedido, telefone, modelos, ocasioes, porId } from './public/dados.js'
const info = {
  nome: '  Luísa & André ',
  ocasiao: 'Aniversário',
  valor: 'R$ 100 a R$ 200',
  data: '2031-02-14',
  modo: 'Entrega',
  bairro: 'Jardim A & B, Embu das Artes',
  detalhes: 'Cartão #1 + flor 100% amarela 🌻',
}
const texto = (url) => new URL(url).searchParams.get('text')
test('O pedido e os atalhos deixam a escolha do contato em aberto', () => {
  const url = new URL(pedido(info))
  assert.equal(url.origin + url.pathname, 'https://wa.me/')
  assert.equal(url.searchParams.size, 1)
  assert.equal(url.hash, '')
  const links = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8').match(/https:\/\/wa\.me\/\d*(?=\?text=)/g)
  assert.equal(links.length, 3)
  assert(links.every((l) => l === 'https://wa.me/' + telefone))
})
test('O pedido sem detalhes é uma consulta válida', () => {
  const msg = texto(pedido({ modo: 'Entrega' }))
  assert.match(msg, /orçamento/)
  assert.doesNotMatch(msg, /undefined|null|Data desejada|Meu nome|Observações|Bairro e cidade/)
})
test('A data mínima respeita a meia-noite de São Paulo', () => {
  assert.equal(hoje(new Date('2031-01-12T02:59:59Z')), '2031-01-11')
  assert.equal(hoje(new Date('2031-01-12T03:00:00Z')), '2031-01-12')
})
test('A entrega inclui as preferências, data brasileira e caracteres especiais', () => {
  const msg = texto(pedido(info, ['girassois']))
  for (const field of [
    info.nome.trim(),
    info.ocasiao,
    info.valor,
    info.bairro,
    info.detalhes,
    '14/02/2031',
    'girassóis',
    'taxa de entrega',
  ])
    assert(msg.includes(field))
})
test('A retirada exclui o bairro e dispensa a taxa de entrega', () => {
  const msg = texto(pedido({ ...info, modo: 'Retirada na loja' }, ['rosas']))
  assert.match(msg, /Retirada na loja/)
  assert.doesNotMatch(msg, /Bairro e cidade|Jardim A|taxa de entrega/)
})
test('A comparação mantém cada escolha uma única vez e exclui itens desconhecidos', () => {
  const msg = texto(pedido(info, ['jardim', 'ausente', 'cafe', 'jardim']))
  assert.match(msg, /comparar os valores/)
  assert.equal(msg.match(/Buquê Jardim/g).length, 1)
  assert.match(msg, /Cesta Bom Dia/)
  assert.doesNotMatch(msg, /ausente|undefined/)
})
test('Todas as ocasiões sugerem presentes do catálogo com imagens locais', () => {
  assert.equal(new Set(modelos.map((m) => m.id)).size, 8)
  for (const grupo of ocasioes) for (const id of grupo.ids) assert(porId(id))
  for (const modelo of modelos) {
    assert(modelo.ideia && modelo.descricao && modelo.nome)
    assert(existsSync(new URL('./public/images/' + modelo.id + '.webp', import.meta.url)))
  }
})
