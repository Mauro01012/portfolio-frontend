import { icon } from './icons.js'
import { veiculos, objetivos, opcoesValidas, link, orcamento } from './dados.js'
const $ = (q) => document.querySelector(q)
const all = (q) => [...document.querySelectorAll(q)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const canAnimate = () =>
  window.gsap && !reduced.matches && !document.documentElement.classList.contains('keyboard')
all('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
for (const el of all('[data-chat]'))
  el.href = link('Olá, Auto Escola Penha! Gostaria de tirar uma dúvida sobre as aulas de direção.')
const menu = $('#menu'),
  header = $('#top')
function navigation(open) {
  if (header.classList.contains('open') === open) return
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.innerHTML = icon(open ? 'close' : 'menu')
}
menu.onclick = () => {
  const open = !header.classList.contains('open')
  navigation(open)
  if (open && menu.matches(':focus-visible')) $('#nav a').focus({ preventScroll: true })
}
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes(menu)) navigation(false)
})
document.addEventListener('focusin', (e) => {
  if (!header.contains(e.target)) navigation(false)
})
document.addEventListener('keydown', (e) => {
  document.documentElement.classList.add('keyboard')
  if (e.key === 'Escape' && header.classList.contains('open')) {
    navigation(false)
    menu.focus()
  }
})
document.addEventListener('pointerdown', () => document.documentElement.classList.remove('keyboard'))
matchMedia('(max-width:960px)').addEventListener('change', () => navigation(false))

const scenes = all('.scenes img')
const buttons = all('[data-vehicle]')
const dialog = $('#quote'),
  form = $('#quote form'),
  fields = form.elements
let current = 0,
  swapping
function select(value) {
  const next = (value + veiculos.length) % veiculos.length
  if (next === current) return
  swapping?.progress(1)
  const prev = scenes[current],
    target = scenes[next]
  current = next
  const v = veiculos[next]
  target.classList.add('active')
  if (canAnimate()) {
    swapping = gsap.timeline({
      onComplete: () => {
        prev.classList.remove('active')
        gsap.set(target, { clearProps: 'zIndex,clipPath,opacity' })
      },
    })
    swapping
      .set(target, { zIndex: 1 })
      .fromTo(
        target,
        { clipPath: 'polygon(105% 0%,120% 0%,120% 100%,100% 100%)', opacity: 0.5 },
        {
          clipPath: 'polygon(-10% 0%,120% 0%,120% 100%,-30% 100%)',
          opacity: 1,
          duration: 0.61,
          ease: 'power3.out',
        },
      )
  } else prev.classList.remove('active')
  buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === current)))
  $('.meter i').style.transform = `translateX(${current * 100}%)`
  $('#position').textContent = String(next + 1).padStart(2, '0')
  $('#current').textContent = `${v.nome}, categoria ${v.categoria}`
  if (v.id === 'dupla' && fields.objetivo.value === 'adicao') fields.objetivo.value = 'primeira'
}
buttons.forEach((btn, i) => (btn.onclick = () => select(i)))
all('[data-step]').forEach((btn) => (btn.onclick = () => select(current + Number(btn.dataset.step))))
$('.bottom').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    select(current + (e.key === 'ArrowRight' ? 1 : -1))
    if (e.target.matches('[data-vehicle]')) buttons[current].focus({ preventScroll: true })
  }
})
let start
$('.hero').addEventListener(
  'touchstart',
  (e) => {
    start = e.touches.length === 1 && !e.target.closest('button,a') ? e.touches[0] : null
  },
  { passive: true },
)
$('.hero').addEventListener(
  'touchend',
  (e) => {
    if (!start) return
    const dx = start.clientX - e.changedTouches[0].clientX,
      dy = start.clientY - e.changedTouches[0].clientY
    start = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) select(current + Math.sign(dx))
  },
  { passive: true },
)

$('#goals').innerHTML = objetivos
  .map(
    (o, i) => `<div class="goal">
 <h3><button class="goal-btn" type="button" aria-controls="info-${o.id}" aria-expanded="${i === 0}">${icon(o.icon)}${o.titulo}${icon('plus')}</button></h3>
 <div id="info-${o.id}" ${i === 0 ? '' : 'hidden'} class="goal-info"><p>${o.descricao}</p>
 <button class="text-link" data-quote="${o.id}" type="button">Solicitar orçamento${icon('external')}</button></div></div>`,
  )
  .join('')
