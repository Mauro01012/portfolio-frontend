import { linkOrcamento, telefoneValido } from './orcamento.js'

const gallery = $('#gallery'),
  picker = $('#picker'),
  sheet = $('#sheet')
const photos = $$('#slides img'),
  labels = ['A primeira dança', 'Recepção à noite', 'Mesa posta', 'Gastronomia']
let index = 0
function slide(i) {
  const from = index
  const direction = i > index ? 1 : -1
  index = (i + photos.length) % photos.length
  changePhoto(photos, from, index, direction)
  $('#position').textContent = String(index + 1).padStart(2, '0')
  $('.track b').style.transform = 'scaleX(' + (index + 1) / photos.length + ')'
  $('#rotulo-cena').textContent = labels[index]
  if (!gallery.open) return
  $('#full-photo').src = photos[index].src
  $('#full-photo').alt = labels[index]
  transitionGallery(direction)
  $('figcaption').textContent =
    `${index + 1} / ${photos.length}  ·  ${labels[index]}  ·  Imagem ilustrativa`
}
$$('[data-move]').forEach((el) => (el.onclick = () => slide(index + Number(el.dataset.move))))
$$('[data-gallery]').forEach(
  (el) =>
    (el.onclick = () => {
      show(gallery)
      slide(Number(el.dataset.gallery || index))
    }),
)
gallery.onclick = (e) => {
  if (e.target === gallery) gallery.close()
}
document.addEventListener('keydown', (e) => {
  if ($('#links').classList.contains('open')) {
    if (e.key === 'Escape') {
      menu(false)
      $('#menu').focus()
    }
    return
  }
  if (picker.open || sheet.open || (!gallery.open && scrollY > 100)) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') slide(index + (e.key === 'ArrowRight' ? 1 : -1))
})
for (const area of [gallery, $('.hero')]) {
  let touch
  area.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 && !e.target.closest('button,a') ? e.touches[0] : null
    },
    { passive: true },
  )
  area.addEventListener(
    'touchend',
    (e) => {
      if (!touch) return
      const diff = e.changedTouches[0].clientX - touch.clientX
      const vertical = e.changedTouches[0].clientY - touch.clientY
      if (Math.abs(diff) > Math.max(55, Math.abs(vertical) * 1.5)) slide(index + (diff > 0 ? -1 : 1))
      touch = null
    },
    { passive: true },
  )
}
function menu(open) {
  $('#links').classList.toggle('open', open)
  $('#menu').setAttribute('aria-expanded', String(open))
  $('#menu').innerHTML = icon(open ? 'x' : 'menu')
  if (open) {
    if (canAnimate())
      gsap.fromTo(
        '#links',
        { scale: 0.97, opacity: 0, y: -6 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.2,
          ease: 'power3.out',
          overwrite: true,
          clearProps: 'transform,opacity',
        },
      )
    else $('#links a').focus()
  }
}
matchMedia('(max-width:900px)').addEventListener('change', () => menu(false))
document.addEventListener('focusin', (e) => {
  if ($('#links').classList.contains('open') && !e.target.closest('header')) menu(false)
})
$('#menu').onclick = () => menu(!$('#links').classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes($('#menu')) && $('#links').classList.contains('open')) menu(false)
})

const plan = { tipo: '', data: '', pessoas: '' }
const destino = new URL('/', $('.whatsapp-link').href).href
const form = $('#order')
const campos = form.elements
campos.tipo.insertAdjacentHTML('beforeend', options(tipos))
campos.local.innerHTML = options(locais)

function atualizarLinks() {
  const link = linkOrcamento(destino, plan)
  for (const atalho of document.querySelectorAll('[data-whatsapp]')) atalho.href = link
}
atualizarLinks()
let month, anchor
function setField(key, value) {
  plan[key] = value
  campos[key].value = value ?? ''
  atualizarLinks()
  $('#vTipo').textContent = plan.tipo || 'Selecione'
  $('#vData').textContent =
    plan.data === null ? 'A definir' : plan.data ? dia(plan.data) : 'Escolha a data'
  $('#vPessoas').textContent = plan.pessoas
    ? plan.pessoas + ' ' + (plan.pessoas === 1 ? 'pessoa' : 'pessoas')
    : 'Quantidade'
  $$('.pick').forEach((b) => b.classList.toggle('has-value', plan[b.dataset.field] !== ''))
  picker.close()
  if (anchor) focusChange(anchor.querySelector('strong'))
}
function placePicker() {
  if (!picker.open) return
  const r = anchor.getBoundingClientRect(),
    w = picker.offsetWidth,
    h = picker.offsetHeight
  const below = innerWidth > 700 && innerHeight - r.bottom >= h + 22
  const above = !below && innerWidth > 700 && r.top >= h + 22
  const top = below ? r.bottom + 10 : above ? r.top - h - 10 : (innerHeight - h) / 2
  const left =
    innerWidth <= 700
      ? (innerWidth - w) / 2
      : Math.max(10, Math.min(innerWidth - w - 10, r.x + r.width / 2 - w / 2))
  picker.style.cssText = `position:fixed;inset:${Math.max(0, top)}px auto auto ${left}px;margin:0;--origin:${below ? 'top' : above ? 'bottom' : 'center'}`
}
window.addEventListener('resize', placePicker)
picker.onclose = () => anchor?.classList.remove('selected')
const dateKey = (month, day) =>
  [
    month.getFullYear(),
    String(month.getMonth() + 1).padStart(2, '0'),
    String(day).padStart(2, '0'),
  ].join('-')
