import { modelos, pecas, tons, texturas, comprimentos, hoje, pedido, whatsapp } from './catalogo.js'
import { icon } from './icones.js'
const $ = (sel) => document.querySelector(sel)
const $$ = (sel) => Array.from(document.querySelectorAll(sel))
const panel = $('#panel')
const media = window.matchMedia('(prefers-reduced-motion: reduce)')
const animate = () =>
  window.gsap && !media.matches && !document.documentElement.hasAttribute('data-keyboard')
const byId = (id) => modelos.find((m) => m.id === id)
const byIndex = (i) => modelos[i]
const photo = (m, loading = 'lazy') =>
  `<img class="pic ${m.id}" loading="${loading}" src="images/${m.id}.webp" alt="${m.alt}" width="800" height="1000">`
for (const el of $$('[data-i]')) el.outerHTML = icon(el.dataset.i)
for (const a of $$('[data-talk]'))
  a.href = whatsapp('Olá! Gostaria de conhecer as opções da Casa dos Cabelos e das Perucas.')
document.addEventListener(
  'pointerdown',
  () => document.documentElement.removeAttribute('data-keyboard'),
  true,
)
document.addEventListener(
  'keydown',
  () => document.documentElement.setAttribute('data-keyboard', ''),
  true,
)

// O menu recolhe ao seguir uma âncora, trocar de largura ou sair do cabeçalho.
const toggle = $('#hamburger'),
  nav = $('#nav')
function menu(open) {
  nav.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
  toggle.innerHTML = icon(open ? 'close' : 'menu')
  if (open) nav.querySelector('a').focus({ preventScroll: true })
}
toggle.onclick = () => menu(!nav.classList.contains('open'))
document.addEventListener('click', (e) => {
  if (nav.classList.contains('open') && !toggle.contains(e.target) && !e.composedPath().includes(toggle))
    menu(false)
})
document.addEventListener('focusin', (e) => {
  if (nav.classList.contains('open') && !e.target.closest('.head')) menu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false)
    toggle.focus()
  }
})
matchMedia('(max-width: 950px)').addEventListener('change', () => menu(false))
const anchors = $$('#nav a')
function currentLink() {
  const current =
    anchors.filter((a) => $(a.hash).getBoundingClientRect().top < innerHeight * 0.4).at(-1) || anchors[0]
  for (const a of anchors) {
    if (current === a) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
}
currentLink()
window.addEventListener('scroll', currentLink, { passive: true })

// Destaques somente sob comando do visitante.
const slides = $$('.looks img')
let position = 0
let transition
$('.steps').innerHTML = slides
  .map(
    (_, i) =>
      `<button data-step="${i}" aria-label="Mostrar ${byIndex(i).nome}" aria-pressed="${i === 0}">${photo(byIndex(i), 'eager')}</button>`,
  )
  .join('')
function change(next) {
  const newPosition = (next + slides.length) % slides.length
  if (newPosition === position) return
  const previous = slides[position],
    selected = slides[newPosition]
  transition?.progress(1)
  previous.classList.remove('active')
  selected.classList.add('active')
  position = newPosition
  $$('.steps button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === position)))
  $('#look-name').textContent = byIndex(position).nome
  if (!animate()) return
  transition = gsap
    .timeline({
      defaults: { ease: 'power3.out' },
      onComplete() {
        gsap.set([previous, selected, $('#look-name')], { clearProps: 'opacity,transform,zIndex' })
      },
    })
    .set(previous, { opacity: 1, zIndex: 1 })
    .set(selected, { zIndex: 2 })
    .fromTo(selected, { opacity: 0 }, { opacity: 1, duration: 0.36 }, 0)
    .fromTo(selected, { scale: 1.055 }, { scale: 1, duration: 0.7 }, 0)
    .fromTo('#look-name', { y: 5, opacity: 0.2 }, { opacity: 1, y: 0, duration: 0.24 }, 0)
}
$$('[data-direction]').forEach(
  (el) => (el.onclick = () => change(position + Number(el.dataset.direction))),
)
$$('[data-step]').forEach((el) => (el.onclick = () => change(Number(el.dataset.step))))
$('.hero').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    change(position + (e.key === 'ArrowRight' ? 1 : -1))
  }
})
let start
$('.hero').addEventListener(
  'touchstart',
  (e) => {
    start = e.touches.length === 1 && !e.target.closest('a,button') ? e.touches[0] : null
  },
  { passive: true },
)
$('.hero').addEventListener(
  'touchend',
  (e) => {
    if (!start) return
    const x = e.changedTouches[0].clientX - start.clientX,
      y = e.changedTouches[0].clientY - start.clientY
    if (Math.abs(x) > Math.max(55, Math.abs(y) * 1.5)) change(position + (x < 0 ? 1 : -1))
    start = null
  },
  { passive: true },
)
media.addEventListener('change', () => {
  if (media.matches) transition?.progress(1)
})
$('#current').onclick = () => openForm([byIndex(position)])

