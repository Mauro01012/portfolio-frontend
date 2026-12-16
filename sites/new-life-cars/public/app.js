import { validar, link } from './orcamento.js'

const $ = (q) => document.querySelector(q)
const $$ = (q) => [...document.querySelectorAll(q)]
const html = document.documentElement
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const animar = () => window.gsap && !motion.matches && !html.classList.contains('keys')
const nav = $('#nav')
const menu = $('.menu')
const dialog = $('dialog')
const form = $('form')
const opcoes = $$('input[name="servicos"]')
let entrada

function animarPainel(el, duration, scale) {
  if (animar())
    gsap.fromTo(
      el,
      { opacity: 0, scale },
      {
        opacity: 1,
        scale: 1,
        ease: 'power3.out',
        duration,
        overwrite: true,
        clearProps: 'opacity,transform',
      },
    )
}
function navegar(aberto) {
  nav.classList.toggle('open', aberto)
  menu.setAttribute('aria-expanded', String(aberto))
  menu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu')
  if (aberto) {
    animarPainel(nav, 0.2, 0.978)
    if (html.classList.contains('keys')) $('nav a').focus()
  }
}
menu.addEventListener('click', () => navegar(!nav.classList.contains('open')))
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) navegar(false)
})
for (const event of ['pointerdown', 'focusin']) {
  document.addEventListener(event, (e) => {
    if (nav.classList.contains('open') && !e.target.closest('nav,.menu')) navegar(false)
  })
}
document.addEventListener(
  'keydown',
  (e) => {
    html.classList.add('keys')
    imediato()
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      navegar(false)
      menu.focus()
    }
  },
  true,
)
document.addEventListener(
  'pointerdown',
  () => {
    html.classList.remove('keys')
    imediato()
  },
  true,
)
matchMedia('(max-width: 965px)').addEventListener('change', () => navegar(false))
function atualizarNav() {
  for (const a of $$('nav a')) {
    if (a.hash === (location.hash || '#inicio')) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
}
window.addEventListener('hashchange', atualizarNav)
atualizarNav()

for (const botao of $$('[data-cotar]')) {
  botao.addEventListener('click', () => {
    if (botao.hasAttribute('data-item'))
      opcoes.forEach((el, i) => (el.checked = i === Number(botao.dataset.item)))
    if (botao.matches('.symptom')) {
      const texto = botao.textContent.trim()
      const relato = form.elements.relato
      const atual = relato.value.trim()
      if (!atual.split('\n').includes(texto)) {
        const novo = atual ? atual + '\n' + texto : texto
        if (novo.length <= relato.maxLength) relato.value = novo
      }
    }
    html.style.setProperty('--scroll-width', window.innerWidth - html.clientWidth + 'px')
    dialog.showModal()
    dialog.scrollTop = 0
    animarPainel(dialog, 0.25, 0.967)
  })
}
$('.close').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})
function avisar(campo, erro) {
  const el = form.elements[campo]
  if (erro) el.setAttribute('aria-invalid', 'true')
  else el.removeAttribute('aria-invalid')
  $('#' + campo + 'Erro').textContent = erro || ''
}
const campos = ['ano', 'km']
for (const campo of campos) form.elements[campo].addEventListener('input', () => avisar(campo))
form.addEventListener('submit', (e) => {
  e.preventDefault()
  const dados = new FormData(form)
  const pedido = { ...Object.fromEntries(dados), servicos: dados.getAll('servicos') }
  const erros = validar(pedido)
  for (const campo of campos) avisar(campo, erros[campo])
  const primeiro = campos.find((c) => erros[c])
  if (primeiro) {
    form.elements[primeiro].focus()
    return
  }
  window.open(link(pedido), '_blank', 'noopener,noreferrer')
})

for (const item of $$('details'))
  item.addEventListener('toggle', () => {
    if (item.open && animar())
      gsap.fromTo(
        item.querySelector('p'),
        { y: -6 },
        { y: 0, duration: 0.22, ease: 'power3.out', overwrite: true, clearProps: 'transform' },
      )
  })

