import * as T from 'three'
import { random } from './cases.js'
import { hash, span, stride, sample, river, inBorough } from './country.js'
import { Mason } from './geometry.js'
import { village, tree, detail } from './husbandry.js'
const { min, max, abs, floor, hypot } = Math
const rows = span / stride,
  size = rows + 1

// Each parcel has its own colour, orientation and crop spacing. UVs span
// neighbouring tiles, including at negative indices. The red and green
// channels of a single mipmapped texture carry broad and fine grain.
export function pastureMaterial(city) {
  const n = 256,
    r = random(2124),
    bytes = new Uint8Array(n * n * 4)
  for (let i = 0; i < bytes.length; i += 4) {
    bytes[i] = r() * 255
    bytes[i + 1] = r() * 255
    bytes[i + 2] = r() * 255
    bytes[i + 3] = 255
  }
  const texture = new T.DataTexture(bytes, n, n)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipMapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide })
  mat.onBeforeCompile = function (shader) {
    shader.uniforms.grain = { value: texture }
    shader.uniforms.shade = { value: this.userData.shade }
    shader.uniforms.summer = { value: city === 'lisbon' ? 1 : 0 }
    shader.vertexShader =
      'attribute float yard; varying float clearing; varying vec3 pasture; varying vec2 lane, local;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       pasture=(modelMatrix*vec4(position,1.)).xyz;
       lane=uv;clearing=yard;local=position.xz/128.;`,
      )
    shader.fragmentShader =
      `
      uniform sampler2D grain,shade;
      uniform float summer;
      varying float clearing;
      varying vec3 pasture;
      varying vec2 lane,local;
      vec3 parcel(vec2 p) {
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
        q+=dot(q,q.yzx+19.19);
        return fract((q.xxy+q.yzz)*q.zyx);
      }
    ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 p=pasture.xz;
      vec3 detail=texture2D(grain,p*.017).rgb;
      vec3 weeds=texture2D(grain,p*.0024).rgb;
      vec2 bend=vec2(sin(.024*p.y+.012*p.x),cos(.031*p.x-.021*p.y));
      vec2 t=vec2(p.x+p.y*.18,p.y-p.x*.19)+bend*4.+6.*sin(p.yx*.009);
      vec2 cells=t/vec2(52.,36.);
      cells.x+=floor(cells.y)*.33;
      vec3 field=parcel(floor(cells));
      vec2 edges=abs(fract(cells+.5)-.5)*vec2(52.,36.);
      float furrow=mix(t.y,t.x+field.b*4.,step(.46,field.x));
      float rows=sin(furrow*mix(4.3,8.,field.b));
      float fade=1.-smoothstep(.6,2.3,fwidth(furrow)*6.);
      vec3 green=mix(vec3(.12,.206,.069),vec3(.39,.375,.119),field.r);
      vec3 yellow=mix(vec3(.26,.23,.064),vec3(.74,.49,.17),field.r);
      vec3 crop=mix(green,yellow,summer*.87+field.z*.11);
      if(field.g<.20)crop=mix(vec3(.237,.118,.062),vec3(.422,.247,.106),field.x);
      if(field.g>.82)crop*=vec3(.49,.74,.52);
      crop*=.79+fade*(.104*rows+.051*sin(2.*furrow))+weeds.y*.29+texture2D(grain,p*.00037).r*.19;
      float seam=min(edges.x,edges.y);
      float border=1.-smoothstep(.08,1.21,seam+weeds.r*.32);
      crop=mix(crop,vec3(.057,.093,.036),border*.85);
      float dist=min(abs(lane.x),abs(lane.y));
      float road=1.-smoothstep(1.23,1.92,dist+.34*weeds.z);
      vec3 dirt=mix(vec3(.46,.304,.153),vec3(.68,.49,.273),summer);
      float rut=1.-smoothstep(.025,.23,abs(dist-.73));
      crop=mix(crop,dirt*.69,clearing);
      crop=mix(crop,dirt*(1.-rut*.22),road);
      float rim=1.-smoothstep(.1,1.35,pasture.y+.38*weeds.r);
      crop=mix(crop,vec3(.33,.264,.146),rim);
      diffuseColor.rgb=crop*(.62+.22*weeds.g+.13*weeds.r+.19*detail.r+.19*detail.g);
      diffuseColor.rgb*=1.-texture2D(shade,local).r*vec3(.67,.61,.49);
    `,
      )
  }
  mat.addEventListener('dispose', () => texture.dispose())
  return mat
}

function lanePlan(city, i, j, v) {
  const x = i * span,
    z = j * span
  const u = (a, b) => 34 + (hash(a, b, 191) % 61)
  const cx = v ? v.x - x : u(i, j),
    cz = v ? v.z - z : u(j, i)
  // Each lane meets its neighbour at exactly the same point.
  function curve(t, a, b, c) {
    const q = min(1, max(0, ((t - b) / max(1, t < b ? b : span - b)) * (t < b ? -1 : 1)))
    return a + (c - a) * q * q * (3 - 2 * q)
  }
  const ns = (p) => curve(p, cx, cz, p < cz ? u(i, j - 1) : u(i, j))
  const ew = (p) => curve(p, cz, cx, p < cx ? u(j, i - 1) : u(j, i))
  return { ns, ew }
}
export function earth(group, material, city, i, j, v) {
  const x = i * span,
    z = j * span,
    flat = new Float32Array(size * size)
  const pos = [],
    uv = [],
    index = [],
    yard = []
  const { ns, ew } = lanePlan(city, i, j, v)
  for (let a = 0; a <= rows; a++) {
    const u = a * stride
    for (let b = 0; b <= rows; b++) {
      const k = a * size + b,
        w = b * stride,
        h = sample(city, x + u, z + w)
      flat[k] = h
      pos.push(u, h, w)
      uv.push(u - ns(w), w - ew(u))
      yard.push(v ? min(1, max(0, (31 - hypot(x + u - v.x, z + w - v.z)) * 0.09)) : 0)
      if (!a || !b) continue
      const h0 = k - size - 1
      // The existing city ground and Southwark cover their own footprint.
      if (x + u <= 272 && x + u >= -264 && z + w <= 5 && z + w >= -232) continue
      if (h < -3 && flat[k - 1] < -3 && flat[k - size] < -3 && flat[h0] < -3) continue
      index.push(h0, k, k - 1, h0, k - size, k)
    }
  }
  if (index.length) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('yard', new T.Float32BufferAttribute(yard, 1))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const tile = material.clone()
    tile.onBeforeCompile = material.onBeforeCompile
    const mask = new T.DataTexture(new Uint8Array(span * span), span, span, T.RedFormat)
    mask.magFilter = mask.minFilter = T.LinearFilter
    mask.needsUpdate = true
    tile.userData.shade = mask
    group.userData.shade = mask
    tile.addEventListener('dispose', () => mask.dispose())
    const land = new T.Mesh(geo, tile)
    land.position.set(x, 0, z)
    group.add(land)
  }
  return flat
}
export function dressTile(group, city, i, j, maps, ground, v) {
  const x = i * span,
    z = j * span
  const l = city === 'lisbon',
    M = new Mason(),
    roll = random(hash(i, j, l ? 392 : 512))
  const { ns, ew } = lanePlan(city, i, j, v)
  const blocks = []
  function block(x, z, w, d, y) {
    blocks.push([x, z, w * 0.5, d * 0.5, y])
  }
  const walks = []
  let sails
  if (v) {
    sails = village(M, city, v.x, v.z, ground, roll, v.kind, block)?.sails
    for (const s of [-1, 1]) {
      walks.push(
        [
          [v.x + s * 0.83, v.z - 19],
          [v.x + s * 0.83, v.z + 19],
        ],
        [
          [v.x - 18, v.z + s * 0.98],
          [v.x + 18, v.z + s * 0.98],
        ],
      )
    }
  }
  function free(a, b) {
    const px = x + a,
      pz = z + b
    if (v && hypot(px - v.x, pz - v.z) < 31) return false
    if (abs(px) < 281 && pz > -246 && pz < 60) return false
    if (inBorough(city, px, pz)) return false
    const [n, s] = river(city, px)
    return (pz < n - 5 || pz > s + 6) && abs(a - ns(b)) > 2.4 && abs(b - ew(a)) > 2.5
  }
  const grove = roll() > 0.73
  const plants = grove ? 82 : 23
  const ox = roll() * 80 + 24,
    oz = roll() * 80 + 24
  for (let k = 0; k < plants; k++) {
    let a = roll() * span,
      b = roll() * span
    if (grove && k > 10) {
      a = ox + (roll() + roll() - 1) * 37
      b = oz + (roll() + roll() - 1) * 32
    } else if (k % 3 === 0) a = ns(b) + (roll() < 0.5 ? -4 : 4)
    if (a < 0 || a >= span || b < 0 || b >= span || !free(a, b)) continue
    const px = x + a,
      pz = z + b,
      scale = 0.61 + roll() * 0.95
    const y = ground(px, pz)
    tree(M, city, px, y, pz, scale, roll, ground)
    block(px, pz, 2 * scale, 2 * scale, y + 5.36 * scale)
  }
  for (let k = 0; k < 6; k++) {
    const a = roll() * span,
      b = roll() * span
    if (free(a, b)) detail(M, city, x + a, ground(x + a, z + b), z + b, roll, ground)
  }
  // Split-rail pens break up the long grassy verges.
  for (let side of [-1, 1]) {
    if (!v && roll() < 0.52) continue
    const start = roll() * 55 + 8
    let prev
    for (let k = 0; k < 13; k++) {
      const b = start + k * 4.2,
        a = ns(b) + side * 4.4
      if (!free(a, b)) {
        prev = null
        continue
      }
      const px = x + a,
        pz = z + b,
        y = ground(px, pz)
      M.box(px, y - 0.15, pz, 0.14, 1.51, 0.14, 0x684527)
      for (let h of [0.53, 1.12])
        if (prev) M.rod([prev.x, prev.y + h, prev.z], [px, y + h, pz], 0.081, 0x916840, 3)
      prev = { x: px, y, z: pz }
    }
  }
  // Project the silhouettes into a metre-scale tile once. The fixed city
  // shadow atlas stays small and doesn't need to follow the bird.
  const shadow = group.parent?.userData.shade
  if (shadow) {
    const a = shadow.image.data
    a.fill(0)
    for (const [px, pz, w, d, top] of blocks) {
      const h = min(16, top - ground(px, pz))
      const tree = w < 2.3
      for (let f = 0; f <= 1; f += 0.2) {
        const u = px - x + h * f * 0.97,
          b = pz - z - h * f * 0.59
        const dw = w + f * (tree ? 2 : 1),
          dd = d + f * (tree ? 2 : 1)
        const strength = (tree ? 134 : 217) * (1 - f * 0.32)
        for (let j = max(0, floor(b - dd)); j <= min(span - 1, b + dd); j++)
          for (let i = max(0, floor(u - dw)); i <= min(span - 1, u + dw); i++) {
            const q = tree ? hypot((i - u) / dw, (j - b) / dd) : max(abs(i - u) / dw, abs(j - b) / dd)
            const k = j * span + i
            a[k] = max(a[k], strength * min(1, (1 - q) * (tree ? 1.6 : 6)))
          }
      }
    }
    shadow.needsUpdate = true
  }
  const mesh = M.build(group, maps)
  for (const obj of mesh.children) {
    obj.castShadow = obj.receiveShadow = false
    // Local coordinates preserve the grain of a wall after many miles.
    obj.geometry.translate(-x, 0, -z)
    obj.position.set(x, 0, z)
  }
  if (sails) group.add(sails)
  return { blocks, walks, sails }
}
