import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { test } from 'node:test'
import { pasta, projetos } from './projetos.js'

for (const site of projetos) {
  test(site + ' serve a página, os arquivos locais e os links de demonstração', {
    timeout: 15_000,
  }, async (t) => {
    // A porta 0 deixa o sistema escolher uma porta livre para cada teste.
    const servidor = spawn(process.execPath, ['servidor.js'], {
      cwd: new URL(site + '/', pasta),
      env: { ...process.env, PORT: '0' },
      stdio: ['ignore', 'pipe', 'inherit'],
      windowsHide: true,
    })
    t.after(() => servidor.kill())
    const [aviso] = await once(servidor.stdout, 'data', { signal: t.signal })
    const [origem] = aviso.toString().match(/http:\/\/127\.0\.0\.1:\d+/)
    const pagina = await fetch(origem, { signal: t.signal })
    assert.equal(pagina.status, 200)
    const html = await pagina.text()
    assert.match(html, /<h1\b/)
    const links = [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]*)"/g)]
    assert.ok(links.length > 0)
    for (const [, href] of links) {
      const url = new URL(href)
      assert.equal(url.pathname, '/')
      assert.ok(url.searchParams.get('text'))
    }
    const arquivos = new Set()
    for (const [, caminho] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (caminho.startsWith('#')) continue
      const url = new URL(caminho, origem)
      if (url.origin === origem) arquivos.add(url.href)
    }
    assert.ok(arquivos.size > 0)
    for (const url of arquivos) {
      const resposta = await fetch(url, { method: 'HEAD', signal: t.signal })
      assert.equal(resposta.status, 200, url)
    }
    const privado = await fetch(origem + '/servidor.js', { signal: t.signal })
    assert.equal(privado.status, 404)
  })
}