// O navegador guarda só os identificadores das peças favoritas.
const storeKey = 'casa-cabelos:favoritos'
let favorites = new Set()
try {
  const ids = JSON.parse(localStorage.getItem(storeKey))
  if (Array.isArray(ids)) favorites = new Set(ids.filter(byId))
} catch {}
const like = (m) =>
  `<button type="button" class="heart circle" data-like="${m.id}" aria-label="Favoritar ${m.nome}" aria-pressed="${favorites.has(m.id)}">${icon('heart')}</button>`
// Preferências de cor e corte ficam apenas nesta página.
const styleChoices = new Map()
const personalized = (m) => ({ ...m, ...styleChoices.get(m.id) })
const selectedModels = () => Array.from(favorites, (id) => personalized(byId(id)))
const feedback = $('#feedback')
const models = $('#models')
models.innerHTML = modelos
  .map(
    (m) => `<article data-group="${m.categoria}">
 <button class="product" data-model="${m.id}" aria-label="Ver detalhes de ${m.nome} ${m.peca}">
  <span class="photo">${photo(m)}</span>
  <span class="product-title"><span>${m.nome}</span>${icon('external')}</span>
  <span class="product-sub">${m.peca}</span>
 </button>${like(m)}
</article>`,
  )
  .join('')
function updateLikes() {
  const n = favorites.size
  const count = $('#saved b')
  count.hidden = !n
  count.textContent = n
  $('#saved').setAttribute('aria-label', `Meus favoritos (${n})`)
  $('#compare').hidden = !n
  $('#compare span').textContent = `Ver favoritos (${n})`
  $$('[data-like]').forEach((el) =>
    el.setAttribute('aria-pressed', String(favorites.has(el.dataset.like))),
  )
}
updateLikes()
function toggleLike(id) {
  const m = byId(id)
  if (favorites.has(id)) favorites.delete(id)
  else favorites.add(id)
  try {
    localStorage.setItem(storeKey, JSON.stringify([...favorites]))
  } catch {}
  updateLikes()
  feedback.textContent = m.nome + (favorites.has(id) ? ' nos favoritos.' : ' removido dos favoritos.')
}
document.addEventListener('click', (e) => {
  const heart = e.target.closest('[data-like]')
  if (heart) toggleLike(heart.dataset.like)
  const card = e.target.closest('[data-model]')
  if (card) openForm([byId(card.dataset.model)])
})
for (const filter of $$('.filters button'))
  filter.onclick = () => {
    if (filter.getAttribute('aria-pressed') === 'true') return
    const category = filter.textContent
    $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', String(b === filter)))
    const visible = []
    for (const item of $$('#models article')) {
      item.hidden = category !== 'Todos' && item.dataset.group !== category
      if (!item.hidden) visible.push(item)
    }
    feedback.textContent =
      visible.length === 1 ? '1 modelo exibido.' : visible.length + ' modelos exibidos.'
    if (animate())
      gsap.fromTo(
        visible,
        { y: 8, opacity: 0.45 },
        {
          y: 0,
          opacity: 1,
          overwrite: true,
          stagger: 0.025,
          duration: 0.22,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      )
    window.ScrollTrigger?.refresh()
  }

// O mesmo diálogo serve para cotar uma peça, uma lista ou combinar uma visita.
function showPanel(mode, markup) {
  const replace = panel.open
  panel.className = mode
  panel.innerHTML =
    `<button class="circle close" type="button" aria-label="Fechar">${icon('close')}</button>` + markup
  panel.querySelector('.close').onclick = () => panel.close()
  if (!replace) {
    document.body.style.setProperty('--bar', innerWidth - document.documentElement.clientWidth + 'px')
    panel.showModal()
  } else {
    panel.querySelector('h2').focus({ preventScroll: true })
  }
  panel.scrollTop = 0
}
panel.addEventListener('click', (e) => {
  if (e.target !== panel) return
  const r = panel.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    panel.close()
})
const opt = (items, value) =>
  items.map((x) => `<option${x === value ? ' selected' : ''}>${x}</option>`).join('')
function openForm(items = [], visit = false, fromSaved = false) {
  const single = items.length === 1 ? personalized(items[0]) : null
  const multi = items.length > 1
  const title = visit
    ? 'Agendar atendimento'
    : single
      ? single.nome
      : multi
        ? 'Orçar favoritos'
        : 'Pedir orçamento'
  const preview = single
    ? `<div class="preview">${photo(single, 'eager')}${like(single)}<small>Imagem ilustrativa</small></div>`
    : ''
  let controls
  if (visit) {
    controls = `<p>Atendimento individual no Centro de Campo Grande. A equipe confirma o horário pelo WhatsApp.</p>
   <div class="pair">
     <label>Data sugerida<input type="date" name="dia" min="${hoje()}" max="9999-12-31"></label>
     <label>Período<select name="periodo">${opt(['A combinar', 'Manhã', 'Tarde'])}</select></label>
   </div>`
  } else if (multi) {
    controls = `<ul class="shortlist">${items.map((m) => `<li>${photo(m, 'eager')}<span>${m.nome}<small>${[m.tom, m.textura, m.comprimento].join(' / ')}</small></span></li>`).join('')}</ul>`
  } else {
    const tom = single?.tom || 'A definir'
    controls = `${single ? '' : `<label>Que peça você procura?<select name="peca">${opt(pecas)}</select></label>`}
   <fieldset><legend>Cor desejada <span id="tone">${tom}</span></legend>
    <div class="colors">${tons.map((x, i) => `<label title="${x}"><input type="radio" aria-label="${x}" name="tom" value="${x}" ${tom === x ? 'checked' : ''}><span class="tone t${i}">${i === 5 ? '?' : icon('check')}</span></label>`).join('')}</div>
   </fieldset>
   <div class="pair">
    <label>Textura<select name="textura">${opt(texturas, single?.textura || 'A definir')}</select></label>
    <label>Comprimento<select name="comprimento">${opt(comprimentos, single?.comprimento || 'A definir')}</select></label>
   </div>`
  }
  showPanel(
    single ? 'detail' : 'request',
    `${preview}<div class="inside">
    ${fromSaved ? `<button class="back plain">${icon('left')}Favoritos</button>` : ''}
    ${single ? `<p class="piece">${single.peca}</p>` : ''}
    <h2 id="panel-title" tabindex="-1">${title}</h2>
    <form method="dialog">
      ${controls}
      <label>Seu nome (opcional)<input type="text" name="nome" autocomplete="name" maxlength="80" placeholder="Ex. Ana…"></label>
      <label>Observações (opcional)<textarea name="notas" autocomplete="off" rows="2" maxlength="600" placeholder="${visit ? 'Conte o que gostaria de experimentar.' : 'Alguma preferência ou dúvida sobre as peças?'}"></textarea></label>
      <button type="submit" class="pill">${icon('whatsapp')}Continuar no WhatsApp</button>
      <small>Confira a mensagem e toque em Enviar no WhatsApp.</small>
    </form>
  </div>`,
  )
  if (fromSaved) panel.querySelector('.back').onclick = openFavorites
  const form = panel.querySelector('form')
  form.onchange = (e) => {
    if (e.target.name === 'tom') $('#tone').textContent = e.target.value
    if (single && ['tom', 'textura', 'comprimento'].includes(e.target.name)) {
      const { tom, textura, comprimento } = form.elements
      styleChoices.set(single.id, {
        tom: tom.value,
        textura: textura.value,
        comprimento: comprimento.value,
      })
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    window.location.assign(pedido(Object.fromEntries(new FormData(form)), items, visit))
  }
}
function openFavorites() {
  const items = selectedModels()
  showPanel(
    'saved',
    `<div class="inside">
   <h2 id="panel-title" tabindex="-1">Meus favoritos</h2>
   ${
     items.length
       ? `<ul class="shortlist">${items.map((m) => `<li><button class="inspect" data-favorite="${m.id}">${photo(m, 'eager')}<span>${m.nome}<small>${m.peca}</small></span></button><button class="circle remove" aria-label="Remover ${m.nome}" data-remove="${m.id}">${icon('close')}</button></li>`).join('')}</ul>
   <button class="pill" id="quote-set">${icon('whatsapp')}Orçar favoritos (${items.length})</button>`
       : `<p>Marque o coração nos modelos que deseja comparar. Você pode pedir todos os valores em uma única mensagem.</p><a class="pill" href="#catalogo">Explorar catálogo</a>`
   }
 </div>`,
  )
  if (items.length) {
    $('#quote-set').onclick = () => openForm(items, false, true)
    $$('[data-remove]').forEach(
      (b) =>
        (b.onclick = () => {
          toggleLike(b.dataset.remove)
          openFavorites()
        }),
    )
    $$('[data-favorite]').forEach(
      (b) => (b.onclick = () => openForm([byId(b.dataset.favorite)], false, true)),
    )
  } else panel.querySelector('a').onclick = () => panel.close()
}
$('#saved').onclick = $('#compare').onclick = openFavorites
$('[data-budget]').onclick = () => openForm()
$('#schedule').onclick = () => openForm([], true)
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      '.consult-photo img',
      { scale: 1.1, yPercent: -4 },
      {
        scale: 1.1,
        yPercent: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: '.consult-photo',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.45,
        },
      },
    )
  })
}