const hero = $('.hero')
const cenas = $$('.scene')
const miniaturas = $$('.preview')
const titulo = $$('h1 span')
const botaoDestaque = $('.actions button')
const destaques = [
  { a: titulo[0].textContent, b: titulo[1].textContent, descricao: $('.lead').textContent },
  {
    a: 'Discos e',
    b: 'pastilhas.',
    descricao: 'Notou ruído ou vibração ao frear? Peça uma avaliação dos freios à oficina.',
    item: 1,
  },
  {
    a: 'Troca de',
    b: 'óleo e filtros.',
    descricao: 'Chegou a hora da troca? Informe o modelo e a quilometragem do seu carro.',
    item: 0,
  },
]
// O texto mais alto reserva o espaço de todas as cenas, inclusive após redimensionar.
const textos = document.createElement('div')
textos.className = 'textos'
const lead = $('.lead')
lead.before(textos)
textos.append(lead)
for (const cena of destaques) {
  const medida = document.createElement('p')
  medida.className = 'medida'
  medida.setAttribute('aria-hidden', 'true')
  medida.textContent = cena.descricao
  textos.append(medida)
}
let atual = 0
let transicao
function imediato() {
  entrada?.progress(1)
  transicao?.progress(1)
}
function mostrar(indice, sentido) {
  indice = (indice + destaques.length) % destaques.length
  if (atual === indice) return
  imediato()
  const anterior = cenas[atual],
    proxima = cenas[indice],
    d = destaques[indice]
  const direcao = sentido ?? Math.sign(indice - atual)
  atual = indice
  cenas.forEach((el, i) => {
    el.setAttribute('aria-hidden', String(i !== atual))
    el.classList.toggle('active', i === atual)
    miniaturas[i].setAttribute('aria-pressed', String(i === atual))
  })
  titulo[0].textContent = d.a
  titulo[1].textContent = d.b
  $('.lead').textContent = d.descricao
  $('.current').textContent = String(indice + 1).padStart(2, '0')
  $('.rail i').style.transform = 'translateX(' + 100 * indice + '%)'
  if (d.item !== undefined) botaoDestaque.dataset.item = String(d.item)
  else delete botaoDestaque.dataset.item
  if (!animar()) return
  transicao = gsap
    .timeline({ defaults: { ease: 'power3.out', overwrite: 'auto' } })
    .fromTo(anterior, { opacity: 1 }, { opacity: 0, duration: 0.42, clearProps: 'opacity' }, 0)
    .fromTo(
      proxima,
      { opacity: 0, xPercent: direcao * 2.1, scale: 1.045 },
      { opacity: 1, xPercent: 0, scale: 1, duration: 0.66, clearProps: 'opacity,transform' },
      0,
    )
    .from(
      titulo,
      {
        opacity: 0,
        yPercent: direcao * 13,
        stagger: 0.043,
        duration: 0.41,
        clearProps: 'opacity,transform',
      },
      0,
    )
    .from(
      '.lead',
      { opacity: 0, y: direcao * 8, duration: 0.34, clearProps: 'opacity,transform' },
      0.065,
    )
    .from('.current', { yPercent: 25 * direcao, duration: 0.19, clearProps: 'transform' }, 0)
}
$('.prev').addEventListener('click', () => mostrar(atual - 1, -1))
$('.next').addEventListener('click', () => mostrar(atual + 1, 1))
miniaturas.forEach((b, i) => b.addEventListener('click', () => mostrar(i)))
hero.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
  e.preventDefault()
  const dir = e.key === 'ArrowRight' ? 1 : -1
  mostrar(atual + dir, dir)
  if (e.target.closest('.previews')) miniaturas[atual].focus({ preventScroll: true })
})
let toque
hero.addEventListener('pointerdown', (e) => {
  toque =
    e.isPrimary && e.pointerType !== 'mouse' && !e.target.closest('a,button')
      ? { id: e.pointerId, x: e.clientX, y: e.clientY }
      : null
})
// O gesto horizontal pertence à galeria. A rolagem vertical e o zoom continuam nativos.
hero.addEventListener(
  'touchmove',
  (e) => {
    if (!toque || !e.cancelable || e.touches.length !== 1) return
    const { clientX, clientY } = e.touches[0]
    const dx = Math.abs(clientX - toque.x)
    if (dx > 8 && dx > 1.5 * Math.abs(clientY - toque.y)) e.preventDefault()
  },
  { passive: false },
)
hero.addEventListener('pointercancel', () => (toque = null))
hero.addEventListener('pointerup', (e) => {
  if (toque?.id !== e.pointerId) return
  const dx = e.clientX - toque.x,
    dy = e.clientY - toque.y
  toque = null
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return
  const dir = dx < 0 ? 1 : -1
  mostrar(atual + dir, dir)
})

const preparado = getComputedStyle($('.intro')).visibility === 'hidden'
html.classList.add('ready')
if (animar() && preparado && scrollY < 10) {
  entrada = gsap
    .timeline({ defaults: { ease: 'power3.out', clearProps: 'opacity,transform' } })
    .from('.scene.active img', { scale: 1.069, transformOrigin: '72% 52%', duration: 1.48 }, 0)
    .from('.location', { x: -12, opacity: 0, duration: 0.6 }, 0)
    .from(titulo, { yPercent: 23, opacity: 0, duration: 0.74, stagger: 0.09 }, 0.045)
    .from(['.lead', '.actions'], { opacity: 0, y: 13, duration: 0.61, stagger: 0.08 }, 0.22)
    .from(['.sequence', '.previews'], { opacity: 0, y: 9, duration: 0.5, stagger: 0.06 }, 0.38)
}
if (animar() && 'IntersectionObserver' in window) {
  const observar = new IntersectionObserver(
    (entradas) => {
      for (const item of entradas) {
        if (!item.isIntersecting) continue
        observar.unobserve(item.target)
        if (!animar()) continue
        const t = item.target
        const op = { ease: 'power3.out', clearProps: 'opacity,transform' }
        if (t.matches('.map')) {
          gsap.timeline({ defaults: op }).from('.vehicle', { xPercent: 9, duration: 0.9 }, 0).from(
            '.point .icon',
            {
              scale: 0.38,
              rotate: -60,
              duration: 0.48,
              stagger: 0.08,
              ease: 'back.out(1.5)',
              transformOrigin: 'center',
            },
            0.2,
          )
        } else if (t.matches('.photo')) {
          gsap.from('.photo img', { ...op, scale: 1.105, duration: 1.17 })
        } else {
          gsap.from('li', { ...op, y: 14, duration: 0.48, stagger: 0.085 })
        }
      }
    },
    { threshold: 0.22 },
  )
  for (const el of $$('.map,.photo,ol')) observar.observe(el)
}
motion.addEventListener('change', () => {
  if (motion.matches && window.gsap) gsap.globalTimeline.getChildren().forEach((t) => t.progress(1))
})
