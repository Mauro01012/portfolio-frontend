import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { modelos, pedido, numero, hoje } from './public/catalogo.js'

function mensagem(...args) {
  const url = new URL(pedido(...args))
  assert.equal(url.origin + url.pathname, 'https://wa.me/')
  assert.equal(url.searchParams.size, 1)
  assert.equal(url.hash, '')
  const texto = url.searchParams.get('text')
  assert.doesNotMatch(texto, /undefined|null/)
  return texto
}

test('links de contato e imagens dos modelos', () => {
  const html = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8')
  const urls = Array.from(html.matchAll(/href="(https:\/\/wa\.me\/\d*)\?text=[^"]+"/g))
  assert.ok(urls.length >= 3)
  for (const entry of urls) assert.equal(entry[1], 'https://wa.me/' + numero)
  assert.equal(new Set(modelos.map((m) => m.id)).size, 6)
  for (const item of modelos) assert.ok(existsSync(new URL('public/images/' + item.id + '.webp', import.meta.url)))
})
test('preferências, caracteres especiais e quebras de linha', () => {
  const dados = {
    nome: 'Ana & Júlia',
    notas: 'Valor + frete?\nCor #2, 50% 💜',
    textura: 'Ondulado',
    tom: 'Ruivo',
    comprimento: 'Médio',
  }
  const texto = mensagem(dados, [modelos[0]])
  for (const value of Object.values(dados)) assert.ok(texto.includes(value))
  assert.ok(texto.includes(modelos[0].nome))
})
test('lista de favoritos e orientação sem peça definida', () => {
  const texto = mensagem({}, modelos)
  for (const m of modelos) assert.ok(texto.includes(m.nome) && texto.includes(m.peca))
  assert.match(mensagem({ peca: 'Quero orientação' }), /ajuda para escolher/)
})
test('a visita solicita confirmação de data e período', () => {
  assert.match(hoje(), /^\d{4}-\d{2}-\d{2}$/)
  const texto = mensagem({ dia: '2030-10-03', periodo: 'Manhã' }, [], true)
  assert.match(texto, /03\/10\/2030/)
  assert.match(texto, /Manhã/)
  assert.match(texto, /horários estão disponíveis/)
  assert.doesNotMatch(texto, /orçamento/)
})
