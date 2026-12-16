const paths = {
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  people:
    'M2 20v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm3-4a4 4 0 0 1 0 8m1 2a6 6 0 0 1 5 6v1',
  chair:
    'M5 13V5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v8M5 16l-1 6m15-6 1 6M9 2v11m6-11v11M4 13h16a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3Z',
  cloche: 'M2 17h20M3 17a9 9 0 0 1 18 0m-9-9V5m-1.5 0h3M5 20h14M7 14a5 5 0 0 1 3-3',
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
