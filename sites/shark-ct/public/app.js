import { hoje, validar, link } from './pedido.js'
const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s))
const html = document.documentElement
const movimento = matchMedia('(prefers-reduced-motion: no-preference)')
const animar = () => window.gsap && movimento.matches && !html.classList.contains('keys')
document.addEventListener('pointerdown', () => html.classList.remove('keys'), true)
document.addEventListener('keydown', () => html.classList.add('keys'), true)

const menu = $('nav'),
  toggle = $('.menu')
function mostrarMenu(abrir) {
  menu.classList.toggle('open', abrir)
  toggle.setAttribute('aria-expanded', String(abrir))
  toggle.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu')
  if (abrir && animar())
    gsap.fromTo(
      menu,
      { opacity: 0, scale: 0.96 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.18,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'transform,opacity',
      },
    )
}
toggle.addEventListener('click', (e) => {
  const abrir = !menu.classList.contains('open')
  mostrarMenu(abrir)
  if (abrir && !e.detail) $('a', menu).focus()
})
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target) && menu.classList.contains('open')) mostrarMenu(false)
})
document.addEventListener('focusin', (e) => {
  if (!toggle.contains(e.target) && !menu.contains(e.target) && menu.classList.contains('open'))
    mostrarMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    mostrarMenu(false)
    toggle.focus()
  }
})
matchMedia('(max-width:950px)').addEventListener('change', () => mostrarMenu(false))

const miniaturas = $$('.thumbnails button')
const slides = $$('.scene')
const opcoes = $$('.training-list details')
const detalhes = $$('.detail-pics img')
const checks = $$('input[name=treino]')
let indice = 0,
  transicao
function selecionar(novo) {
  const i = (novo + slides.length) % slides.length
  const mudou = indice !== i
  const anterior = slides[indice]
  const avanca = (indice + 1) % slides.length === i
  if (transicao) transicao.progress(1)
  indice = i
  for (let j = 0; j < slides.length; j++) {
    const ativo = i === j
    slides[j].classList.toggle('active', ativo)
    $('img', slides[j]).setAttribute('aria-hidden', String(!ativo))
    miniaturas[j].setAttribute('aria-pressed', String(ativo))
    detalhes[j].setAttribute('data-muted', String(!ativo))
    opcoes[j].open = ativo
  }
  $('.current').textContent = checks[i].value
  $('.progress b').textContent = String(i + 1).padStart(2, '0')
  $('.track').style.setProperty('--passo', i * 100 + '%')
  if (mudou && animar()) {
    // A diagonal acompanha a direção do carrossel. Um novo gesto conclui o recorte anterior.
    const inicio = avanca
      ? 'polygon(0% 0%, 0% 0%, -23% 100%, 0% 100%)'
      : 'polygon(123% 0%,100% 0%,100% 100%,100% 100%)'
    const fim = avanca
      ? 'polygon(0% 0%,123% 0%,100% 100%,0% 100%)'
      : 'polygon(0% 0%,100% 0%,100% 100%,-23% 100%)'
    const alvo = slides[i]
    const limpar = () => {
      for (const slide of [anterior, alvo]) {
        slide.style.removeProperty('opacity')
        slide.style.removeProperty('clip-path')
        slide.style.removeProperty('transition')
      }
      transicao = null
    }
    for (const el of [anterior, alvo]) {
      el.style.transition = 'none'
      el.style.opacity = '1'
    }
    transicao = gsap
      .timeline({ onComplete: limpar })
      .fromTo(
        alvo,
        { clipPath: inicio },
        { clipPath: fim, duration: 0.48, ease: 'power2.inOut' },
        0,
      )
      .fromTo(
        $('img', alvo),
        { scale: 1.045 },
        { scale: 1, duration: 0.57, ease: 'power3.out', overwrite: true, clearProps: 'transform' },
        0,
      )
    gsap.fromTo(
      '.current',
      { opacity: 0.3, x: 8 },
      {
        opacity: 1,
        x: 0,
        duration: 0.24,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'transform,opacity',
      },
    )
  }
}
movimento.addEventListener('change', () => transicao?.progress(1))
miniaturas.forEach((m, i) => m.addEventListener('click', () => selecionar(i)))
$('.next').addEventListener('click', () => selecionar(indice + 1))
$('.prev').addEventListener('click', () => selecionar(indice - 1))
$('.rail').addEventListener('keydown', (e) => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return
  e.preventDefault()
  selecionar(indice + (e.key === 'ArrowLeft' ? -1 : 1))
  if (e.target.closest('.thumbnails')) miniaturas[indice].focus()
})
const tela = $('.scenes')
let toque = null
tela.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !e.isPrimary) {
    toque = null
    return
  }
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY }
  tela.setPointerCapture(e.pointerId)
})
tela.addEventListener('pointerup', (e) => {
  if (toque?.id !== e.pointerId) return
  const dx = e.clientX - toque.x
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(e.clientY - toque.y) * 1.3)
    selecionar(indice + (dx > 0 ? -1 : 1))
  toque = null
})
tela.addEventListener('pointercancel', () => {
  toque = null
})

