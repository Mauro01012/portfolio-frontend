const config = {
  wa: 'https://wa.me/',
  name: 'Giga Espaço Eventos',
  subject: 'Evento',
  fields: [
    ['Dia do evento', 'date'],
    ['Convidados', 'number', 'Ex. 100…'],
    ['Período', 'select', 'Manhã|Tarde|Noite|Dia todo'],
    ['Interesse', 'select', 'Só o espaço|Espaço e buffet|Ver opções'],
  ],
  extra: 'Quero marcar uma visita ao espaço',
  photos: [
    'Bolo de casamento com orquídeas',
    'Mesa com arranjo em tons de pêssego',
    'Jantar de confraternização à luz de velas',
  ],
  cart: false,
  zone: 'America/Fortaleza',
}
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
const dialog = $('dialog'),
  form = $('form'),
  inputs = $$('[name=items]'),
  sizes = $$('.size'),
  menu = $('.menu'),
  nav = $('nav')
const root = document.documentElement,
  media = matchMedia('(prefers-reduced-motion:reduce)')
const motion = () => window.gsap && !media.matches && !root.classList.contains('keys')
function panel(el, origin = 'center') {
  if (motion())
    gsap.fromTo(
      el,
      { scale: 0.968, opacity: 0, transformOrigin: origin },
      {
        scale: 1,
        opacity: 1,
        ease: 'power3.out',
        duration: 0.24,
        overwrite: true,
        clearProps: 'transform,opacity,transformOrigin',
      },
    )
}
function showNav(open) {
  menu.setAttribute('aria-expanded', open)
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu')
  nav.classList.toggle('open', open)
  if (open) {
    panel(nav, '94% 0%')
    if (root.classList.contains('keys')) $('nav a').focus()
  }
}
menu.addEventListener('click', () => showNav(!nav.classList.contains('open')))
nav.addEventListener('click', () => showNav(false))
for (const type of ['focusin', 'pointerdown'])
  document.addEventListener(type, (e) => {
    if (nav.classList.contains('open') && !e.target.closest('nav,.menu')) showNav(false)
  })
matchMedia('(max-width:900px)').addEventListener('change', () => showNav(false))
function finish() {
  if (window.gsap) gsap.globalTimeline.getChildren().forEach((t) => t.progress(1))
}
document.addEventListener(
  'keydown',
  (e) => {
    root.classList.add('keys')
    finish()
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      showNav(false)
      menu.focus()
    }
  },
  true,
)
document.addEventListener(
  'pointerdown',
  () => {
    root.classList.remove('keys')
  },
  true,
)
media.addEventListener('change', () => {
  if (media.matches) finish()
})

const today = () =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: config.zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
function dates() {
  for (const el of $$('input[type=date]')) el.min = today()
}
dates()
window.addEventListener('pageshow', dates)
document.addEventListener('visibilitychange', dates)
const quick = $('.quick')
const cards = $$('.tile')
const state = () => {
  if (quick) $('#occasion').value = inputs.find((input) => input.checked)?.value || ''
  if (config.cart) {
    const count = inputs.filter((el) => el.checked).length
    $$('.count').forEach((el) => (el.textContent = count))
    cards.forEach((el, i) => {
      const active = inputs[i].checked
      el.setAttribute('aria-pressed', active)
      el.querySelector('.pick span').textContent = active ? 'Remover' : 'Adicionar'
      el.querySelector('use').setAttribute('href', active ? '#i-check' : '#i-more')
    })
  }
  sizes.forEach((el) => el.setAttribute('aria-pressed', form.elements.f0.value === el.textContent))
}
if (quick) {
  $('#occasion').addEventListener('change', (e) => {
    for (const item of inputs) item.checked = e.target.value === item.value
  })
  for (const input of $$('.quick input')) {
    const clone = form.elements[input.name]
    input.addEventListener('input', () => (clone.value = input.value))
    clone.addEventListener('input', () => (input.value = clone.value))
  }
}
if (config.cart)
  cards.forEach((el, i) =>
    el.addEventListener('click', () => {
      inputs[i].checked = !inputs[i].checked
      state()
      if (motion())
        gsap.fromTo(
          '.count',
          { scale: 0.9 },
          {
            scale: 1.0,
            duration: 0.26,
            ease: 'back.out(2)',
            overwrite: true,
            clearProps: 'transform',
          },
        )
    }),
  )
sizes.forEach((el) =>
  el.addEventListener('click', () => {
    form.elements.f0.value = el.getAttribute('aria-pressed') === 'true' ? '' : el.textContent
    state()
  }),
)
form.addEventListener('change', state)
state()
for (const open of $$('[data-pedir]'))
  open.addEventListener('click', () => {
    dates()
    if (open.closest('.quick')) {
      for (const el of $$('.quick input')) if (!el.reportValidity()) return
    }
    if (open.hasAttribute('data-index') || open.classList.contains('other')) {
      const index = open.classList.contains('other')
        ? inputs.length - 1
        : Number(open.dataset.index)
      inputs[index].checked = true
      state()
    }
    root.style.setProperty('--sb', innerWidth - root.clientWidth + 'px')
    dialog.showModal()
    dialog.scrollTop = 0
    panel(dialog)
  })
