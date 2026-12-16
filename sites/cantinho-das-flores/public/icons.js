const paths = {
  heart: 'M20.7 4.9a5.6 5.6 0 0 0-8 0l-.7.8-.7-.8a5.66 5.66 0 0 0-8 8L12 21l8.7-8.1a5.7 5.7 0 0 0 0-8Z',
  instagram:
    'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.5-5.5h.1',
  bag: 'M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 0 1 8 0v4',
  truck:
    'M2 17V5h13v12H9m6-9h4l3 5v4h-1M5 17H2m4.9-2a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 1 1 0-4.6ZM18.2 15a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 1 1 0-4.6ZM15 13h7',
  check: 'm4 12 5 5L20 6',
  gift: 'M4 12v9h16v-9M2 8h20v4H2ZM12 8v13M12 8Q9-1 5 3q-3 5 7 5ZM12 8q3-9 7-5 3 5-7 5Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2V4m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  star: 'M12 2c.8 6 3 9 10 10-7 1-9 4-10 10-1-6-3-9-10-10 7-1 9-4 10-10Z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  menu: 'M2 7h20M2 16h20',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  down: 'M12 3v18m-7-7 7 7 7-7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  external: 'M5 19 19 5M6 5h13v13',
  plus: 'M4 12h16M12 4v16',
  close: 'M5 5 19 19 M19 5 5 19',
  whatsapp: 'M21.6 11.7a9.5 9.5 0 0 1-14 8.4L2 21.7l1.6-5.4A9.5 9.5 0 1 1 21.6 11.7Z',
}
export function icon(key) {
  const phone =
    '<path fill="currentColor" stroke="none" d="M8 6.7c-.8 0-1.6 1.2-1.6 2.5 0 2 2.8 6.4 7.2 7.9 1.5.5 3.6-.4 3.8-1.6l.1-1c0-.4-2.4-1.5-2.8-1.5s-1 1.5-1.6 1.4c-1.4-.5-3-2-3.7-3.2-.3-.5 1.1-1.1 1-1.7-.2-.9-1.1-2.8-1.4-2.8Z"/>'
  return (
    '<svg aria-hidden="true" class="icon i-' +
    key +
    '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[key] +
    '"/>' +
    (key === 'whatsapp' ? phone : '') +
    '</svg>'
  )
}
