import { random } from './cases.js'
// A few loose plumes drift out of the canopy. Each is drawn as two rows of barbs.
export function front() {
  const r = random(1591)
  let plumes = ''
  for (let n = 0; n < 5; n++) {
    let paths = ''
    const colour = [
      ['#cb2716', '#962112', '#f54518'],
      ['#096dab', '#134e72', '#4fbeeb'],
      ['#d38313', '#a05119', '#ffcd46'],
    ][n % 3]
    const x = (y) => 10 + 3 * Math.sin(y * 3.9)
    for (let s of [-1, 1]) {
      for (let i = 0; i < 41; i++) {
        const y = i / 46
        const d =
          s *
          (s > 0 ? 9 : 6) *
          Math.sin(Math.PI * y) ** 0.61 *
          (1 - r() * 0.12) *
          (i % 13 === 0 ? 0.63 : 1)
        paths +=
          '<path d="M' +
          x(y) +
          ' ' +
          (y * 58 + 5) +
          ' q' +
          d * 0.6 +
          ' -1 ' +
          d +
          ' ' +
          (-5 * y - 2.7) +
          '" fill="none" stroke="' +
          colour[r() < 0.11 ? 2 : s > 0 ? 1 : 0] +
          '" stroke-width="1.91"/>'
      }
    }
    plumes +=
      '<svg viewBox="0 0 24 64" style="left:' +
      [54, 73, 95, 83, 48][n] +
      '%;width:' +
      (8 + r() * 13) +
      'px;animation-delay:-' +
      n * 4.3 +
      's;animation-duration:' +
      (17 + r() * 8) +
      's">' +
      paths +
      '<path d="M10 4Q18 29 8 62" fill="none" stroke="#ffdf99" stroke-width=".73"/></svg>'
  }
  let glints = ''
  for (let i = 0; i < 45; i++) {
    glints +=
      '<i style="left:' +
      r() * 100 +
      '%;top:' +
      r() * 97 +
      '%;animation-delay:-' +
      r() * 12 +
      's;animation-duration:' +
      (6 + r() * 9) +
      's"></i>'
  }
  return '<div aria-hidden="true" class="drift">' + glints + plumes + '</div>'
}
