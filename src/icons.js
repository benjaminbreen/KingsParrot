const shapes = {
  moth: '<path d="M13 9v12m0-11C9 7 6 4 1 4c1 8 4 10 10 10-6 0-7 4-5 8 4 0 6-3 7-8 1 5 3 8 7 8 2-4 1-8-5-8 6 0 9-2 10-10-5 0-8 3-12 6zm0 0q0-5-4-7m4 7q0-5 4-7"/><path d="m6 9 2 1m12-1-2 1"/>',
  bell: '<path d="M4 18c5-3 0-13 9-13s4 10 9 13zm6 2a3 3 0 0 0 6 0M13 5V2"/>',
  survey:
    '<circle cx="13" cy="13" r="10.3"/><path d="m8 20 3.6-8.5L18 6l-3.4 8.5zM11.6 11.5l3 3M13 1v4m0 16v4M1 13h4m16 0h4"/>',
  sun: '<circle cx="13" cy="13" r="5"/><path d="M13 1v4m0 16v4M1 13h4m16 0h4M4 4l3 3m12 12 3 3M4 22l3-3M19 7l3-3"/>',
  sound: '<path d="M3 10v6h4l6 5V5l-6 5zM16 9q4 4 0 8M19 6q7 7 0 14"/>',
  silent: '<path d="M3 10v6h4l6 5V5l-6 5zM17 10l6 6m0-6-6 6"/>',
  map: '<path d="M3 6l6-3 8 3 6-3v17l-6 3-8-3-6 3zM9 3v17m8-14v17"/>',
  book: '<path d="M3 4h6l4 2 4-2h6v16h-6l-4 2-4-2H3zM13 6v16M6 8l4 .8M6 12l4 .8m6-4 4-.8m-4 4.8 4-.8"/>',
  pause: '<path d="M9 5v16m8-16v16" stroke-width="3"/>',
  feather: '<path d="M2 24 18 8M6 20Q1 6 23 3L20 13l-6 2h4Q15 20 6 20Z"/>',
  arrow: '<path d="M3 13h20m-8-6 8 6-8 6"/>',
  back: '<path d="M4 13h18M11 6l-7 7 7 7"/>',
  crown: '<path d="m2 7 5 12h12l5-12-7 5-4-8-4 8zM7 22h12M8 16h10"/>',
  lock: '<rect x="6" y="11" width="14" height="11" rx="1"/><path d="M9 11V7a4 4 0 0 1 8 0v4m-4 4v3"/>',
  gem: '<path d="M3 10 8 4h10l5 6-10 12zM3 10h20M13 4l-4 6 4 12 4-12z"/>',
  cross: '<path d="m6 6 14 14M20 6 6 20"/>',
  kite: '<path d="M3 10 13 2l10 8-10 13zM3 10h20M13 2v21"/>',
  london:
    '<path d="M2 22h22M4 20V9l3-5 3 5v11m6 0V9l3-5 3 5v11M2 10h9m4 0h9M10 14h6m-6 6q3-7 6 0m-9-8v3m12-3v3M7 4V2m12 2V2"/>',
  lisbon: '<path d="M3 18q11 4 20-2l-4 6H8zM12 18V3l6 1-6 2M9 6l-6 9h6zM15 8v7l8-1zM5 24h15"/>',
}
export const icon = (name) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 26 26" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  shapes[name] +
  '</svg>'
export const flourish =
  '<svg viewBox="0 0 240 32" class="flourish" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 16q39-1 77-2t29 4c-14 15-28-6-8-5 10 0 9 7 21 10 12-3 11-10 21-10 20-1 6 20-8 5-9-6 6-5 29-4l77 2M118 18l-8-11 10 5 10-5-8 11zm2-9v-6"/></svg>'
