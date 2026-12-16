const paths = {
  heart:
    'M20.6 4.9a5.5 5.5 0 0 0-7.8 0l-.8.8-.8-.8a5.5 5.5 0 0 0-7.8 7.8L12 21l8.6-8.3a5.5 5.5 0 0 0 0-7.8Z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  menu: 'M2 7h20M2 16h20',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  down: 'M12 3v18m-7-7 7 7 7-7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  external: 'M5 19 19 5M6 5h13v13',
  plus: 'M4 12h16M12 4v16',
  close: 'M5 5 19 19 M19 5 5 19',
  calendar:
    'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M8.5 15l2.2 2.2 4.6-4.6',
  strands: 'M3 18C12 18 10 2 21 2M3 21C15 21 13 5 22 5M9 22C19 19 16 10 22 9M3 14C8 13 7 5 13 3',
  truck:
    'M2 17V5h13v12H9m6-9h4l3 5v4h-1M5 17H2m4.9-2a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 1 1 0-4.6ZM18.2 15a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 1 1 0-4.6ZM15 13h7M2 9h6M2 12h3',
  check: 'm4 12 5 5L20 6',
  whatsapp: 'M21.6 11.7a9.5 9.5 0 0 1-14 8.4L2 21.7l1.6-5.4A9.5 9.5 0 1 1 21.6 11.7Z',
}
export function icon(key) {
  const phone =
    '<path fill="currentColor" stroke="none" d="M8 6.7c-.8 0-1.6 1.2-1.6 2.5 0 2 2.8 6.4 7.2 7.9 1.5.5 3.6-.4 3.8-1.6l.1-1c0-.4-2.4-1.5-2.8-1.5s-1 1.5-1.6 1.4c-1.4-.5-3-2-3.7-3.2-.3-.5 1.1-1.1 1-1.7-.2-.9-1.1-2.8-1.4-2.8Z"/>'
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[key] +
    '"/>' +
    (key === 'whatsapp' ? phone : '') +
    '</svg>'
  )
}