for (const d of $$('details')) {
  d.addEventListener('toggle', () => {
    if (!d.open) return
    const i = opcoes.indexOf(d)
    if (i !== -1 && indice !== i) selecionar(i)
    if (animar())
      gsap.fromTo(
        d.lastElementChild,
        { y: 7 },
        { y: 0, duration: 0.21, ease: 'power3.out', overwrite: true, clearProps: 'transform' },
      )
  })
}
function abrirAncora() {
  const i = opcoes.findIndex((el) => '#' + el.id === location.hash)
  if (i >= 0) selecionar(i)
}
abrirAncora()
window.addEventListener('hashchange', abrirAncora)

const caixa = $('dialog'),
  form = $('form'),
  campos = form.elements
const datas = $('.dates')
function erro(nome, msg = '') {
  $('#erro-' + nome).textContent = msg
  campos[nome].setAttribute('aria-invalid', String(Boolean(msg)))
}
function atualizarDatas() {
  const flex = campos.duracao.value === 'viagem'
  datas.hidden = !flex
  for (const campo of ['inicio', 'fim']) {
    campos[campo].disabled = !flex
    campos[campo].min = hoje()
    erro(campo)
  }
}
campos.duracao.addEventListener('change', atualizarDatas)
for (const campo of ['inicio', 'fim'])
  campos[campo].addEventListener('input', () => {
    erro(campo)
    if (campo === 'inicio') erro('fim')
  })
let ultimaEscolha
function abrir(btn) {
  const escolhido = btn.hasAttribute('data-training') ? Number(btn.dataset.training) : indice
  // Mantém escolhas adicionais ao reabrir o mesmo pedido.
  if (ultimaEscolha !== escolhido)
    checks.forEach((c, i) => {
      c.checked = i === escolhido
    })
  else if (btn.hasAttribute('data-training')) checks[escolhido].checked = true
  ultimaEscolha = escolhido
  if (btn.dataset.term) campos.duracao.value = btn.dataset.term
  atualizarDatas()
  caixa.showModal()
  caixa.scrollTop = 0
  if (animar())
    gsap.fromTo(
      caixa,
      { opacity: 0, y: 18, scale: 0.975 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.28,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'transform,opacity',
      },
    )
}
$$('[data-quote]').forEach((b) => b.addEventListener('click', () => abrir(b)))
$('.dismiss').addEventListener('click', () => caixa.close())
caixa.addEventListener('click', (e) => {
  if (e.target === caixa) caixa.close()
})
form.addEventListener('submit', (e) => {
  e.preventDefault()
  const enviado = new FormData(form)
  const pedido = { ...Object.fromEntries(enviado), treino: enviado.getAll('treino') }
  const problemas = validar(pedido)
  for (const campo of ['inicio', 'fim']) {
    if (!datas.hidden && campos[campo].validity.badInput)
      problemas[campo] = 'Complete o dia, mês e ano ou limpe a data.'
    erro(campo, problemas[campo])
  }
  const primeiro = $('input[aria-invalid=true]', form)
  if (primeiro) {
    primeiro.focus()
    return
  }
  window.open(link(pedido), '_blank', 'noopener,noreferrer')
})

const preparar = getComputedStyle($('.pitch')).visibility === 'hidden'
html.classList.add('ready')
if (preparar && animar() && !location.hash) {
  const entrada = gsap.timeline({
    defaults: { ease: 'power3.out', duration: 0.65, clearProps: 'transform,opacity,clipPath' },
  })
  entrada
    .from('.scene.active img', { scale: 1.065, duration: 1.2 }, 0)
    .from('.location', { opacity: 0, x: -14, duration: 0.45 }, 0.03)
    .fromTo(
      'h1 b',
      { yPercent: 28, opacity: 0, clipPath: 'inset(0% -4% 104% -4%)' },
      { yPercent: 0, opacity: 1, clipPath: 'inset(-6% -4% -27% -4%)', stagger: 0.085 },
      0.055,
    )
    .from('.pitch p,.actions', { y: 12, opacity: 0, stagger: 0.07, duration: 0.5 }, 0.31)
    .from('.thumbnails button', { x: 14, opacity: 0, stagger: 0.055, duration: 0.43 }, 0.4)
  function terminar() {
    entrada.progress(1)
    document.removeEventListener('pointerdown', terminar, true)
    document.removeEventListener('keydown', terminar, true)
    movimento.removeEventListener('change', terminar)
  }
  document.addEventListener('pointerdown', terminar, true)
  document.addEventListener('keydown', terminar, true)
  movimento.addEventListener('change', terminar)
  entrada.eventCallback('onComplete', () => {
    document.removeEventListener('pointerdown', terminar, true)
    document.removeEventListener('keydown', terminar, true)
    movimento.removeEventListener('change', terminar)
  })
}
