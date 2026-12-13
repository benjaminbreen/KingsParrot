import * as T from 'three'
import { random } from './cases.js'

// A periodic height field, its two slopes and a sparse star field share a tile.
// A second current crosses the first at an angle, so their peaks come and go.
let rippleData
function ripples() {
  const size = 256
  if (!rippleData) {
    const roll = random(221),
      heights = new Float32Array(size * size),
      tile = new Uint8ClampedArray(heights.length * 4),
      ease = (t) => t * t * (3 - 2 * t)
    for (const [freq, weight] of [
      [4, 0.55],
      [8, 0.62],
      [16, 0.43],
      [32, 0.24],
      [64, 0.12],
      [128, 0.055],
    ]) {
      const cells = Float32Array.from({ length: freq * freq }, () => roll() - 0.5)
      for (let y = 0; y < size; y++) {
        const v = (y * freq) / size,
          row = Math.floor(v),
          a = row * freq,
          b = ((row + 1) % freq) * freq,
          f = ease(v - row)
        for (let x = 0; x < size; x++) {
          const u = (x * freq) / size,
            left = Math.floor(u),
            right = (left + 1) % freq,
            g = ease(u - left),
            h = cells[a + left] * (1 - g) + cells[a + right] * g,
            k = cells[b + left] * (1 - g) + cells[b + right] * g
          heights[y * size + x] += weight * (h * (1 - f) + k * f)
        }
      }
    }
    const sample = (x, y) => heights[(y & 255) * size + (x & 255)]
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4
        tile[i] = 128 + 570 * (sample(x - 1, y) - sample(x + 1, y))
        tile[i + 1] = 128 + 570 * (sample(x, y - 1) - sample(x, y + 1))
        tile[i + 2] = 128 + 188 * sample(x, y)
        tile[i + 3] = roll() > 0.998 ? 73 + roll() * 182 : 0
      }
    }
    rippleData = new Uint8Array(tile.buffer)
  }
  const map = new T.DataTexture(rippleData, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// Birds share a single draw. The dark wing tips lag a beat behind the wrists.
function seabirds(scene) {
  const n = 48,
    geometry = new T.BufferGeometry(),
    positions = new T.BufferAttribute(new Float32Array(n * 13 * 3), 3).setUsage(T.DynamicDrawUsage),
    indices = [],
    colors = []
  const pattern = [
    0xe6bc81, 0xffedd6, 0x383944, 0xd1c8b8, 0x484958, 0x92857a, 0xe5d9bf, 0x565359, 0x222129, 0x92857a,
    0xe5d9bf, 0x565359, 0x222129,
  ].map((hex) => new T.Color(hex))
  const faces = [
    0, 1, 5, 0, 1, 9, 1, 2, 5, 1, 2, 9, 2, 3, 5, 2, 4, 9, 5, 6, 7, 5, 7, 2, 6, 7, 8, 9, 10, 11, 9, 11, 2,
    10, 11, 12,
  ]
  for (let i = 0; i < n; i++) {
    for (const color of pattern) colors.push(color.r, color.g, color.b)
    for (const k of faces) indices.push(i * 13 + k)
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const gulls = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  gulls.frustumCulled = false
  scene.add(gulls)
  const water = [67, 105, 56, 87, 47, 96]
  return (t, night) => {
    gulls.material.color.setScalar(1 - 0.84 * night)
    for (let i = 0; i < n; i++) {
      const flock = i % 6,
        radius = 12 + (i % 7) * 2.7,
        a = t * (0.19 + (i % 4) * 0.033) + i * 12.19,
        c = Math.cos(a),
        s = Math.sin(a),
        x = (flock - 2.5) * 54 + c * radius,
        y = 14 + (i % 11) * 2.53 + 3.3 * Math.sin(2 * a),
        z = water[flock] + s * radius,
        phase = t * 10 + i * 1.7,
        power = T.MathUtils.smoothstep(Math.sin(3 * a), -0.19, 0.7),
        elbow = 0.12 + power * Math.sin(phase) * 0.17,
        tip = power * 0.48 * Math.sin(phase - 0.73) - 0.02,
        k = i * 13
      positions.setXYZ(k, x - s * 0.52, y + 0.04, z + c * 0.52)
      positions.setXYZ(k + 1, x - s * 0.33, y + 0.1, z + c * 0.33)
      positions.setXYZ(k + 2, x + s * 0.17, y - 0.056, z - c * 0.17)
      for (let j = 0; j < 2; j++) {
        const u = c * (2 * j - 1),
          v = s * (2 * j - 1),
          b = k + j * 4
        positions.setXYZ(k + 3 + j, x + u * 0.1 + s * 0.43, y, z + v * 0.1 - c * 0.43)
        positions.setXYZ(b + 5, x + u * 0.08 - s * 0.11, y, z + v * 0.08 + c * 0.11)
        positions.setXYZ(b + 6, x + u * 0.48 - s * 0.22, y + elbow, z + v * 0.48 + c * 0.22)
        positions.setXYZ(b + 7, x + u * 0.58 + s * 0.075, y + elbow, z + v * 0.58 - c * 0.075)
        positions.setXYZ(b + 8, x + u + s * 0.23, y + tip + (j - 0.5) * 0.28, z + v - c * 0.23)
      }
    }
    positions.needsUpdate = true
  }
}

export function sky(scene, renderer, city, clouds) {
  const l = city === 'lisbon'
  scene.userData.evening = { value: 0 }
  const haze = new T.Color(l ? 0xf6e5d2 : 0xbdc9d4)
  scene.fog = new T.FogExp2(haze, l ? 0.00325 : 0.0041)
  const sun = new T.DirectionalLight(l ? 0xffe7bd : 0xffd5a3, l ? 2.89 : 2.98)
  const dir = new T.Vector3(-0.82, l ? 0.69 : 0.47, 0.5).normalize()
  sun.position.copy(dir).multiplyScalar(230)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  const sc = sun.shadow.camera
  Object.assign(sc, { left: -195, right: 195, top: 165, bottom: -165, near: 1, far: 495 })
  sc.updateProjectionMatrix()
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.14
  sun.shadow.radius = 2
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  const ambient = new T.HemisphereLight(l ? 0xd6eaff : 0xb9d7ff, l ? 0xfdb789 : 0xe59966, 1.16)
  const fill = new T.DirectionalLight(0xcce5ff, 0.49)
  fill.position.set(3, 2, -4)
  scene.add(sun, ambient, fill)
  const mirror = new T.PerspectiveCamera(),
    direction = new T.Vector3(),
    projection = new T.Matrix4()
  const surface = new T.WebGLRenderTarget(512, 320, { depthBuffer: true })
  mirror.layers.set(1)
  for (const light of [sun, ambient, fill]) light.layers.enable(1)
  function reflectShips(camera) {
    camera.updateMatrixWorld()
    camera.getWorldDirection(direction)
    mirror.position.copy(camera.position)
    mirror.position.y = -1 - camera.position.y
    direction.y *= -1
    mirror.up.copy(camera.up)
    mirror.up.y *= -1
    mirror.lookAt(direction.add(mirror.position))
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    mirror.updateMatrixWorld()
    projection.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    renderer.setRenderTarget(surface)
    renderer.setClearColor(0x000000, 0)
    const enabled = renderer.shadowMap.enabled
    renderer.shadowMap.enabled = false
    renderer.render(scene, mirror)
    renderer.shadowMap.enabled = enabled
    renderer.setRenderTarget(null)
    renderer.setClearColor(0x142425, 1)
  }
  const tide = ripples(),
    moon = new T.Vector3(-0.92, 0.195, 0.402).normalize()
  const u = {
    mirrorTex: { value: surface.texture },
    skim: { value: new T.Vector4() },
    course: { value: new T.Vector2() },
    reflected: { value: 0 },
    projectionToSea: { value: projection },
    sunMatrix: { value: sun.shadow.matrix },
    sunShadow: { value: null },
    time: { value: 0 },
    sun: { value: dir.clone() },
    moon: { value: moon },
    clouds: { value: clouds },
    ripple: { value: tide },
    fogTint: { value: haze },
    fogDensity: { value: scene.fog.density },
    london: { value: +!l },
    dusk: { value: 0 },
    night: scene.userData.evening,
  }
  const frag = `
    varying vec3 p;
    uniform float time,london,dusk,night,fogDensity;
    uniform vec3 fogTint,sun,moon;
    uniform sampler2D clouds,ripple;
  `
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 24, 12),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: u,
      vertexShader: `
        varying vec3 p;
        void main(){
          p=position;
          gl_Position=(projectionMatrix*viewMatrix*vec4(position,0.)).xyww;
        }
      `,
      fragmentShader:
        frag +
        `
      void main(){
        vec3 d=normalize(p);
        float h=max(0.,d.y), a=max(0.,dot(d,sun));
        float elevation=smoothstep(-.025,.21,h);
        // Let the high cirrus shear across the sunlit cumulus.
        float az=atan(d.z,d.x)*.63661977;
        float drift=time*.00082;
        vec2 uv=vec2(az+.51+d.x*.13+drift,.304+h*1.69);
        uv.y+=.078*d.x-.065*d.z+.055*london;
        float wind=textureLod(ripple,vec2(az*.5-drift,.2+h*.16),1.).b-.5;
        uv+=vec2(.022,.126)*wind;
        vec3 paint=textureLod(clouds,uv,.5).rgb;
        float detail=textureLod(clouds,uv+vec2(.005,.016),2.).r;
        float cloud=smoothstep(.035,.58,paint.r);
        float edge=clamp((paint.r-detail)*1.2,0.,.43);
        float light=smoothstep(.34,1.,paint.r);
        vec3 blue=mix(vec3(.004,.159,.393),vec3(.033,.098,.174),london);
        vec3 air=mix(blue*1.67,blue*.69,smoothstep(.14,.86,h));
        air+=vec3(.038,.065,.055)*(1.-smoothstep(.14,.48,h));
        vec3 shade=mix(vec3(.216,.292,.396),vec3(.104,.153,.221),london);
        vec3 pearl=mix(vec3(1.046,.864,.674),vec3(.921,.849,.764),london);
        vec3 billow=mix(shade,pearl,light)+.53*(paint-vec3(paint.r));
        vec3 col=mix(air+paint*.12,billow+edge*vec3(.72,.53,.38),cloud);
        col=mix(col,blue*.57,smoothstep(.415,.81,h));
        // Long uneven fans of light below breaks in the cloud bank.
        float fan=(d.x*sun.z-d.z*sun.x)/max(.11,sun.y-d.y);
        float shafts=textureLod(ripple,vec2(fan*.25+drift,.73),1.6).b;
        float glare=pow(a,8.);
        col+=vec3(.74,.49,.27)*glare*(shafts-.44)*(1.-smoothstep(.1,max(.13,sun.y+.12),h));
        vec3 gold=mix(vec3(1.,.82,.53),vec3(1.,.49,.18),dusk);
        col*=mix(vec3(1.),vec3(.91,.49,.51),dusk);
        col+=gold*(.31*glare+.7*pow(a,86.)+2.8*pow(a,1180.))*(1.-cloud*.47);
        col+=gold*1.8*smoothstep(.99977,.99987,a);
        if(night>0.){
          float m=max(0.,dot(d,moon));
          float stars=textureLod(ripple,2.8*d.xz/(d.y+.93),0.).a;
          vec3 nightSky=mix(vec3(.017,.042,.115),vec3(.002,.006,.031),smoothstep(.13,.76,h));
          nightSky+=stars*vec3(.64,.8,1.)*smoothstep(.06,.31,h);
          vec3 silver=vec3(.39,.62,1.);
          float bank=cloud*(1.-smoothstep(.42,.71,h));
          vec3 mist=silver*(.041+.087*light+.12*edge);
          nightSky=mix(nightSky,mist,bank*.8);
          nightSky+=silver*(.084*pow(m,25.)+.21*pow(m,270.));
          // Waxing gibbous moon, about eleven days into the lunar cycle.
          if(m>.9992){
            vec2 disc=vec2(dot(d,normalize(vec3(-moon.z,0.,moon.x))),d.y-moon.y)*32.;
            float rock=textureLod(ripple,disc*.133,1.).b;
            float terminator=disc.x+.61*sqrt(max(0.,1.-disc.y*disc.y));
            vec3 lunar=vec3(.154,.21,.36)+vec3(1.,.96,.78)*(.38+rock*.75)*smoothstep(-.09,.04,terminator);
            nightSky=mix(nightSky,lunar,1.-smoothstep(.92,1.04,dot(disc,disc)));
          }
          col=mix(col,nightSky,night);
        }
        gl_FragColor=vec4(mix(fogTint,col,elevation),1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  // Draw the sky and sea behind the opaque city, skipping hidden pixels.
  sky.renderOrder = 990
  scene.add(sky)
  const water = new T.Mesh(
    new T.PlaneGeometry(1400, 1400),
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: `
        uniform mat4 projectionToSea,sunMatrix;
        varying vec4 projected;
        varying vec3 p,shadowCoord;
        void main(){
          vec4 world=modelMatrix*vec4(position,1.);
          p=world.xyz;
          projected=projectionToSea*world;
          shadowCoord=(sunMatrix*world).xyz;
          gl_Position=projectionMatrix*viewMatrix*world;
        }
      `,
      fragmentShader:
        frag +
        `
      uniform sampler2D mirrorTex;
      uniform vec4 skim;
      uniform vec2 course;
      uniform float reflected;
      varying vec4 projected;
      varying vec3 shadowCoord;
      #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF)
        uniform highp sampler2DShadow sunShadow;
      #endif
      void main(){
        vec3 delta=cameraPosition-p;
        float dist=length(delta);
        vec3 eye=delta/dist;
        vec2 uv=p.xz*vec2(.026,.054);
        vec3 swell=texture2D(ripple,uv+time*vec2(.008,-.019)).rgb-.5;
        vec3 chop=texture2D(ripple,mat2(1.53,-1.18,.98,1.96)*uv+time*vec2(-.023,.009)).rgb-.5;
        vec2 slope=swell.rg*vec2(.335,.51)+vec2(chop.r-chop.g,chop.g+chop.r)*.215;
        float crest=swell.b+chop.b*.48;
        vec3 norm=normalize(vec3(slope.x,1.,slope.y));
        vec3 ref=reflect(-eye,norm);
        float graze=clamp(1.-dot(eye,norm),0.,1.);
        float sheen=graze*graze*graze;
        // Use the baked shadow of the actual waterfront, including ships and piers.
        float lit=1.;
        #if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF)
          if(all(greaterThan(shadowCoord.xy,vec2(0.))) && all(lessThan(shadowCoord.xy,vec2(1.))))
            lit=texture(sunShadow,shadowCoord+vec3(0.,0.,-.00061));
        #endif
        vec3 deep=mix(vec3(.003,.134,.143),vec3(.021,.070,.075),london);
        vec3 base=deep*(.88+crest*.64);
        vec3 skyTint=textureLod(clouds,vec2(.58+ref.x*.46+ref.z*.28,.24+ref.y*1.46),4.6).rgb;
        vec3 overcast=mix(vec3(.10,.34,.51),vec3(.13,.22,.29),london);
        vec3 env=mix(overcast,fogTint,.68*(1.-smoothstep(.03,.49,ref.y)));
        env+=skyTint*vec3(.22,.177,.139);
        env*=mix(vec3(1.),vec3(1.,.68,.63),dusk);
        vec3 col=mix(base,env,.086+sheen*.77);
        col*=.52+lit*.48;
        col=mix(col,col*vec3(.079,.17,.31)+vec3(.001,.006,.019),night);
        vec3 key=normalize(mix(sun,moon,night));
        float a=max(0.,dot(ref,key));
        vec3 gold=mix(vec3(1.,.82,.49),vec3(1.,.46,.17),dusk);
        vec3 shine=mix(gold,vec3(.33,.54,.9),night);
        col+=shine*(.115*pow(a,12.)+.59*pow(a,135.)+3.2*pow(a,880.))*lit;
        if(reflected>0.){
          vec2 st=projected.xy/projected.w*.5+.5;
          st+=slope*vec2(.065,.154)*clamp(34./dist,.31,1.);
          vec4 ghost=texture2D(mirrorTex,clamp(st,.001,.999));
          vec2 mask=smoothstep(vec2(0.),vec2(.02),min(st,1.-st));
          col=mix(col,ghost.rgb*vec3(.69,.83,.86)+deep*.083*(1.-night),ghost.a*mask.x*mask.y*(.66+.3*sheen));
        }
        // The split wake traces the tips of the wings on low passes.
        if(skim.w>0.){
          vec2 q=p.xz-skim.xy;
          float aft=dot(q,-course);
          float side=abs(dot(q,vec2(-course.y,course.x)));
          float wake=abs(side-1.04-aft*.36+crest*.49);
          float spray=(1.-smoothstep(.0,.33,wake))*(1.-smoothstep(1.,9.,aft))*smoothstep(-.4,.7,aft);
          col+=vec3(.76,.90,1.)*spray*skim.w*smoothstep(-.25,.3,crest)*(1.-.68*night);
          col*=1.-.29*skim.w*(1.-smoothstep(.1,1.16,length(q)));
        }
        float depth=dist*fogDensity;
        col=mix(fogTint,col,exp(-depth*depth));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  water.renderOrder = 980
  water.onBeforeRender = () => {
    u.sunShadow.value = sun.shadow.map?.depthTexture
  }
  water.rotation.x = -Math.PI / 2
  water.position.y = -0.5
  scene.add(water)
  const r = random(141),
    flock = seabirds(scene),
    dust = new T.BufferGeometry()
  const points = new Float32Array(700 * 3)
  for (let i = 0; i < points.length; i += 3) {
    points[i] = r() * 340 - 170
    points[i + 1] = r() * 47
    points[i + 2] = r() * 245 - 140
  }
  dust.setAttribute('position', new T.BufferAttribute(points, 3))
  const flecks = new T.Points(
    dust,
    new T.PointsMaterial({
      size: l ? 0.053 : 0.085,
      color: 0xffefc2,
      transparent: true,
      opacity: 0.53,
      depthWrite: false,
    }),
  )
  scene.add(flecks)
  const noon = haze.clone(),
    eve = new T.Color(l ? 0xffa578 : 0xf5a47d),
    nightHaze = new T.Color(0x455b84)
  const moonlight = new T.Color(0x8cbafa),
    sunlight = sun.color.clone(),
    amber = new T.Color(l ? 0xffa05b : 0xff9252),
    blue = new T.Color(0x99bfff),
    daylight = ambient.color.clone()
  const update = (t, camera, stage) => {
    u.time.value = t
    sky.position.copy(camera.position)
    flecks.position.set(Math.sin(t * 0.3) * 7, Math.cos(t * 0.72) * 1.8, Math.cos(t * 0.24) * 6)
    const night = l ? 0 : T.MathUtils.smoothstep(stage, 0.25, 0.67)
    scene.userData.evening.value = night
    flecks.material.opacity = 0.53 - 0.29 * night
    haze
      .copy(noon)
      .lerp(eve, stage * 0.9)
      .lerp(nightHaze, night)
    scene.fog.color.copy(haze)
    ambient.color.copy(daylight).lerp(blue, night)
    sun.color.copy(sunlight).lerp(amber, stage).lerp(moonlight, night)
    // The apparent sun sinks as the light warms. Keep the shadow atlas static.
    u.sun.value.copy(dir)
    u.sun.value.y -= stage * (l ? 0.433 : 0.46)
    u.sun.value.normalize()
    fill.intensity = 0.49 - 0.19 * night
    u.dusk.value = stage
    ambient.intensity = 1.16 - 0.18 * stage - 0.43 * night
    sun.intensity = (l ? 2.89 : 2.98) - 0.37 * stage - 1.75 * night
    flock(t, night)
  }
  update.skim = (p, yaw, speed, reflect) => {
    u.skim.value.set(
      p.x,
      p.z,
      p.y,
      T.MathUtils.clamp((5.15 - p.y) * 0.39, 0, 1) * T.MathUtils.smoothstep(speed, 5, 18),
    )
    u.course.value.set(Math.sin(yaw), -Math.cos(yaw))
    u.reflected.value = +reflect
  }
  update.reflect = reflectShips
  update.dispose = () => {
    surface.dispose()
    tide.dispose()
  }
  return update
}
