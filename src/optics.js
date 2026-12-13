import * as T from 'three'

// The city is rendered just once. At half resolution the red, green and blue
// channels hold light for the glow, while alpha records nearby occlusion.
const vertexShader = `
  varying vec2 uv0;
  void main(){
    uv0 = position.xy*.5+.5;
    gl_Position=vec4(position.xy,0.,1.);
  }
`
const common = `
  varying vec2 uv0;
  uniform sampler2D image, depths, light, soft;
  uniform vec2 pixel, planes;
  uniform float dark, lisbon, lens;
  float depth(vec2 uv){
    return planes.x/(1.0-texture2D(depths,uv).x*planes.y);
  }
  float noise(vec2 p){
    return fract(52.982*fract(dot(p,vec2(.06711,.005837))));
  }
`
const gather =
  common +
  `
  void main(){
    vec3 col = texture2D(image,uv0).rgb;
    float peak = max(col.r,max(col.g,col.b));
    vec3 energy = min(col,vec3(4.))*smoothstep(mix(.57,.19,dark),mix(1.35,.84,dark),peak);
    float z=depth(uv0);
    float occlusion=0.;
    if(z<220.){
      float radius=clamp(z*.066,.19,3.8);
      vec2 span=pixel*clamp(lens*radius/z,4.,54.);
      float a=noise(gl_FragCoord.xy)*3.14159;
      vec2 axis=vec2(cos(a),sin(a));
      // Paired samples cancel the slope of a flat wall. A foreground edge
      // against distant scenery should not cast a dark line on the skyline.
      for (int i=0;i<6;i++){
        float u=(float(i)+1.)/6.;
        float r=.1+.9*u*u;
        vec2 offset=span*r*axis;
        vec2 dz=(z-vec2(depth(uv0+offset),depth(uv0-offset)))/radius;
        float curve = max(0.,dot(clamp(dz/(r+.035),-1.,1.),vec2(.5))-.085);
        occlusion+=curve*(1.-smoothstep(.5,1.7,max(abs(dz.x),abs(dz.y))));
        axis=mat2(.362,.932,-.932,.362)*axis;
      }
      occlusion*=.32*(1.-smoothstep(120.,220.,z));
    }
    gl_FragColor=vec4(energy,min(.42,occlusion));
  }
`
const blur =
  common +
  `
  void main(){
    vec2 d=pixel*4.;
    vec3 c=vec3(0.);
    for(int y=-1;y<=1;y++)
      for(int x=-1;x<=1;x++)
        c+=texture2D(light,uv0+vec2(float(x),float(y))*d).rgb;
    gl_FragColor=vec4(c/9.,1.);
  }
`
const print =
  common +
  `
  void main(){
    vec2 d=pixel*1.13;
    vec4 haze=.25*(texture2D(light,uv0+d)+texture2D(light,uv0-d)+
      texture2D(light,uv0+vec2(d.x,-d.y))+texture2D(light,uv0+vec2(-d.x,d.y)));
    vec2 b=pixel*7.;
    vec3 halo=.25*(texture2D(soft,uv0+b).rgb+texture2D(soft,uv0-b).rgb+
      texture2D(soft,uv0+vec2(b.x,-b.y)).rgb+texture2D(soft,uv0+vec2(-b.x,b.y)).rgb);
    vec3 c=max(vec3(0.),texture2D(image,uv0).rgb);
    float y=dot(c,vec3(.2126,.7152,.0722));
    c*=1.-haze.a*1.37;
    // Warm sunlight, indigo in the shade. Preserve local colour at night.
    c*=mix(mix(vec3(.85,.98,1.12),vec3(.91,1.,1.07),lisbon),vec3(1.06,1.015,.985),smoothstep(.02,.58,y));
    c+=mix(.255,.54,dark)*(halo*.77+haze.rgb*.23);
    c*=mix(1.08,1.18,dark);
    vec2 v=uv0*(1.-uv0.yx);
    float corner=1.-16.*v.x*v.y;
    c*=1.-corner*corner*.185;
    // A gentle shoulder keeps a luminous sky distinct from white sails.
    vec3 hi=max(vec3(0.),c-.68);
    c=min(c,vec3(.68))+.34*hi/(hi+.34);
    c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.065);
    c=pow(max(c,vec3(0.)),vec3(1.04-.065*dark));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)*.010;
  }
`

export function optics(renderer, city) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return null
  const gl = renderer.getContext()
  const samples = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)
  if (!samples?.length) return null
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: Math.min(4, samples[0]),
    depthTexture: new T.DepthTexture(1, 1),
  })
  const light = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const soft = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const uniforms = {
    image: { value: target.texture },
    depths: { value: target.depthTexture },
    light: { value: light.texture },
    soft: { value: soft.texture },
    pixel: { value: new T.Vector2() },
    planes: { value: new T.Vector2() },
    dark: { value: 0 },
    lisbon: { value: +(city === 'lisbon') },
    lens: { value: 1 },
  }
  const materials = [gather, blur, print].map(
    (fragmentShader) =>
      new T.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
      }),
  )
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const mesh = new T.Mesh(geometry, materials[0])
  mesh.frustumCulled = false
  const eye = new T.Camera()
  function draw(pass, buffer) {
    renderer.setRenderTarget(buffer)
    mesh.material = materials[pass]
    renderer.render(mesh, eye)
  }
  return {
    render(scene, camera) {
      const { width: w, height: h } = renderer.domElement
      if (w !== target.width || h !== target.height) {
        target.setSize(w, h)
        light.setSize(Math.ceil(w * 0.5), Math.ceil(h * 0.5))
        soft.setSize(Math.ceil(w * 0.125), Math.ceil(h * 0.125))
        uniforms.pixel.value.set(1 / w, 1 / h)
      }
      uniforms.dark.value = scene.userData.evening.value
      uniforms.planes.value.set(camera.near, 1 - camera.near / camera.far)
      uniforms.lens.value = camera.projectionMatrix.elements[5] * h * 0.5
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      draw(0, light)
      draw(1, soft)
      draw(2, null)
    },
    release() {
      for (const item of [target, light, soft]) item.dispose()
    },
    dispose() {
      this.release()
      for (const item of [geometry, ...materials]) item.dispose()
    },
  }
}
