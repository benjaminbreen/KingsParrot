import * as T from 'three'

// Two streams of gilt dust follow the wing tips after a letter is complete.
// Positions are stamped in world space, so a sudden turn leaves a curved wake.
export function filament(scene, map) {
  const steps = 32
  const coords = new T.BufferAttribute(new Float32Array(steps * 6), 3).setUsage(T.DynamicDrawUsage)
  const colors = []
  for (let j = 0; j < steps; j++) {
    const w = 1 - j / steps
    for (let i = 0; i < 2; i++) colors.push(w * 1.7, w * w * 1.17, w * w * 0.37)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', coords)
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const dust = new T.Points(
    geo,
    new T.PointsMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      size: 0.143,
      vertexColors: true,
      map,
    }),
  )
  dust.frustumCulled = false
  scene.add(dust)
  const tip = new T.Vector3()
  const marks = new Float32Array(steps * 6)
  let prev = -1
  return (t, root, speed, visible) => {
    dust.visible = visible && speed > 3
    if (!dust.visible) {
      prev = -1
      return
    }
    if (t - prev >= 0.015) {
      marks.copyWithin(6, 0, marks.length - 6)
      for (let i = 0; i < 2; i++) {
        tip
          .set((i ? 1 : -1) * 1.25, 0.012, 0.32)
          .applyQuaternion(root.quaternion)
          .add(root.position)
        tip.toArray(marks, i * 3)
      }
      if (prev < 0) for (let i = 6; i < marks.length; i++) marks[i] = marks[i % 6]
      prev = t
    }
    for (let j = 0; j < steps * 2; j++) {
      const f = j / (2 * steps)
      coords.setXYZ(
        j,
        marks[3 * j] + 0.22 * f * Math.cos(j * 17 + t * 3),
        marks[3 * j + 1] + f * (0.35 * Math.sin(j * 7 + t * 4) - 0.09),
        marks[3 * j + 2],
      )
    }
    coords.needsUpdate = true
    dust.material.opacity = Math.min(1, (speed - 3) / 11)
  }
}
