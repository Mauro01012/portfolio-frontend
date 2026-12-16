import { fotos, ocasioes, hoje, pedido, numero } from './dados.js'
import { icon } from './icones.js'
const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const photo = (id) => fotos.find((f) => f.id === id)
const file = (id) => `images/${id}.webp`
const formatIndex = (n) => String(n + 1).padStart(2, '0')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const motion = () => !reduced.matches && window.gsap
all('[data-icon]').forEach((i) => {
  i.outerHTML = icon(i.dataset.icon)
})
all('[data-whatsapp]').forEach((a) => {
  a.href = `https://wa.me/${numero}?text=${encodeURIComponent('Olá, equipe do Adez! Gostaria de saber mais sobre o espaço para eventos.')}`
})

const menu = $('#menu')
function toggleMenu(open) {
  if (open === $('#top').classList.contains('open')) return
  $('#top').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.innerHTML = icon(open ? 'close' : 'menu')
}
menu.onclick = () => {
  const open = menu.getAttribute('aria-expanded') !== 'true'
  toggleMenu(open)
  if (open && menu.matches(':focus-visible')) $('#nav a').focus({ preventScroll: true })
}
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes(menu)) toggleMenu(false)
})
document.addEventListener('focusin', (e) => {
  if (!$('#top').contains(e.target)) toggleMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#top').classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
matchMedia('(max-width: 950px)').addEventListener('change', () => toggleMenu(false))

function swipe(element, move) {
  let start
  element.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 && !e.target.closest('button,a') ? e.touches[0] : null
    },
    { passive: true },
  )
  element.addEventListener(
    'touchend',
    (e) => {
      if (!start) return
      const { clientX, clientY } = e.changedTouches[0]
      const dx = start.clientX - clientX,
        dy = start.clientY - clientY
      start = null
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.6 * Math.abs(dy)) move(Math.sign(dx))
    },
    { passive: true },
  )
}

const scenes = all('#scenes img')
let current = 0,
  transition
const reel = $('.reel')
reel.innerHTML = scenes
  .map(
    (img, i) =>
      `<button aria-label="Ver ${fotos[i].titulo.toLowerCase()}" aria-pressed="${i === 0}"><img src="${img.getAttribute('src')}" width="96" height="60" alt=""></button>`,
  )
  .join('')
function selectScene(value, dir = Math.sign(value - current)) {
  const next = (value + scenes.length) % scenes.length
  if (next === current) return
  transition?.progress(1)
  const oldImg = scenes[current],
    newImg = scenes[next]
  current = next
  newImg.classList.add('active')
  if (motion()) {
    transition = gsap.timeline({
      onComplete: () => {
        oldImg.classList.remove('active')
        gsap.set([oldImg, newImg], { clearProps: 'transform,opacity,zIndex' })
      },
    })
    transition
      .set(newImg, { zIndex: 1 })
      .fromTo(
        newImg,
        { opacity: 0, scale: 1.085, xPercent: dir * 1.8 },
        { opacity: 1, scale: 1, xPercent: 0, duration: 1.12, ease: 'power3.out' },
      )
      .to(oldImg, { scale: 1.04, xPercent: -dir * 1.1, duration: 0.85, ease: 'power2.out' }, 0)
  } else oldImg.classList.remove('active')
  all('.reel button').forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === current)))
  $('#number').textContent = formatIndex(current)
  $('.meter span').style.transform = `translateX(${current * 100}%)`
  $('#announcement').textContent = `${current + 1} de ${scenes.length}. ${fotos[current].titulo}`
}
all('.reel button').forEach((btn, i) => (btn.onclick = () => selectScene(i)))
all('[data-step]').forEach(
  (btn) => (btn.onclick = () => selectScene(current + Number(btn.dataset.step))),
)
swipe($('.hero'), (d) => selectScene(current + d))
$('.stage-foot').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    selectScene(current + (e.key === 'ArrowLeft' ? -1 : 1))
    if (reel.contains(e.target)) reel.children[current].focus()
  }
})

