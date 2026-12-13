import * as T from 'three'
import { specimen } from './specimen.js'
import { newHunt } from './silk.js'

const { sin, cos, PI } = Math
// Vantage points above the three places named in each letter.
const sites = {
  lisbon: [
    [112, 25, 74, -1.35, 0.18],
    [-55, 51, -74, 0.74, 0.36],
    [156, 65, -36, -0.97, 0.4],
  ],
  london: [
    [-42, 19, 85, -1.26, 0.21],
    [-18, 46, -46, -0.86, 0.35],
    [65, 38, 74, 0.78, 0.31],
  ],
}
const vector = new T.Vector3()
export function nocturne(scene, city, seed) {
  const stage = new T.Group()
  scene.add(stage)
  const images = new Map()
  function texture(index) {
    if (!images.has(index)) {
      const map = new T.CanvasTexture(specimen(city, index, index === -1))
      map.colorSpace = T.SRGBColorSpace
      images.set(index, map)
    }
    return images.get(index)
  }
  // A pair of continuous curved wings folded around the spine of the letter.
  function insect() {
    const geo = new T.PlaneGeometry(1.19, 0.925, 16, 2)
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: { page: { value: null }, beat: { value: 0 }, lit: { value: 0 }, ink: { value: 0 } },
      vertexShader: `
        uniform float beat;
        varying vec2 tex;
        varying float glint;
        void main(){
          tex=uv;
          vec3 p=position;
          float wing=smoothstep(.02,.4,abs(p.x));
          float a=(.26+.81*sin(beat-abs(p.x)*.95+p.y*.58))*smoothstep(.0,.09,abs(p.x));
          p.z+=sin(a)*abs(p.x);
          p.x*=cos(a);
          glint=.7+wing*max(0.,sin(beat))*.38;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `
        varying vec2 tex;
        varying float glint;
        uniform sampler2D page;
        uniform float ink, lit;
        void main(){
          vec4 c=texture2D(page,tex);
          c.rgb*=ink>.5?1.45:(.85+glint*.64);
          c.rgb+=mix(vec3(.08,.055,.01),vec3(.02,.35,.5),lit)*(1.-ink);
          if(ink>.5)c.rgb=mix(c.rgb,vec3(.18,.54,.73),lit*.87);
          gl_FragColor=c;
          #include <colorspace_fragment>
        }`,
    })
    const mesh = new T.Mesh(geo, mat)
    stage.add(mesh)
    return mesh
  }
  const moths = Array.from({ length: 11 }, insect)
  stage.visible = false
  let plate = 0,
    g,
    frame,
    scale,
    width,
    height
  function size() {
    width = innerWidth
    height = innerHeight
    scale = Math.min(width / 9.2, height / 10)
    g.resize(Math.min(9, width / scale / 2 - 0.65), Math.min(6, height / scale / 2 - 1.08))
    frame = { width, height, scale }
  }
  return {
    get frame() {
      return frame
    },
    get game() {
      return g
    },
    preview(n) {
      plate = n
      g = null
      stage.visible = false
    },
    start(n) {
      plate = n
      g = newHunt(seed + (city === 'london' ? 8301 : 0), n)
      size()
      for (const [i, mesh] of moths.entries()) {
        mesh.visible = !!g.moths[i]
        if (mesh.visible) {
          const ink = g.moths[i].ink
          mesh.material.uniforms.page.value = texture(ink ? -1 : n)
          mesh.material.uniforms.ink.value = +ink
        }
      }
      stage.visible = true
    },
    clear() {
      stage.visible = false
      g = null
    },
    step(t, dt, keys, eye, bird, rim) {
      const [x, y, z, a, pitch] = sites[city][plate]
      eye.position.set(x + sin(t * 0.095) * 2, y + sin(t * 0.25) * 0.56, z + cos(t * 0.18) * 1.3)
      eye.rotation.set(-pitch, -a + 0.047 * sin(t * 0.11), 0, 'YXZ')
      eye.fov = innerWidth < innerHeight ? 71 : 56
      eye.updateProjectionMatrix()
      bird.visible = !!g
      if (!g) return
      if (width !== innerWidth || height !== innerHeight) size()
      const key = (a, b) => +(keys.has(a) || keys.has(b))
      g.step(
        dt,
        key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
        key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp'),
      )
      const unit = (2 * scale) / height / eye.projectionMatrix.elements[5]
      stage.position.copy(eye.position).add(vector.set(0, 0, -9).applyQuaternion(eye.quaternion))
      stage.quaternion.copy(eye.quaternion)
      stage.scale.setScalar(unit * 9)
      for (const [i, m] of g.moths.entries()) {
        const mesh = moths[i]
        mesh.visible = !m.found
        if (m.found) continue
        mesh.position.set(m.x, -m.y, 0)
        // Face the observer even at the edge of a wide field of view.
        mesh.rotation.set(
          -Math.atan(m.y * unit),
          -Math.atan(m.x * unit),
          0.45 * sin(t * 0.93 + m.f),
          'YXZ',
        )
        mesh.material.uniforms.beat.value = t * (g.frozen ? 2 : 8.2) + m.f
        mesh.material.uniforms.lit.value = +!!g.frozen
      }
      bird.scale.setScalar(6 * unit * 0.49)
      vector.set(g.x * unit * 6, -g.y * unit * 6, -6).applyQuaternion(eye.quaternion)
      bird.position.copy(eye.position).add(vector)
      bird.rotation.set(PI * 0.5 - 0.32, 0, -g.yaw, 'ZXY')
      bird.rotateZ(-g.roll * 0.46)
      bird.quaternion.premultiply(eye.quaternion)
      rim.position.copy(bird.position).add(vector.set(-0.46, 0.46, 0.92).applyQuaternion(eye.quaternion))
      rim.intensity = 2.8
    },
    dispose() {
      for (const map of images.values()) map.dispose()
      for (const mesh of moths) {
        mesh.material.dispose()
        mesh.geometry.dispose()
      }
      stage.removeFromParent()
    },
  }
}