all('.goal-btn').forEach(
  (btn) =>
    (btn.onclick = () => {
      const opening = btn.getAttribute('aria-expanded') === 'false'
      all('.goal-btn').forEach((item) => {
        const expanded = opening && item === btn
        const content = document.getElementById(item.getAttribute('aria-controls'))
        item.setAttribute('aria-expanded', String(expanded))
        content.hidden = !expanded
        if (expanded && canAnimate())
          gsap.fromTo(
            content,
            { opacity: 0.35, y: -5 },
            {
              opacity: 1,
              y: 0,
              duration: 0.23,
              overwrite: true,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
          )
      })
    }),
)

objetivos.forEach((o) => fields.objetivo.add(new Option(o.titulo, o.id)))
function refreshTransmission() {
  const hide = fields.veiculo.value === 'moto'
  $('#transmission').hidden = hide
  fields.cambio.disabled = hide
}
function refreshChoices(selected) {
  const possible = opcoesValidas(fields.objetivo.value)
  const choice = possible.find((v) => v.id === selected) || possible[0]
  $('legend').textContent =
    fields.objetivo.value === 'adicao' ? 'Qual categoria quer adicionar?' : 'Veículo'
  $('#options').innerHTML = possible
    .map(
      (v) => `<label>
    <input type="radio" name="veiculo" value="${v.id}" ${v === choice ? 'checked' : ''}>
    <span>${icon(v.icon)}${v.nome}<small>${v.categoria}</small></span></label>`,
    )
    .join('')
  refreshTransmission()
}
$('#options').onchange = refreshTransmission
fields.objetivo.onchange = () => refreshChoices(fields.veiculo.value)
all('[data-quote]').forEach(
  (btn) =>
    (btn.onclick = () => {
      if (btn.dataset.quote) fields.objetivo.value = btn.dataset.quote
      refreshChoices(veiculos[current].id)
      dialog.showModal()
      dialog.scrollTop = 0
    }),
)
$('#close').onclick = () => dialog.close()
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    dialog.close()
})
dialog.addEventListener('close', () => {
  const idx = veiculos.findIndex((v) => v.id === fields.veiculo.value)
  if (idx >= 0) select(idx)
})
form.addEventListener('submit', (e) => {
  e.preventDefault()
  window.location.assign(orcamento(Object.fromEntries(new FormData(form))))
})

if (window.gsap) {
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const enter = gsap.timeline({
      defaults: { ease: 'power3.out', clearProps: 'transform,opacity,clipPath' },
    })
    enter
      .from('.scenes', { scale: 1.06, transformOrigin: '75% 63%', duration: 1.55 }, 0)
      .from(
        '.copy h1 > span',
        { xPercent: -5, clipPath: 'inset(0% 105% 0% 0%)', stagger: 0.09, duration: 0.68 },
        0,
      )
      .from('.copy .flag i', { x: -14, opacity: 0, stagger: 0.06, duration: 0.39 }, 0.31)
      .from('.lead,.actions,.bottom', { opacity: 0, y: 12, stagger: 0.06, duration: 0.5 }, 0.25)
    if (window.ScrollTrigger) {
      gsap.fromTo(
        '.photo img',
        { scale: 1.11, yPercent: -4 },
        {
          scale: 1.11,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: '.photo', start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        },
      )
      const vertical = matchMedia('(max-width: 740px)')
      const setRoute = () =>
        gsap.fromTo(
          '.rail div',
          { scaleX: vertical.matches ? 1 : 0, scaleY: vertical.matches ? 0 : 1 },
          {
            scaleX: 1,
            scaleY: 1,
            transformOrigin: '0 0',
            ease: 'none',
            scrollTrigger: {
              trigger: '.track',
              start: 'top 80%',
              end: vertical.matches ? 'bottom 65%' : 'top 38%',
              scrub: 0.45,
            },
          },
        )
      let line = setRoute()
      function rebuild() {
        line.scrollTrigger.kill()
        line.kill()
        line = setRoute()
      }
      vertical.addEventListener('change', rebuild)
      const observer = new ResizeObserver(() => ScrollTrigger.refresh())
      observer.observe($('main'))
      return () => {
        observer.disconnect()
        vertical.removeEventListener('change', rebuild)
        line.scrollTrigger?.kill()
        line.kill()
      }
    }
  })
}
