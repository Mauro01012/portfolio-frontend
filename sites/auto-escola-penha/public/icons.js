const paths = {
  car: 'M3 11l2.3-5.3A2 2 0 0 1 7.1 4.5h9.8a2 2 0 0 1 1.8 1.2L21 11M3 11l-1 2v5.5a1 1 0 0 0 1 1H5a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V13l-1-2H3Zm2 3h2m10 0h2M1 9h2m18 0h2',
  bike: 'M8 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM23 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM19.4 16l-4-11h-3m3.7 2.3h2M2 9l6 .2 3 1.8 2-2h3.8M6 10l5 6h2l4.1-5',
  wheel:
    'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 11q10-4 20 0M2 13q8-1 9 9m2 0q1-10 9-9M13.5 12.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
  license:
    'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM10.5 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM5 16q3.5-5 7 0m2-6h5m-5 4h3',
  gear: 'M5 4v16M12 4v16M19 4v8H5',
  instagram:
    'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.5-5.5h.1',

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
