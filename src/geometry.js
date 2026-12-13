import * as T from 'three'

const files = globalThis.kingFiles ?? {
  'facades.webp': new URL('../art/facades.webp', import.meta.url).href,
  'materials.webp': new URL('../art/materials.webp', import.meta.url).href,
  'sky.webp': new URL('../art/sky.webp', import.meta.url).href,
  'merchant.glb': new URL('../art/merchant.glb', import.meta.url).href,
}
export const source = (name) => files[name]
export const TAU = Math.PI * 2
export async function surfaces() {
  const load = async (name) => {
    const img = new Image()
    img.src = source(name + '.webp')
    await img.decode()
    return img
  }
  const [walls, samples, sky] = await Promise.all(['facades', 'materials', 'sky'].map(load))
  const maps = [null]
  for (const image of [walls, samples]) {
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 2; x++) {
        const c = document.createElement('canvas'),
          w = image.width / 2
        c.width = c.height = 512
        c.getContext('2d').drawImage(image, x * w + 4, y * w + 4, w - 8, w - 8, 0, 0, 512, 512)
        const tex = new T.CanvasTexture(c)
        tex.wrapS = tex.wrapT = T.RepeatWrapping
        tex.anisotropy = 4
        tex.colorSpace = T.SRGBColorSpace
        maps.push(tex)
      }
  }
  const clouds = new T.Texture(sky)
  clouds.wrapS = T.MirroredRepeatWrapping
  clouds.needsUpdate = true
  clouds.colorSpace = T.SRGBColorSpace
  return { maps, clouds }
}

