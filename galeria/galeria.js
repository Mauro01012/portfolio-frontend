const area = document.querySelector('.projetos')
const artigos = [...area.querySelectorAll('article')]
const estado = document.querySelector('[role="status"]')
const filtros = document.querySelectorAll('[data-filtro]')
const formatos = document.querySelectorAll('[data-formato]')

function selecionar(botoes, atual) {
  for (const botao of botoes) botao.setAttribute('aria-pressed', String(botao === atual))
}

for (const filtro of filtros) {
  const grupo = filtro.dataset.filtro
  const visiveis = artigos.filter(item => !grupo || item.dataset.grupo === grupo)
  const quantidade = document.createElement('small')
  quantidade.textContent = visiveis.length
  filtro.append(quantidade)
  filtro.addEventListener('click', () => {
    selecionar(filtros, filtro)
    for (const artigo of artigos) artigo.hidden = !visiveis.includes(artigo)
    estado.textContent = `${visiveis.length} projetos em ${grupo || 'todas as áreas'}.`
  })
}

for (const formato of formatos) {
  formato.addEventListener('click', () => {
    selecionar(formatos, formato)
    const celular = formato.dataset.formato === 'celular'
    area.classList.toggle('celular', celular)
    for (const img of area.querySelectorAll('img')) {
      img.dataset.computador ??= img.getAttribute('src')
      img.src = img.dataset[formato.dataset.formato]
    }
    estado.textContent = `Prévias para ${formato.dataset.formato}.`
  })
}
document.querySelector('.barra').hidden = false
