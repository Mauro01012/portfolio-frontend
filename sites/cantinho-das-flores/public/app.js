import { icon } from './icons.js'
import { modelos, porId, ocasioes, hoje, linkWhatsApp, pedido } from './dados.js'
const $ = (s) => document.querySelector(s)
const all = (s) => [...document.querySelectorAll(s)]
const src = (id) => `images/${id}.webp`
let keyboard = false
document.addEventListener('keydown', () => {
  keyboard = true
  document.documentElement.classList.add('keyboard')
})
document.addEventListener('pointerdown', () => {
  keyboard = false
  document.documentElement.classList.remove('keyboard')
})
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const animate = () => window.gsap && !motion.matches && !keyboard
all('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
all('[data-chat]').forEach((a) => {
  a.href = linkWhatsApp('Olá, Cantinho das Flores! Gostaria de ajuda para escolher um presente.')
})

const menu = $('#menu')
function setMenu(open) {
  if ($('#cabecalho').classList.contains('open') === open) return
  $('#cabecalho').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.innerHTML = icon(open ? 'close' : 'menu')
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true'
  setMenu(open)
  if (open && menu.matches(':focus-visible')) $('#nav a').focus({ preventScroll: true })
})
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes(menu)) setMenu(false)
})
document.addEventListener('focusin', (e) => {
  if (!$('#cabecalho').contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#cabecalho').classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
matchMedia('(max-width:960px)').addEventListener('change', () => setMenu(false))
for (const dialog of all('dialog')) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close()
  })
}
const show = (dialog) => {
  $('dialog[open]')?.close()
  dialog.showModal()
  dialog.scrollTop = 0
}
const grid = $('#grid'),
  favoritePanel = $('#favorites'),
  item = $('#item'),
  quote = $('#quote')
const form = $('#quote form'),
  fields = form.elements
const key = 'cantinho-favoritos-v1'
let saved = new Set()
try {
  const ids = JSON.parse(localStorage.getItem(key) || '[]')
  if (Array.isArray(ids)) saved = new Set(ids.filter(porId))
} catch {
  /* Em navegação privada os favoritos ficam nesta página. */
}
let activeItem,
  occasion,
  selection = [],
  noticeTimer
function updateFavorites() {
  $('#count').textContent = saved.size
  $('#count').hidden = !saved.size
  $('#saved').setAttribute('aria-label', `Meus favoritos (${saved.size})`)
  $('.open-list').hidden = !saved.size
  all('[data-save]').forEach((btn) => {
    const id = btn.dataset.save
    const active = saved.has(id)
    btn.setAttribute('aria-pressed', String(active))
    if (btn.id === 'save-item')
      btn.querySelector('span').textContent = active ? 'Remover dos favoritos' : 'Salvar nos favoritos'
    else btn.setAttribute('aria-label', `Favoritar ${porId(id).nome}`)
  })
}
function toggleFavorite(id, button) {
  if (saved.has(id)) saved.delete(id)
  else saved.add(id)
  try {
    localStorage.setItem(key, JSON.stringify([...saved]))
  } catch {}
  updateFavorites()
  if (button && animate()) {
    gsap.fromTo(
      button.querySelector('svg'),
      { scale: 1.17 },
      { scale: 1, duration: 0.23, ease: 'power2.out', overwrite: true, clearProps: 'transform' },
    )
  }
  if (!$('dialog[open]')) {
    const notice = $('#notice')
    notice.textContent = saved.has(id) ? `${porId(id).nome} nos favoritos` : `${porId(id).nome} removido`
    notice.classList.add('on')
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => notice.classList.remove('on'), 1800)
  }
}
function fillList(container, ids, remove) {
  container.replaceChildren()
  ids.forEach((id, index) => {
    const model = porId(id)
    const row = document.createElement('div')
    row.className = 'saved-row'
    row.innerHTML = `<img src="${src(id)}" width="60" height="60" alt=""><span>${model.nome}<small>${model.ideia}</small></span><button type="button" class="circle" aria-label="Remover ${model.nome}">${icon('close')}</button>`
    row.querySelector('button').onclick = () => {
      remove(id)
      const buttons = container.querySelectorAll('button')
      const target =
        buttons[Math.min(index, buttons.length - 1)] ||
        (container.id === 'selection' ? fields.ocasiao : $('#browse'))
      target.focus({ preventScroll: true })
    }
    container.append(row)
  })
}
function renderFavorites() {
  $('#favorites .explain').textContent = saved.size
    ? 'Peça o valor de cada opção em uma só mensagem.'
    : 'Toque no coração de um presente para guardar suas ideias aqui.'
  $('#compare').hidden = !saved.size
  $('#browse').classList.toggle('only', !saved.size)
  fillList($('#fav-list'), [...saved], (id) => {
    toggleFavorite(id)
    renderFavorites()
  })
}
$('#saved').onclick = $('.open-list').onclick = () => {
  renderFavorites()
  show(favoritePanel)
}
$('#browse').onclick = () => favoritePanel.close()
$('#compare').onclick = () => openQuote([...saved])
function details(id) {
  const m = porId(id)
  activeItem = id
  $('#item-img').src = src(id)
  $('#item-img').alt = m.ideia
  $('#item-type').textContent = m.grupo
  $('#item-title').textContent = m.nome
  $('#description').textContent = m.descricao
  $('#save-item').dataset.save = id
  updateFavorites()
  show(item)
}
$('#item-quote').onclick = () => openQuote([activeItem])
$('#save-item').onclick = (e) => toggleFavorite(activeItem, e.currentTarget)
$('.arrangement').onclick = () => details('jardim')
function renderCatalog(category = 'Todos', event = null, first = false) {
  occasion = event
  const filtered = occasion
    ? occasion.ids.map(porId)
    : modelos.filter((m) => category === 'Todos' || m.grupo === category)
  all('[data-category]').forEach((btn) =>
    btn.setAttribute('aria-pressed', String(!event && category === btn.dataset.category)),
  )
  $('.occasion-filter').hidden = !event
  $('.occasion-filter span').textContent = event ? `Sugestões para ${event.nome.toLowerCase()}` : ''
  grid.innerHTML = filtered
    .map(
      (m) => `<article>
   <button type="button" class="product" data-product="${m.id}" aria-label="Ver ${m.nome}" aria-haspopup="dialog">
    <span class="thumb"><img src="${src(m.id)}" width="621" height="621" loading="lazy" alt="${m.ideia}"></span>
    <span class="product-name">${m.nome} ${icon('external')}</span>
   </button>
   <button class="circle love" type="button" data-save="${m.id}">${icon('heart')}</button>
   <button class="price" type="button" data-price="${m.id}" aria-label="Pedir orçamento para ${m.nome}">Pedir orçamento</button>
  </article>`,
    )
    .join('')
  updateFavorites()
  $('#results').textContent =
    `${filtered.length} ${filtered.length === 1 ? 'presente encontrado' : 'presentes encontrados'}`
  if (!first && animate())
    gsap.from('#grid article', {
      opacity: 0.62,
      y: 9,
      duration: 0.18,
      stagger: 0.015,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    })
}
grid.addEventListener('click', (e) => {
  const btn = e.target.closest('button')
  if (!btn) return
  const { product, save, price } = btn.dataset
  if (save) toggleFavorite(save, btn)
  if (product) details(product)
  if (price) openQuote([price])
})
all('[data-category]').forEach(
  (btn) =>
    (btn.onclick = () => {
      if (btn.getAttribute('aria-pressed') === 'false') renderCatalog(btn.dataset.category)
    }),
)
$('#reset').onclick = () => {
  renderCatalog()
  $('[data-category]').focus({ preventScroll: true })
}
$('#occasions').innerHTML = ocasioes
  .map(
    (o, i) =>
      `<button type="button" data-group="${i}">${icon(o.icon)}${o.nome}${icon('right')}</button>`,
  )
  .join('')
