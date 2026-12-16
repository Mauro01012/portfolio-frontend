import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { projetos } from './projetos.js'

// Um caminho absoluto como /images/foto.webp funciona na raiz local,
// mas sai da pasta do projeto no GitHub Pages.
const raiz = new URL('../dist/', import.meta.url)
const indice = await readFile(new URL('index.html', raiz), 'utf8')
for (const id of projetos) {
  assert.ok(indice.includes(`href="./${id}/"`), `Faltou o link para ${id}`)
  assert.ok(indice.includes(`/tree/main/sites/${id}"`), `Faltou o código de ${id}`)
}

const recursos = new Set()
for (const pasta of ['', ...projetos.map(id => id + '/')]) {
  const arquivo = new URL(pasta + 'index.html', raiz)
  const html = await readFile(arquivo, 'utf8')
  assert.doesNotMatch(html, /https:\/\/wa\.me\/\d/, 'O WhatsApp da demo deve abrir sem destinatário')
  const links = [...html.matchAll(/\b(?:src|href|data-celular)="([^"]+)"/g)].map(m => m[1])
  for (const [, conjunto] of html.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const item of conjunto.split(',')) links.push(item.trim().split(/\s+/)[0])
  }
  for (const link of links) {
    if (/^(?:https?:|#|data:|mailto:|tel:)/i.test(link)) continue
    const url = new URL(link, arquivo)
    if (url.pathname.endsWith('/')) url.pathname += 'index.html'
    recursos.add(url.href)
    if (url.pathname.endsWith('.css')) {
      const css = await readFile(url, 'utf8')
      for (const [, recurso] of css.matchAll(/url\(\s*["']?([^"')\s]+)/g)) {
        if (!/^(?:data:|https?:|#)/.test(recurso)) recursos.add(new URL(recurso, url).href)
      }
    }
  }
}
for (const href of recursos) {
  assert.ok(href.startsWith(raiz.href), `Recurso fora da pasta do site em ${href}`)
  assert.ok((await stat(new URL(href))).isFile(), `Recurso inválido em ${href}`)
}
console.log(`${projetos.length} sites e ${recursos.size} recursos locais verificados.`)