const card = $('.occasion')
$('#occasions').innerHTML = ocasioes
  .map(
    (item, i) => `<div class="occasion-row">
<h3><button aria-expanded="${i === 0}" aria-controls="about-${i}" class="option"><span aria-hidden="true">${formatIndex(i)}</span>${item.nome}${icon('plus')}</button></h3>
<div id="about-${i}" class="description" ${i ? 'hidden' : ''}><p>${item.texto}</p><button class="link" data-quote="${item.tipo}">Pedir orçamento ${icon('external')}</button></div></div>`,
  )
  .join('')
all('.option').forEach(
  (btn, i) =>
    (btn.onclick = () => {
      const item = ocasioes[i],
        open = btn.getAttribute('aria-expanded') !== 'true'
      all('.option').forEach((b, n) => {
        b.setAttribute('aria-expanded', String(n === i && open))
        $(`#about-${n}`).hidden = n !== i || !open
      })
      if (!open) return
      if (motion())
        gsap.fromTo(
          `#about-${i}`,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.28, overwrite: true },
        )
      if (card.dataset.photo === item.id) return
      card.dataset.photo = item.id
      card.setAttribute('aria-label', `Ampliar imagem de ${item.nome.toLowerCase()}`)
      const previous = card.querySelector('img:last-of-type')
      const img = new Image()
      img.alt = photo(item.id).alt
      img.src = file(item.id)
      img.width = item.id === 'casamento' ? 1536 : 1672
      img.height = item.id === 'casamento' ? 1024 : 941
      previous.after(img)
      if (motion()) {
        gsap.fromTo(
          img,
          { opacity: 0, scale: 1.07 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.74,
            ease: 'power3.out',
            onComplete: () => previous.remove(),
          },
        )
      } else previous.remove()
    }),
)

const viewer = $('#lightbox')
const request = $('#request')
const full = $('#full')
let chosen = 0
const order = ['salao', 'mesa', 'festa', 'brinde', 'casamento', 'corporativo']
$('#mosaic').innerHTML = order
  .map(
    (
      id,
    ) => `<button class="picture" data-photo="${id}" aria-label="Ampliar ${photo(id).titulo.toLowerCase()}">
<img src="${file(id)}" width="720" height="490" alt="${photo(id).alt}" loading="lazy">
<span class="round">${icon('expand')}</span></button>`,
  )
  .join('')
function displayPhoto(value, dir = 0) {
  chosen = (value + order.length) % order.length
  const f = photo(order[chosen])
  full.width = f.id === 'mesa' ? 1122 : f.id === 'casamento' ? 1536 : 1672
  full.height = f.id === 'mesa' ? 1402 : f.id === 'casamento' ? 1024 : 941
  full.src = file(f.id)
  full.alt = f.alt
  $('#photo-label').textContent =
    `${formatIndex(chosen)} / ${formatIndex(order.length - 1)}  ·  ${f.titulo}`
  if (motion()) {
    gsap.fromTo(
      full,
      { xPercent: dir * 2, opacity: 0.15, scale: 1.018 },
      { xPercent: 0, opacity: 1, scale: 1, duration: 0.38, ease: 'power3.out', overwrite: true },
    )
  }
}
all('[data-photo]').forEach(
  (el) =>
    (el.onclick = () => {
      viewer.showModal()
      displayPhoto(order.indexOf(el.dataset.photo))
    }),
)
function movePhoto(dir) {
  displayPhoto(chosen + dir, dir)
}
all('[data-slide]').forEach((el) => (el.onclick = () => movePhoto(Number(el.dataset.slide))))
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') movePhoto(1)
  if (e.key === 'ArrowLeft') movePhoto(-1)
})
swipe(viewer, movePhoto)
for (const dialog of [request, viewer]) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close()
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const bounds = dialog.getBoundingClientRect()
    if (
      e.clientX < bounds.left ||
      e.clientX > bounds.right ||
      e.clientY < bounds.top ||
      e.clientY > bounds.bottom
    )
      dialog.close()
  })
}

