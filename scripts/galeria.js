import assert from 'node:assert/strict'
import { cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { projetos } from './projetos.js'

// A ordem da vitrine é editorial. Os nomes dos sites vêm dos próprios READMEs.
const vitrine = [
  ['new-life-cars', 'Serviços', 'Selecione peças no carro ou descreva o problema para pedir um orçamento.'],
  ['cantinho-das-flores', 'Lojas', 'Compare arranjos por ocasião e escolha entre entrega e retirada.'],
  ['eden', 'Eventos', 'Conheça os salões por fotos e leve a escolha para o pedido de orçamento.'],
  ['shark-ct', 'Serviços', 'Consulte horários e monte um pedido de treino por diária ou mensalidade.'],
  ['brinca-kids', 'Eventos', 'Combine brinquedos e decoração em um único pedido para a festa.'],
  ['casa-dos-cabelos', 'Lojas', 'Salve modelos favoritos para comparar ou agende uma visita à loja.'],
  ['auto-escola-penha', 'Serviços', 'Escolha a categoria de habilitação e consulte as aulas para carro ou moto.'],
  ['adez', 'Eventos', 'Use uma foto de referência da galeria ao consultar uma data.'],
  ['pet-com-carinho', 'Serviços', 'Escolha banho e tosa de acordo com o porte e a pelagem do pet.'],
  ['la-e-le', 'Eventos', 'Planeje a festa com a data e o número de convidados ou marque uma visita.'],
  ['donnas-hair', 'Serviços', 'Monte uma consulta com o serviço, o comprimento do cabelo e o horário.'],
  ['giga-eventos', 'Eventos', 'Informe o tamanho da festa e consulte a disponibilidade do espaço.'],
]
assert.deepEqual(vitrine.map(([id]) => id).sort(), projetos, 'Confira os projetos da galeria')
const escapar = texto => texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const raiz = fileURLToPath(new URL('../', import.meta.url))
const destino = join(raiz, 'dist')
const repo = 'https://github.com/Mauro01012/portfolio-frontend'

async function montar(pasta) {
  await cp(join(raiz, 'galeria'), pasta, { recursive: true })
  await mkdir(join(pasta, 'previas'))
  const cards = []
  for (const [id, grupo, resumo] of vitrine) {
    const origem = join(raiz, 'sites', id)
    const readme = await readFile(join(origem, 'README.md'), 'utf8')
    const titulo = escapar(readme.match(/^# (.+)/m)[1].trim())
    await cp(join(origem, 'public'), join(pasta, id), {
      recursive: true, filter: caminho => basename(caminho) !== '_headers',
    })
    for (const foto of [id + '.jpg', id + '-mobile.jpg']) {
      await cp(join(raiz, 'previas', foto), join(pasta, 'previas', foto))
    }
    cards.push(`<article data-grupo="${grupo}">
      <a href="./${id}/" class="demo">
        <div class="tela">
          <img src="previas/${id}.jpg" data-celular="previas/${id}-mobile.jpg"
            width="1440" height="900" alt="" ${cards.length > 1 ? 'loading="lazy"' : ''}>
        </div>
        <h2>${titulo}<svg aria-hidden="true"><use href="#abrir"/></svg></h2>
      </a>
      <p>${escapar(resumo)}</p>
      <a class="codigo" href="${repo}/tree/main/sites/${id}" aria-label="Código de ${titulo}">
        <svg aria-hidden="true"><use href="#codigo"/></svg>Código
      </a>
    </article>`)
  }
  const arquivo = join(pasta, 'index.html')
  const modelo = await readFile(arquivo, 'utf8')
  assert.ok(modelo.includes('<!-- projetos -->'))
  await writeFile(arquivo, modelo.replace('<!-- projetos -->', cards.join('\n')))
}

// O Pages recebe apenas arquivos públicos, em uma pasta nova a cada build.
const temporario = await mkdtemp(join(raiz, '.galeria-'))
try {
  await montar(temporario)
  await rm(destino, { recursive: true, force: true })
  await rename(temporario, destino)
  console.log(`Galeria pronta em dist/ com ${vitrine.length} projetos.`)
} finally {
  await rm(temporario, { recursive: true, force: true })
}