all('[data-group]').forEach(
  (btn, i) =>
    (btn.onclick = () => {
      renderCatalog('', ocasioes[i])
      $('#reset').focus({ preventScroll: true })
      $('#catalogo').scrollIntoView()
    }),
)
renderCatalog('Todos', null, true)
function renderSelection() {
  $('#selection').hidden = !selection.length
  fillList($('#selection'), selection, (id) => {
    selection = selection.filter((item) => item !== id)
    renderSelection()
  })
}
function updateMode() {
  const pickup = fields.modo.value === 'Retirada na loja'
  fields.bairro.disabled = pickup
  $('#district').hidden = pickup
  $('#pickup').hidden = !pickup
}
all('[name="modo"]').forEach((el) => (el.onchange = updateMode))
let suggested = ''
function openQuote(ids = []) {
  selection = ids
  renderSelection()
  if (!fields.ocasiao.value || fields.ocasiao.value === suggested) {
    suggested = ids.length === 1 && occasion?.ids.includes(ids[0]) ? occasion.nome : ''
    fields.ocasiao.value = suggested
  }
  fields.data.min = hoje()
  updateMode()
  show(quote)
}
all('[data-quote]').forEach((btn) => (btn.onclick = () => openQuote()))
form.addEventListener('submit', (e) => {
  e.preventDefault()
  fields.data.min = hoje()
  if (!form.reportValidity()) return
  window.location.assign(pedido(Object.fromEntries(new FormData(form)), selection))
})

if (window.gsap) {
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger)
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const intro = gsap.timeline({
      defaults: { ease: 'power3.out', clearProps: 'transform,opacity,clipPath' },
    })
    intro
      .from(
        '.bunch',
        { yPercent: 14, rotation: 8, opacity: 0.08, duration: 1.2, transformOrigin: '90% 98%' },
        0,
      )
      .from('.copy > *', { y: 19, opacity: 0.1, duration: 0.72, stagger: 0.09 }, 0.02)
      .from('.rays', { scale: 0.9, opacity: 0, duration: 0.3 }, 0.54)
      .from('.smile svg', { clipPath: 'inset(0 100% 0 0)', duration: 0.59, ease: 'power2.inOut' }, 0.48)
      .from('.signature', { opacity: 0, y: 6, duration: 0.45 }, 0.84)
    if (window.ScrollTrigger) {
      gsap.fromTo(
        '.picture img',
        { scale: 1.12, yPercent: -4 },
        {
          scale: 1.12,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: '.picture', start: 'top bottom', end: 'bottom top', scrub: 0.55 },
        },
      )
      gsap.fromTo(
        '.stamp',
        { rotation: -32 },
        {
          rotation: 26,
          ease: 'none',
          scrollTrigger: { trigger: '#loja', start: 'top bottom', end: 'bottom center', scrub: 0.65 },
        },
      )
      const observer = new ResizeObserver(() => ScrollTrigger.refresh())
      observer.observe($('main'))
      return () => observer.disconnect()
    }
  })
}