function renderCalendar() {
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const title = month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  const today = hoje()
  $('#calendar').innerHTML =
    `<div class="month"><button class="circle" aria-label="Mês anterior" data-shift="-1" ${dateKey(month, 1) <= today ? 'disabled' : ''}>${icon('left')}</button><span aria-live="polite">${title}</span><button class="circle" aria-label="Próximo mês" data-shift="1">${icon('right')}</button></div>
    <div class="week">${'DSTQQSS'
      .split('')
      .map((day) => '<span>' + day + '</span>')
      .join('')}</div>
    <div class="days">${'<span></span>'.repeat(month.getDay())}${Array.from({ length: days }, (_, i) => {
      const d = dateKey(month, i + 1)
      return `<button data-day="${d}" class="${d === today ? 'today' : ''}" aria-label="${i + 1} de ${title}" aria-pressed="${plan.data === d}" ${d < today ? 'disabled' : ''}>${i + 1}</button>`
    }).join('')}</div><button class="text-link" id="flex">Ainda não sei a data</button>`
  $$('[data-shift]').forEach(
    (b) =>
      (b.onclick = () => {
        month.setMonth(month.getMonth() + Number(b.dataset.shift))
        renderCalendar()
        placePicker()
        $('[data-shift="' + b.dataset.shift + '"]').focus()
      }),
  )
  $$('[data-day]').forEach((b) => (b.onclick = () => setField('data', b.dataset.day)))
  $('#flex').onclick = () => setField('data', null)
}
$$('.pick').forEach(
  (b) =>
    (b.onclick = () => {
      anchor = b
      b.classList.add('selected')
      const title = { tipo: 'Tipo de evento', data: 'Data do evento', pessoas: 'Convidados' }[
        b.dataset.field
      ]
      picker.innerHTML = closeButton + `<h2 id="pick-title">${title}</h2>`
      if (b.dataset.field === 'tipo') {
        picker.insertAdjacentHTML(
          'beforeend',
          '<div class="options">' +
            tipos.map((t) => `<button aria-pressed="${t === plan.tipo}">${t}</button>`).join('') +
            '</div>',
        )
        $$('.options button').forEach((btn) => (btn.onclick = () => setField('tipo', btn.textContent)))
      } else if (b.dataset.field === 'data') {
        month = new Date((plan.data || hoje()).slice(0, 7) + '-01T12:00:00')
        picker.insertAdjacentHTML('beforeend', '<div id="calendar"></div>')
        renderCalendar()
      } else {
        picker.insertAdjacentHTML(
          'beforeend',
          `<form><div class="count"><button type="button" class="circle" aria-label="Diminuir" data-delta="-1">${icon('minus')}</button><input type="number" required aria-label="Número de convidados" min="1" max="9999" value="${plan.pessoas || 100}"><button type="button" class="circle" aria-label="Aumentar" data-delta="1">${icon('plus')}</button></div><button class="primary">Aplicar</button></form>`,
        )
        const count = $('.count input')
        $$('[data-delta]').forEach(
          (el) =>
            (el.onclick = () =>
              (count.value = Math.min(
                9999,
                Math.max(1, Number(count.value) + Number(el.dataset.delta)),
              ))),
        )
        $('#picker form').onsubmit = (e) => {
          e.preventDefault()
          setField('pessoas', Number(count.value))
        }
      }
      show(picker)
      placePicker()
    }),
)
// Os dados pessoais ficam só no formulário até o cliente optar por sair para o WhatsApp.
const error = form.querySelector('.error')
for (const button of $$('[data-quote]')) {
  button.onclick = () => {
    if (button.dataset.quote) campos.local.value = button.dataset.quote
    campos.data.min = hoje()
    error.textContent = ''
    show(sheet)
  }
}
form.addEventListener('input', () => {
  error.textContent = ''
})
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const dados = Object.fromEntries(new FormData(form))
  if (dados.nome.trim().length < 2) {
    campos.nome.focus()
    error.textContent = 'Informe seu nome.'
    return
  }
  if (!telefoneValido(dados.telefone)) {
    campos.telefone.focus()
    error.textContent = 'Informe um telefone com DDD ou deixe o campo em branco.'
    return
  }
  // Navegação no próprio clique evita bloqueios de pop-up em celulares.
  window.location.assign(linkOrcamento(destino, dados))
})