// Static surfaces share a buffer for each material. Colours also carry eave and ground shade.
export class Mason {
  constructor() {
    this.batches = new Map()
  }
  batch(mat) {
    if (!this.batches.has(mat)) this.batches.set(mat, { pos: [], uv: [], col: [], idx: [] })
    return this.batches.get(mat)
  }
  face(points, col, mat = 0, u = 1, v = 1, shade = 1) {
    const b = this.batch(mat),
      n = b.pos.length / 3,
      c = new T.Color(col)
    for (let i = 0; i < points.length; i++) {
      b.pos.push(...points[i])
      let f = i <= 1 ? shade : 1
      b.col.push(c.r * f, c.g * f, c.b * f)
      b.uv.push(i === 0 ? 0 : i === 1 ? u : points.length === 3 ? u / 2 : i === 2 ? u : 0, i < 2 ? 0 : v)
    }
    b.idx.push(n, n + 1, n + 2)
    if (points.length === 4) b.idx.push(n + 2, n + 3, n)
  }
  quad(a, b, c, d, color, mat = 0, u = 1, v = 1, s = 1) {
    this.face([a, b, c, d], color, mat, u, v, s)
  }
  box(x, y, z, w, h, d, col, mat = 0, shade = 0.69) {
    let a = x - w / 2,
      b = x + w / 2,
      c = z - d / 2,
      j = z + d / 2,
      t = y + h
    this.quad([a, y, j], [b, y, j], [b, t, j], [a, t, j], col, mat, 1, 1, shade)
    this.quad([b, y, c], [a, y, c], [a, t, c], [b, t, c], col, mat, 1, 1, shade)
    this.quad([a, y, c], [a, y, j], [a, t, j], [a, t, c], col, mat, 1, 1, shade)
    this.quad([b, y, j], [b, y, c], [b, t, c], [b, t, j], col, mat, 1, 1, shade)
    this.quad([a, t, j], [b, t, j], [b, t, c], [a, t, c], col, mat === 8 ? 8 : 0)
    if (y > 1) this.quad([a, y, c], [b, y, c], [b, y, j], [a, y, j], col, 0, 1, 1, 0.55)
  }
  rod(a, b, r, c, k = 5, R = r) {
    const axis = new T.Vector3()
      .fromArray(b)
      .sub(new T.Vector3(...a))
      .normalize()
    const u = new T.Vector3()
      .crossVectors(axis, Math.abs(axis.y) > 0.96 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0))
      .normalize()
    const v = new T.Vector3().crossVectors(axis, u)
    const p = (a, r, i) =>
      a.map(
        (x, j) =>
          x +
          r *
            (Math.cos((TAU * i) / k) * u.getComponent(j) + Math.sin((TAU * i) / k) * v.getComponent(j)),
      )
    let aa = p(a, r, 0),
      bb = p(b, R, 0)
    for (let i = 1; i <= k; i++) {
      const A = p(a, r, i),
        B = p(b, R, i)
      this.quad(aa, A, B, bb, c, 0, 1, 1, 0.79)
      if (R > 0.04) this.face([b, bb, B], c)
      aa = A
      bb = B
    }
  }
  shaft(x, y, z, r, h, c, k = 8, R = r) {
    this.rod([x, y, z], [x, y + h, z], r, c, k, R)
  }
  roof(x, y, z, w, d, h, col, tile = 5, hip = 0.22) {
    const l = x - w / 2,
      r = x + w / 2,
      f = z + d / 2,
      b = z - d / 2,
      m = y + h,
      t = w * hip,
      A = [l, y, f],
      B = [r, y, f],
      C = [r, y, b],
      D = [l, y, b],
      E = [l + t, m, z],
      F = [r - t, m, z]
    this.quad(A, B, F, E, col, tile, w / 5.8, d / 10, 0.82)
    this.quad(C, D, E, F, col, tile, w / 5.8, d / 10, 0.82)
    for (const tri of [
      [B, C, F],
      [D, A, E],
    ])
      this.face(tri, hip === 0 ? 0xd7b893 : col, hip === 0 ? 0 : tile, d / 5.8, d / 10, 0.78)
    this.rod(E, F, 0.13, tile === 5 ? 0xd6723e : 0x687480, 4)
  }
  build(scene, maps) {
    const g = new T.Group()
    for (const [key, b] of this.batches) {
      const geo = new T.BufferGeometry()
      for (const [name, array, n] of [
        ['position', b.pos, 3],
        ['color', b.col, 3],
        ['uv', b.uv, 2],
      ])
        geo.setAttribute(name, new T.Float32BufferAttribute(array, n))
      geo.setIndex(b.idx)
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
      const material = new T.MeshLambertMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        map: maps[key] ?? null,
      })
      if (maps[key]?.userData.panes && scene.userData.evening) {
        // The same alpha channel carries a weak reflection on unlit windows
        // and the stronger candlelight on the lit ones.
        material.onBeforeCompile = (shader) => {
          shader.uniforms.twilight = scene.userData.evening
          shader.fragmentShader =
            'uniform float twilight;\n' +
            shader.fragmentShader.replace(
              '#include <opaque_fragment>',
              `
            float lamp=1.-diffuseColor.a;
            vec3 eye=normalize(vViewPosition);
            vec3 reflection=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
            float glass=smoothstep(.02,.10,lamp)*(1.-.88*twilight);
            float edge=1.-abs(dot(eye,normal));
            outgoingLight+=glass*vec3(.19,.32,.46)*(.08+.81*edge*edge)*smoothstep(-.37,.22,reflection.y);
            outgoingLight+=twilight*max(0.,lamp-.115)*vec3(1.95,.686,.136);
            diffuseColor.a=1.;
            #include <opaque_fragment>
          `,
            )
        }
      }
      if ((key === 3 || key === 4) && scene.userData.evening) {
        material.onBeforeCompile = (shader) => {
          shader.uniforms.twilight = scene.userData.evening
          shader.fragmentShader =
            'uniform float twilight;\n' +
            shader.fragmentShader.replace(
              '#include <opaque_fragment>',
              `
            vec2 cell=floor(vMapUv*3.);
            vec2 w=abs(fract(vMapUv*3.)-.5);
            float lit=1.-smoothstep(.25,.32,w.x);
            lit*=1.-smoothstep(.31,.39,w.y);
            float house=floor(200.*vColor.r/max(.001,vColor.g)+.5);
            float spread=fract(house*.418+cell.x*.337+cell.y*.213);
            if(cell.x==1.&&cell.y==0.)lit=0.;
            lit*=smoothstep(.31,.68,spread);
            outgoingLight+=twilight*lit*vec3(1.,.385,.063)*(.075+2.71*min(.24,diffuseColor.r));
            #include <opaque_fragment>
          `,
            )
        }
      }
      const m = new T.Mesh(geo, material)
      m.castShadow = true
      m.receiveShadow = true
      g.add(m)
    }
    scene.add(g)
    this.batches.clear()
    return g
  }
}
