import { diaLocal, validar, linkDoPedido } from './mensagem.js'

const $ = (query, scope = document) => scope.querySelector(query)
const $$ = (query, scope = document) => [...scope.querySelectorAll(query)]
const html = document.documentElement
const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
const podeAnimar = () => window.gsap && !reduzir.matches && !html.classList.contains('keyboard')
document.addEventListener('pointerdown', () => html.classList.remove('keyboard'), true)
document.addEventListener('keydown', () => html.classList.add('keyboard'), true)

const menu = $('#nav')
const toggle = $('#toggle')
function navegar(aberto) {
  const mudou = menu.classList.toggle('open', aberto)
  toggle.setAttribute('aria-expanded', String(mudou))
  toggle.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu')
  if (aberto && podeAnimar()) {
    gsap.fromTo(
      menu,
      { opacity: 0, scale: 0.965 },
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
}
toggle.addEventListener('click', (e) => {
  const abrir = !menu.classList.contains('open')
  navegar(abrir)
  if (abrir && !e.detail) $('a', menu).focus()
})
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target) && menu.classList.contains('open')) navegar(false)
})
document.addEventListener('focusin', (e) => {
  if (!menu.contains(e.target) && !toggle.contains(e.target) && menu.classList.contains('open'))
    navegar(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    navegar(false)
    toggle.focus()
  }
})
matchMedia('(max-width:850px)').addEventListener('change', () => navegar(false))

const fotos = $$('.slides img')
const galeria = $('.showcase')
let atual = 0
function mostrar(passo) {
  atual = (atual + passo + fotos.length) % fotos.length
  fotos.forEach((img, i) => img.setAttribute('aria-hidden', String(i !== atual)))
  $('.now').textContent = String(atual + 1).padStart(2, '0')
  $('.status .sr').textContent = fotos[atual].alt
  $('.rule').style.setProperty('--step', atual * 100 + '%')
  if (podeAnimar()) {
    gsap.fromTo(
      '.branch',
      { rotation: passo * 3 },
      { rotation: 0, duration: 0.27, ease: 'power3.out', overwrite: true },
    )
  }
}
$('.back').addEventListener('click', () => mostrar(-1))
$('.next').addEventListener('click', () => mostrar(1))
galeria.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    mostrar(event.key === 'ArrowLeft' ? -1 : 1)
  }
})
const painel = $('.slides')
let gesto
painel.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0) {
    gesto = null
    return
  }
  gesto = { id: e.pointerId, x: e.clientX, y: e.clientY }
  painel.setPointerCapture(e.pointerId)
})
painel.addEventListener('pointerup', (e) => {
  if (gesto?.id !== e.pointerId) return
  const dx = e.clientX - gesto.x
  if (Math.abs(dx) > 43 && Math.abs(dx) > 1.4 * Math.abs(e.clientY - gesto.y))
    mostrar(dx < 0 ? 1 : -1)
  gesto = null
})
painel.addEventListener('pointercancel', () => {
  gesto = null
})

const tipos = $$('.picker details')
const retratos = $$('.print img')
$$('details').forEach((el) => {
  el.addEventListener('toggle', () => {
    if (!el.open) return
    if (tipos.includes(el)) {
      tipos.forEach((item, i) => {
        if (item !== el) item.open = false
        retratos[i].setAttribute('aria-hidden', String(el !== item))
      })
    }
    if (podeAnimar())
      gsap.fromTo(
        el.lastElementChild,
        { y: 6 },
        { y: 0, duration: 0.2, ease: 'power3.out', overwrite: true, clearProps: 'transform' },
      )
  })
})
function fragmento() {
  const alvo = tipos.find((el) => '#' + el.id === location.hash)
  if (alvo) alvo.open = true
}
window.addEventListener('hashchange', fragmento)
fragmento()

const pedido = $('#pedido')
const form = $('#cotacao')
const campos = form.elements
function abrir(botao) {
  if (botao.dataset.quote) campos.tipo.value = botao.dataset.quote
  if (botao.hasAttribute('data-visit')) campos.visita.checked = true
  campos.data.min = diaLocal()
  pedido.showModal()
  pedido.scrollTop = 0
  if (podeAnimar())
    gsap.fromTo(
      pedido,
      { scale: 0.97, opacity: 0, y: 16 },
      {
        scale: 1,
        opacity: 1,
        y: 0,
        duration: 0.28,
        ease: 'power3.out',
        overwrite: true,
        clearProps: 'transform,opacity',
      },
    )
}
$$('[data-quote]').forEach((btn) => btn.addEventListener('click', () => abrir(btn)))
$('.close').addEventListener('click', () => pedido.close())
pedido.addEventListener('click', (event) => {
  if (event.target === pedido) pedido.close()
})
function erro(campo, msg = '') {
  const input = campos[campo]
  $('#' + input.getAttribute('aria-describedby')).textContent = msg
  input.setAttribute('aria-invalid', String(Boolean(msg)))
}
for (const nome of ['pessoas', 'data']) campos[nome].addEventListener('input', () => erro(nome))
form.addEventListener('submit', (e) => {
  e.preventDefault()
  const dados = Object.fromEntries(new FormData(form))
  const problemas = validar(dados)
  if (campos.data.validity.badInput) problemas.data = 'Informe dia, mês e ano ou limpe a data.'
  for (const campo of ['data', 'pessoas']) erro(campo, problemas[campo])
  const primeiro = $('[aria-invalid="true"]', form)
  if (primeiro) {
    primeiro.focus()
    return
  }
  window.open(linkDoPedido(dados), '_blank', 'noopener,noreferrer')
})

// Uma resposta tardia não deve reiniciar a abertura sobre o conteúdo já visível.
const prepararEntrada = getComputedStyle($('.hero')).visibility === 'hidden'
html.classList.add('pronto')
if (prepararEntrada && window.gsap) {
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const entrada = gsap.timeline({
      defaults: { ease: 'power3.out', duration: 0.72, clearProps: 'opacity,transform,clipPath' },
    })
    entrada
      .from('.arch', { clipPath: 'inset(0% 0% 85% 0%)', duration: 0.9, ease: 'power3.inOut' }, 0)
      .from('.slides', { scale: 1.09, duration: 1.25 }, 0)
      .from('.intro h1 > span,.intro em', { opacity: 0, yPercent: 16, stagger: 0.095 }, 0.07)
      .from(
        'h1 em svg',
        { clipPath: 'inset(0 100% 0 0)', duration: 0.58, ease: 'power3.inOut' },
        0.45,
      )
      .from('.lead,.actions', { opacity: 0, y: 13, stagger: 0.08, duration: 0.55 }, 0.26)
      .from('.branch', { opacity: 0, scale: 0.9, rotation: -13, y: 16, duration: 0.67 }, 0.54)
      .from('.rays', { scale: 0.9, opacity: 0, rotation: -14, duration: 0.44 }, 0.68)
    const terminar = () => entrada.progress(1)
    window.addEventListener('keydown', terminar, { once: true })
    window.addEventListener('pointerdown', terminar, { once: true })
    return () => {
      window.removeEventListener('keydown', terminar)
      window.removeEventListener('pointerdown', terminar)
    }
  })
}