const form = $('#request form'),
  fields = form.elements
const reference = $('#reference')
let visit = false,
  inspiration = null
const drafts = { visita: {}, orcamento: {} }
for (const value of ['A definir', ...ocasioes.map((o) => o.tipo), 'Formatura', 'Outro'])
  fields.tipo.add(new Option(value))
function setInspiration(f) {
  inspiration = f
  reference.hidden = !f
  if (f) {
    reference.querySelector('img').src = file(f.id)
    reference.querySelector('span').textContent = f.ideia
  }
}
$('#remove').onclick = () => {
  setInspiration(null)
  fields.tipo.focus()
}
function updateCapacity() {
  $('#capacity').hidden = visit || Number(fields.pessoas.value) <= 230
}
fields.pessoas.addEventListener('input', updateCapacity)
function startRequest(toVisit, type = '', f = null) {
  if (visit !== toVisit) {
    const old = visit ? drafts.visita : drafts.orcamento
    const next = toVisit ? drafts.visita : drafts.orcamento
    for (const name of ['data', 'periodo', 'notas']) {
      old[name] = fields[name].value
      fields[name].value = next[name] ?? (name === 'periodo' ? 'A combinar' : '')
    }
    visit = toVisit
  }
  $('#form-title').textContent = visit ? 'Agendar visita' : 'Seu orçamento'
  $('#hint').textContent = visit
    ? 'Sugira um dia ou deixe a data em aberto.'
    : 'Preencha o que já souber. Todos os campos são opcionais.'
  $('#date-label').textContent = visit ? 'Data da visita' : 'Data do evento'
  fields.data.min = hoje()
  fields.notas.placeholder = visit
    ? 'Há algum horário melhor para você?'
    : 'Conte um pouco sobre seus planos…'
  $('#event-inputs').hidden = fields.tipo.disabled = fields.pessoas.disabled = visit
  if (type) fields.tipo.value = type
  if (f) setInspiration(f)
  else if (type && inspiration?.tipo && inspiration.tipo !== type) setInspiration(null)
  reference.hidden = visit || !inspiration
  updateCapacity()
  request.showModal()
  request.scrollTop = 0
}
all('[data-visit]').forEach((btn) => (btn.onclick = () => startRequest(true)))
all('[data-quote]').forEach((btn) => (btn.onclick = () => startRequest(false, btn.dataset.quote)))
$('#inspire').onclick = () => {
  const f = photo(order[chosen])
  viewer.close()
  startRequest(false, f.tipo, f)
}
form.addEventListener('submit', (event) => {
  event.preventDefault()
  fields.data.min = hoje()
  if (!form.reportValidity()) return
  const dados = Object.fromEntries(new FormData(form))
  window.location.assign(pedido(dados, visit, inspiration))
})

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    for (const selector of ['.about-copy', '.choose', '.gallery-heading', '.faq-grid', '.visit-inner']) {
      gsap.from(`${selector} > *`, {
        y: 32,
        stagger: 0.065,
        duration: 0.84,
        ease: 'power3.out',
        scrollTrigger: { trigger: selector, start: 'top 92%', once: true },
      })
    }
    for (const el of all('.arch img,.visit-photo')) {
      gsap.fromTo(
        el,
        { yPercent: -4, scale: 1.105 },
        {
          yPercent: 4,
          scale: 1.105,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            scrub: 0.55,
            start: 'top bottom',
            end: 'bottom top',
          },
        },
      )
    }
    gsap.from('#mosaic button', {
      y: 24,
      opacity: 0.35,
      duration: 0.75,
      ease: 'power3.out',
      stagger: 0.07,
      scrollTrigger: { trigger: '#mosaic', start: 'top 92%', once: true },
    })
  })
  const refresh = new ResizeObserver(() => ScrollTrigger.refresh())
  refresh.observe($('main'))
}
