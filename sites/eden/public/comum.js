const $ = (sel) => document.querySelector(sel)
const $$ = (sel) => Array.from(document.querySelectorAll(sel))
const paths = {
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  down: 'M6 9l6 6 6-6',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  south: 'M12 2v20m-6-6 6 6 6-6',
  'arrow-up-right': 'M5 19 19 5M6 5h13v13',
  expand: 'M14 4h6v6m0-6-6 6M4 14v6h6m-6 0 6-6',
  calendar:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M8 14h.3M12 14h.3M16 14h.3M8 17.5h.3M12 17.5h.3',
  people:
    'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8.5 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM16 3.4a4 4 0 0 1 0 7.2m1.5 3.8a5 5 0 0 1 4.5 5V21',
  glasses:
    'M6 3l5 2-2.4 6c-1.4 3.5-6.5 1.6-5.3-2L6 3ZM18 3l-5 2 2.4 6c1.4 3.5 6.5 1.6 5.3-2L18 3ZM4.6 12.7 2.4 19M.5 18.4l5 1.9m13.9-7.6 2.2 6.3m1.9-.6-5 1.9M4.4 7.1l5.1 2M19.6 7.1l-5.1 2',
  whatsapp: 'M21.6 11.7a9.5 9.5 0 0 1-14 8.4L2 21.7l1.6-5.4A9.5 9.5 0 1 1 21.6 11.7Z',
  x: 'M6 6l12 12M6 18 18 6',
  menu: 'M2 6h20M2 12h20M2 18h20',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
}
function icon(name) {
  return `<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="${paths[name]}"/>${name === 'whatsapp' ? '<path fill="currentColor" stroke="none" d="M8 6.7c-.8 0-1.6 1.2-1.6 2.5 0 2 2.8 6.4 7.2 7.9 1.5.5 3.6-.4 3.8-1.6l.1-1c0-.4-2.4-1.5-2.8-1.5s-1 1.5-1.6 1.4c-1.4-.5-3-2-3.7-3.2-.3-.5 1.1-1.1 1-1.7-.2-.9-1.1-2.8-1.4-2.8Z"/>' : ''}</svg>`
}
$$('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
const tipos = [
  'Casamento',
  'Mini wedding',
  '15 anos',
  'Aniversário',
  'Bodas',
  'Formatura',
  'Corporativo',
  'Outro',
]
const locais = ['A definir', 'Éden', 'Betel']
const hoje = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Fortaleza' }).format(new Date())
const dia = (iso) => (iso ? iso.split('-').reverse().join('/') : 'A definir')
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
const options = (items, value) =>
  items.map((t) => `<option ${t === value ? 'selected' : ''}>${t}</option>`).join('')
function show(el) {
  if (!el.open) {
    document.body.style.setProperty(
      '--scroll-size',
      innerWidth - document.documentElement.clientWidth + 'px',
    )
    el.showModal()
  }
  el.scrollTop = 0
}
const closeButton = `<button class="circle close" data-close aria-label="Fechar" type="button">${icon('x')}</button>`
document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-close]')
  if (btn) btn.closest('dialog').close()
  if (event.target.tagName === 'DIALOG') {
    const r = event.target.getBoundingClientRect()
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      event.target.close()
  }
})
