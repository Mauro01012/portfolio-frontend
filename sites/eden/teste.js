import { test } from 'node:test'
import assert from 'node:assert/strict'
import { linkOrcamento, telefoneValido } from './public/orcamento.js'
import worker from './worker.js'
import { readFileSync } from 'node:fs'

const destino = 'https://wa.me/'
test('os atalhos abrem o WhatsApp sem um contato predefinido', () => {
  const html = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8')
  const links = [...html.matchAll(/href="(https:\/\/wa\.me\/\d*)\?text=[^"]+"/g)]
  assert.equal(links.length, 3)
  for (const link of links) assert.equal(link[1], destino)
  assert.doesNotMatch(html, /data-track|equipe\.html|lookup-form/)
})
test('preserva campos, acentos, quebras de linha e caracteres especiais', () => {
  const dados = {
    nome: 'João & Lívia',
    tipo: 'Casamento',
    pessoas: 125,
    local: 'Éden',
    data: '2030-05-15',
    telefone: '+55 (84) 90000-0000',
    detalhes: 'Café + jantar\n50% sem açúcar #2? 🎂',
  }
  const url = new URL(linkOrcamento(destino, dados))
  assert.equal(url.origin + url.pathname, destino)
  assert.equal(url.searchParams.size, 1)
  assert.equal(url.hash, '')
  const texto = url.searchParams.get('text')
  for (const item of [
    dados.nome,
    dados.tipo,
    '125',
    dados.local,
    '15/05/2030',
    dados.telefone,
    dados.detalhes,
  ])
    assert.ok(texto.includes(item))
})
test('orçamento rápido com data em aberto e sem telefone', () => {
  const texto = new URL(
    linkOrcamento(destino, { tipo: '15 anos', pessoas: 70, data: null }),
  ).searchParams.get('text')
  assert.match(texto, /15 anos/)
  assert.match(texto, /A definir/)
  assert.match(texto, /70/)
  assert.doesNotMatch(texto, /undefined|null|Telefone|Detalhes/)
  assert.ok(telefoneValido(''))
  assert.ok(telefoneValido('+55 (84) 90000-0000'))
  assert.ok(!telefoneValido('12'))
})
test('o site não aceita mais pedidos na API nem abre o painel', async () => {
  for (const path of ['pedidos', 'consulta', 'entrar', 'lista', 'atualizar', 'excluir']) {
    const resp = await worker.fetch(
      new Request('https://example.org/api/' + path, { method: 'POST' }),
      {},
    )
    assert.equal(resp.status, 410)
  }
  const antigo = await worker.fetch(new Request('https://example.org/equipe.html'), {})
  assert.equal(antigo.headers.get('location'), 'https://example.org/')
})
