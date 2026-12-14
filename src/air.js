import * as T from 'three'
import { random } from './cases.js'
import { waterline } from './waterline.js'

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
  const haze = new T.Color(l ? 0xffe5c9 : 0xb6bfd2)
  scene.fog = new T.FogExp2(haze, l ? 0.00316 : 0.00355)
  const sun = new T.DirectionalLight(l ? 0xffe6b3 : 0xffd69d)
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
  const ambient = new T.HemisphereLight(l ? 0xc2e6ff : 0xbcd5ff, l ? 0xffb688 : 0xe4a176, 1.13)
  const fill = new T.DirectionalLight(0xbbdeff, 0.41)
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
    moon = new T.Vector3(-1, l ? 0.16 : 0.163, l ? 0.062 : 0.105).normalize()
  let outline
  const u = {
    mirrorTex: { value: surface.texture },
    surf: { value: null },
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
        float h=max(0.,d.y);
        float elevation=smoothstep(-.018,.158,d.y);
        float az=atan(d.z,d.x)*.63661977;
        float drift=time*.00089;
        // The low bank moves as a body. A little wind deforms the higher
        // turrets, and thin fragments shear off on a second, faster current.
        vec2 uv=vec2(az+.51+d.x*.13+drift,.303+h*1.73);
        uv.y+=.068*d.x-.082*d.z+.045*london;
        vec3 wind=textureLod(ripple,vec2(az*.5-drift,.2+h*.19),1.).rgb-.5;
        uv+=vec2(.027,.134)*wind.b;
        vec3 paint=textureLod(clouds,uv,.4).rgb;
        float detail=textureLod(clouds,uv+vec2(.006,.018),2.).r;
        float cloud=smoothstep(.045,.52,paint.r)*(1.-smoothstep(.394,.65,h));
        float edge=clamp((paint.r-detail)*1.37,0.,.43);
        float light=smoothstep(.39,1.,paint.r);
        float cirrus=textureLod(ripple,vec2(az*.5+.2+drift*2.8,h*1.59+wind.g*.085),1.).b;
        cirrus=smoothstep(.53,.93,cirrus)*smoothstep(.12,.39,h)*(1.-smoothstep(.52,.88,h));

        float a=max(0.,dot(d,sun));
        float glare=pow(a,8.);
        vec3 blue=mix(vec3(.004,.146,.429),vec3(.024,.084,.167),london);
        vec3 air=blue*mix(1.62,.20,smoothstep(.08,.82,h));
        air+=vec3(.043,.087,.082)*(1.-smoothstep(.075,.375,h));
        vec3 shade=mix(vec3(.14,.219,.346),vec3(.063,.103,.185),london);
        vec3 pearl=mix(vec3(1.16,.91,.613),vec3(1.03,.896,.73),london);
        vec3 gold=mix(vec3(1.,.826,.57),vec3(1.,.365,.159),dusk);
        // At sunset, keep the shadowed flanks purple while catching the light
        // on the loose edges and higher peaks of the clouds.
        float afterglow=1.-smoothstep(.046,.39,h);
        air=mix(air,mix(vec3(.057,.064,.2),vec3(.57,.16,.154),afterglow),dusk);
        pearl=mix(pearl,vec3(.99,.313,.162),dusk);
        shade=mix(shade,vec3(.19,.068,.154),dusk);
        vec3 billow=mix(shade,pearl,light)+(.49-.27*dusk)*(paint-vec3(paint.r));
        billow+=gold*edge*(.85+dusk*.48+glare);
        vec3 col=mix(air+cirrus*pearl*.19,billow,cloud);
        float fan=(d.x*sun.z-d.z*sun.x)/max(.11,sun.y-d.y);
        float shafts=textureLod(ripple,vec2(fan*.31+drift,.73),1.6).b;
        shafts=(shafts-.51)*(1.-smoothstep(.095,max(.14,sun.y+.08),h));
        col+=gold*glare*(.38+.82*shafts);
        col+=gold*(.87*pow(a,88.)+3.3*pow(a,1060.))*(1.-cloud*.39);
        col=mix(fogTint,col,elevation);
        col+=vec3(1.,.83,.48)*2.5*smoothstep(.99951,.9996,a);

        if(night>0.){
          float m=max(0.,dot(d,moon));
          vec2 st=d.xz/(d.y+1.1);
          vec2 grain=textureLod(ripple,st*.98,1.3).gb;
          float ribbon=abs(dot(d,vec3(.29,.65,.70))+.045+grain.r*.10);
          float milky=(1.-smoothstep(.01,.25,ribbon))*grain.g;
          float stars=textureLod(ripple,2.76*st,0.).a;
          float sparks=textureLod(ripple,1.41*st.yx,0.).a;
          float twinkle=.82+.18*sin(time*2.9+grain.g*49.);
          vec3 horizon=mix(vec3(.084,.044,.207),vec3(.01,.071,.179),london);
          vec3 zenith=vec3(.002,.005,.033);
          vec3 sky=mix(horizon,zenith,smoothstep(.03,.31,h));
          vec3 silver=mix(vec3(.72,.69,1.),vec3(.37,.73,1.),london);
          sky+=vec3(.049,.073,.19)*milky*(grain.r+grain.g);
          sky+=(stars*silver*(1.1+milky*1.2)+sparks*vec3(.98,.84,.69)*twinkle)*smoothstep(.04,.18,h);
          // Breaks in the cloud let stars through. Light grazes the edge
          // closest to the moon, leaving the thicker lower layer in shadow.
          vec3 mist=silver*(.012+.072*light+.159*edge+.015*wind.b);
          float bank=cloud*(1.-smoothstep(.26,.48,h));
          sky=mix(sky,mist,bank*.86);
          sky+=silver*(.17*pow(m,26.)+.43*pow(m,295.))*(1.-bank*.21);
          sky=mix(fogTint,sky,elevation);
          // Waxing crescent over Lisbon and gibbous over London. Enlarge
          // the moon for the low chase camera and keep some earthshine.
          if(m>.998){
            vec3 right=normalize(vec3(-moon.z,0.,moon.x));
            vec2 disc=vec2(dot(d,right),dot(d,cross(right,moon)))*25.;
            float r2=dot(disc,disc);
            float rock=textureLod(ripple,disc*.14,1.).b;
            float relief=textureLod(ripple,disc*.39,0.).b;
            float tilt=mix(.44,.18,london);
            float x=dot(disc,vec2(cos(tilt),-sin(tilt)));
            float y=dot(disc,vec2(sin(tilt),cos(tilt)));
            float terminator=x+mix(-.73,.612,london)*sqrt(max(0.,1.-y*y));
            vec3 lunar=mix(vec3(.056,.10,.189),silver*.19,.79-london*.56)*(.62+.52*rock);
            float maria=smoothstep(.25,.56,rock+.27*relief);
            lunar+=vec3(1.,.98,.826)*(.13+.625*maria+.14*relief+.19*r2)*smoothstep(-.046,.032,terminator);
            sky=mix(sky,lunar,1.-smoothstep(.939,1.035,r2));
          }
          col=mix(col,sky,night);
        }
        // Narrow misty ridges behind the last streamed hills. Their scale
        // falls with altitude. Keep the horizon continuous below eye level.
        float f=az*3.14159265;
        float ridges=.018*sin(f*7.+.5)+.008*sin(f*21.)+.004*cos(f*52.)+.002*sin(f*111.);
        float horizon=.042-.0008*cameraPosition.y+ridges*(1.62-london*.66);
        float hill=(1.-smoothstep(horizon-.003,horizon+.004,d.y))*smoothstep(-.21,-.043,d.y);
        col=mix(col,fogTint*vec3(.68,.75,.86),.49*hill);
        gl_FragColor=vec4(col,1.);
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
      uniform sampler2D mirrorTex,surf;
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
        vec2 uv=p.xz*vec2(.024,.051);
        vec3 swell=texture2D(ripple,uv+time*vec2(.008,-.019)).rgb-.5;
        vec3 chop=texture2D(ripple,mat2(1.53,-1.18,.98,1.96)*uv+time*vec2(-.023,.009)).rgb-.5;
        vec3 wavelet=texture2D(ripple,uv*vec2(5.74,4.25)+time*vec2(.021,-.054)).rgb-.5;
        vec2 slope=swell.rg*vec2(.35,.52)+vec2(chop.r-chop.g,chop.g+chop.r)*.249;
        slope+=wavelet.rg*.143;
        float crest=swell.b+chop.b*.51+wavelet.b*.21;
        vec2 coast=vec2(.5,0.)+(p.xz+slope*.72)*vec2(2.5/1024.,2.5/512.);
        float shore=texture2D(surf,coast).r;
        shore*=1.-smoothstep(.486,.5,max(abs(coast.x-.5),abs(coast.y-.5)));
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
        // Dark currents cut through the shallow jade reaches. A noisy edge
        // catches light on the wave faces in front of the masonry and tall ships.
        vec3 deep=mix(vec3(.002,.072,.108),vec3(.011,.046,.063),london);
        vec3 shallow=mix(vec3(.004,.295,.303),vec3(.034,.136,.126),london);
        float current=texture2D(ripple,p.xz*vec2(.005,.009)+time*.0017).b;
        vec3 base=mix(deep,shallow,smoothstep(.21,.85,current+.22*crest));
        base*=.89+crest*.83;
        vec3 skyTint=textureLod(clouds,vec2(.58+ref.x*.46+ref.z*.28,.24+ref.y*1.46),4.6).rgb;
        vec3 overcast=mix(vec3(.048,.257,.403),vec3(.057,.151,.245),london);
        vec3 env=mix(overcast,fogTint,.74*(1.-smoothstep(.03,.45,ref.y)));
        env+=skyTint*vec3(.23,.215,.211);
        env*=mix(vec3(1.),vec3(1.,.71,.66),dusk);
        vec3 col=mix(base,env,.103+sheen*.72)*(.48+.52*lit);
        col=mix(col,col*vec3(.108,.222,.433)+vec3(.001,.004,.022),night);

        vec3 key=normalize(mix(sun,moon,night));
        float a=clamp(dot(ref,key),0.,1.);
        vec3 gold=mix(vec3(1.,.83,.52),vec3(1.,.409,.126),dusk);
        vec3 shine=mix(gold,vec3(.31,.711,1.),night);
        // The wind stretches the reflected disc into a broken path of glitter.
        float dx=dot(eye,vec3(key.z,0.,-key.x));
        float band=exp(-dx*dx*10.5)*smoothstep(.54,.94,a);
        float flashes=smoothstep(.072,.28,wavelet.r+swell.r*.78+chop.b*.63);
        vec3 sparkle=shine*band*(.07+.93*flashes*flashes);
        sparkle+=shine*(.093*pow(a,13.)+.39*pow(a,95.)+3.21*pow(a,1070.));
        float glitter=smoothstep(.29,.412,dot(slope,vec2(.93,-.59))+wavelet.r*.37);
        sparkle+=shine*glitter*.62*(1.-night*.68);
        float reflection=0.;
        if(reflected>0.){
          vec2 st=projected.xy/projected.w*.5+.5;
          st+=slope*vec2(.074,.181)*clamp(34./dist,.33,1.);
          vec4 ghost=texture2D(mirrorTex,clamp(st,.001,.999));
          vec2 mask=smoothstep(vec2(0.),vec2(.02),min(st,1.-st));
          reflection=ghost.a*mask.x*mask.y;
          vec3 tint=ghost.rgb*vec3(.67,.83,.904)+deep*.14*(1.-night);
          // Amber reflections from the cabin and quay lights.
          if(night>0.){
            vec3 neighbour=texture2D(mirrorTex,clamp(st+vec2(0.,slope.y*.33),.001,.999)).rgb;
            float glow=max(0.,neighbour.r*1.49-neighbour.b*1.82-.012);
            tint+=ghost.rgb*.62;
            col+=glow*vec3(1.,.44,.085)*night;
          }
          col=mix(col,tint,reflection*(.64+.33*sheen));
        }
        col+=sparkle*lit*(1.-.83*reflection);
        vec3 foam=mix(vec3(.69,.97,1.),vec3(.124,.354,.659),night)*(.44+lit*.56);
        float spray=smoothstep(.24,.80,shore+swell.b*.19+wavelet.g*.42);
        float eddy=smoothstep(.03,.58,.1+crest+wavelet.r*.38);
        col*=1.-.54*shore;
        col+=foam*spray*eddy*.87;
        // The split wake traces the tips of the wings on low passes.
        if(skim.w>0.){
          vec2 q=p.xz-skim.xy;
          float aft=dot(q,-course);
          float side=abs(dot(q,vec2(-course.y,course.x)));
          float wake=side-1.04-aft*.36+crest*.49;
          float trail=(1.-smoothstep(1.,11.,aft))*smoothstep(-.4,.7,aft);
          float froth=1.-smoothstep(.0,.39,abs(wake));
          froth+=.45*(1.-smoothstep(.0,.26,abs(wake+.72)));
          col+=foam*froth*skim.w*trail*(.34+.94*eddy);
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
    eve = new T.Color(l ? 0xffa06f : 0xf1a37c),
    nightHaze = new T.Color(l ? 0x785381 : 0x364f81)
  const moonlight = new T.Color(l ? 0xa0c0ff : 0x87c6ff),
    sunlight = sun.color.clone(),
    amber = new T.Color(l ? 0xff9851 : 0xff9f55),
    blue = new T.Color(l ? 0xaba4ff : 0x8aadff),
    indigo = new T.Color(l ? 0x883d79 : 0x574775),
    reflectedLight = ambient.groundColor.clone(),
    daylight = ambient.color.clone()
  const update = (t, camera, stage) => {
    u.time.value = t
    sky.position.copy(camera.position)
    water.position.set(camera.position.x, -0.5, camera.position.z)
    flecks.position.set(Math.sin(t * 0.3) * 7, Math.cos(t * 0.72) * 1.8, Math.cos(t * 0.24) * 6)
    const night = l
      ? T.MathUtils.smoothstep(stage, 0.67, 0.97)
      : T.MathUtils.smoothstep(stage, 0.25, 0.67)
    const dusk = T.MathUtils.smoothstep(stage, 0, l ? 0.65 : 0.34)
    scene.userData.evening.value = night
    flecks.material.opacity = 0.53 - 0.29 * night
    haze.copy(noon).lerp(eve, dusk).lerp(nightHaze, Math.sqrt(night))
    u.fogDensity.value = scene.fog.density
    scene.fog.color.copy(haze)
    ambient.color.copy(daylight).lerp(blue, night)
    ambient.groundColor.copy(reflectedLight).lerp(indigo, night)
    sun.color.copy(sunlight).lerp(amber, dusk).lerp(moonlight, night)
    // The apparent sun sinks as the light warms. Keep the shadow atlas static.
    u.sun.value.copy(dir)
    u.sun.value.y = dir.y * (1 - dusk) + dusk * 0.096
    u.sun.value.normalize()
    fill.intensity = 0.42 - 0.11 * night
    u.dusk.value = dusk
    ambient.intensity = 1.11 - 0.18 * dusk - 0.35 * night
    sun.intensity = (l ? 3.29 : 3.38) - 0.58 * dusk - 1.67 * night
    outline?.update()
    flock(t, night)
  }
  update.moor = (ships) => {
    outline = waterline(scene, ships)
    u.surf.value = outline.tex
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
    outline?.tex.dispose()
    surface.dispose()
    tide.dispose()
  }
  return update
}