$('.close').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close()
})
form.addEventListener('submit', (e) => {
  e.preventDefault()
  dates()
  if (!form.reportValidity()) return
  const data = new FormData(form)
  const nome = data.get('nome').trim()
  const linhas = [
    'Olá, ' + config.name + '!' + (nome ? ' Sou ' + nome + '.' : ''),
    'Gostaria de pedir um orçamento.',
  ]
  const itens = data.getAll('items')
  if (itens.length) linhas.push(config.subject + ': ' + itens.join(', '))
  config.fields.forEach(([key, type], i) => {
    let v = data.get('f' + i).trim()
    if (!v) return
    if (type === 'date') v = v.split('-').reverse().join('/')
    linhas.push(key + ': ' + v)
  })
  if (data.has('extra')) linhas.push(config.extra + '.')
  if (data.get('nota').trim()) linhas.push('Observações: ' + data.get('nota').trim())
  const url = new URL(config.wa)
  url.searchParams.set('text', linhas.join('\n'))
  window.open(url.href, '_blank', 'noopener,noreferrer')
})
for (const item of $$('details'))
  item.addEventListener('toggle', () => {
    if (item.open && motion())
      gsap.fromTo(
        item.querySelector('p'),
        { y: -7 },
        { y: 0, duration: 0.23, ease: 'power3.out', overwrite: true, clearProps: 'transform' },
      )
  })

if ($('.gallery')) {
  const stage = $('.stage'),
    base = $('.cover')
  const fotos = [
    base,
    ...cards.map((el, i) => {
      const image = el.querySelector('img').cloneNode()
      image.loading = 'eager'
      image.className = 'cover'
      image.alt = config.photos[i]
      image.hidden = true
      stage.append(image)
      return image
    }),
  ]
  let atual = 0,
    tween
  function mudar(d) {
    tween?.progress(1)
    const anterior = fotos[atual]
    atual = (atual + d + fotos.length) % fotos.length
    const nova = fotos[atual]
    $('.index').textContent = '0' + (atual + 1)
    nova.hidden = false
    if (!motion()) {
      anterior.hidden = true
      return
    }
    nova.style.zIndex = '1'
    tween = gsap.fromTo(
      nova,
      { opacity: 0, scale: 1.06, xPercent: 2 * d },
      {
        opacity: 1,
        scale: 1,
        xPercent: 0,
        ease: 'power3.out',
        duration: 0.68,
        clearProps: 'transform,opacity,zIndex',
        onComplete() {
          anterior.hidden = true
        },
      },
    )
  }
  $('.next').addEventListener('click', () => mudar(1))
  $('.prev').addEventListener('click', () => mudar(-1))
  $('.gallery').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      mudar(e.key === 'ArrowLeft' ? -1 : 1)
    }
  })
  const surface = $('.hero')
  let xy
  surface.addEventListener('pointerdown', (e) => {
    xy =
      e.isPrimary && e.pointerType !== 'mouse' && !e.target.closest('a,button')
        ? [e.clientX, e.clientY]
        : null
  })
  surface.addEventListener(
    'touchmove',
    (e) => {
      if (
        xy &&
        e.cancelable &&
        e.touches.length === 1 &&
        Math.abs(e.touches[0].clientX - xy[0]) >
          Math.max(10, Math.abs(e.touches[0].clientY - xy[1]) * 1.5)
      )
        e.preventDefault()
    },
    { passive: false },
  )
  surface.addEventListener('pointercancel', () => (xy = null))
  surface.addEventListener('pointerup', (e) => {
    if (!xy) return
    const dx = e.clientX - xy[0],
      dy = e.clientY - xy[1]
    xy = null
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) mudar(dx < 0 ? 1 : -1)
  })
}
const early = getComputedStyle($('.copy')).visibility === 'hidden'
root.classList.add('ready')
if (motion() && early && scrollY < 8) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'transform,opacity' } })
  tl.from('.copy > *', { opacity: 0, y: 20, duration: 0.76, stagger: 0.07 }, 0.04)
  if (config.cart) {
    tl.from('.stage', { scale: 0.9, y: 25, duration: 1.05, ease: 'back.out(1.32)' }, 0)
    tl.from(
      '.confetti i',
      { y: -50, opacity: 0, rotation: 120, duration: 0.87, stagger: 0.04 },
      0.13,
    )
  } else if (sizes.length) {
    tl.from('.bubbles i', { y: 65, scale: 0.8, opacity: 0, stagger: 0.1, duration: 1.32 }, 0.23)
    tl.from('.stage', { y: 14, opacity: 0, duration: 0.68 }, 0)
  } else {
    tl.from('.stage', { scale: 1.055, duration: 1.45 }, 0)
    tl.from('.gallery', { x: 12, opacity: 0, duration: 0.65 }, 0.4)
  }
  if (quick) tl.from(quick, { y: 18, opacity: 0, duration: 0.65 }, 0.32)
}
if (motion() && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        observer.unobserve(entry.target)
        if (motion())
          gsap.from(entry.target.querySelectorAll('.photo'), {
            y: 22,
            duration: 0.62,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
          })
      }),
    { threshold: 0.08 },
  )
  observer.observe($('.cards'))
}
