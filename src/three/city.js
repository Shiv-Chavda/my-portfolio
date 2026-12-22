import * as THREE from 'three';

// A neon comic-book city that drifts toward the camera.
// All movement happens in the vertex shader, so the CPU does almost nothing per frame.

const LENGTH = 220; // depth of the looping street

const buildingVertex = /* glsl */ `
  attribute vec3 aOffset;
  attribute vec3 aSize;
  attribute float aSeed;
  uniform float uTime;
  uniform float uLength;
  varying vec3 vLocal;
  varying vec3 vSize;
  varying vec3 vNormalW;
  varying float vSeed;
  varying float vDepth;

  void main() {
    vec3 p = position * aSize;
    p.y += aSize.y * 0.5;
    float z = mod(aOffset.z + uTime * 3.2, uLength) - uLength + 24.0;
    vec3 world = p + vec3(aOffset.x, aOffset.y, z);
    vLocal = p;
    vSize = aSize;
    vNormalW = normal;
    vSeed = aSeed;
    vec4 mv = viewMatrix * vec4(world, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const buildingFragment = /* glsl */ `
  uniform float uTime;
  uniform float uDot;
  uniform float uDay;
  varying vec3 vLocal;
  varying vec3 vSize;
  varying vec3 vNormalW;
  varying float vSeed;
  varying float vDepth;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec3 ink = vec3(0.051, 0.008, 0.129);
    vec3 violet = vec3(0.20, 0.07, 0.43);
    vec3 magenta = vec3(1.0, 0.18, 0.53);
    vec3 cyan = vec3(0.0, 0.90, 1.0);
    vec3 yellow = vec3(1.0, 0.88, 0.30);

    vec3 neon = vSeed < 0.5 ? magenta : cyan;
    bool roof = vNormalW.y > 0.5;
    bool side = abs(vNormalW.x) > 0.5;

    vec3 col = side ? violet * 0.55 : violet;
    col = mix(ink, col, clamp(vLocal.y / 22.0 + 0.25, 0.0, 1.0));

    // face coordinates in world units
    vec2 face = side ? vec2(vLocal.z + vSize.z * 0.5, vLocal.y) : vec2(vLocal.x + vSize.x * 0.5, vLocal.y);
    float width = side ? vSize.z : vSize.x;

    if (!roof) {
      vec2 cell = floor(face / vec2(0.8, 1.1));
      vec2 f = fract(face / vec2(0.8, 1.1));
      float win = step(0.22, f.x) * step(f.x, 0.74) * step(0.3, f.y) * step(f.y, 0.72);
      float r = hash(cell + vSeed * 91.0);
      // a few windows flicker on a stepped clock, like animation on twos
      float tick = floor(uTime * 2.0 + r * 20.0);
      float lit = step(0.72, r) * step(0.04, hash(cell + tick * step(0.985, r)));
      vec3 glass = r > 0.93 ? yellow : (r > 0.83 ? cyan : magenta);
      col = mix(col, glass, win * lit * 0.92);

      // halftone shading on the side faces
      if (side) {
        vec2 g = fract(gl_FragCoord.xy / uDot) - 0.5;
        float radius = 0.34 * (1.0 - clamp(vLocal.y / vSize.y, 0.0, 1.0));
        col = mix(col, magenta * 0.55, (1.0 - step(radius, length(g))) * (1.0 - win * lit));
      }

      // neon ink outline
      float edge = min(min(face.x, width - face.x), vSize.y - vLocal.y);
      col = mix(neon, col, step(0.09, edge));
    } else {
      col = neon * 0.35;
    }

    float fog = smoothstep(30.0, 170.0, vDepth);
    vec3 fogColor = vec3(0.29, 0.05, 0.36);
    col = mix(col, col * vec3(.65,.92,.96) + vec3(.12,.16,.19), uDay);
    col = mix(col, mix(fogColor,vec3(.9,.6,.45),uDay), fog);
    float alpha = 1.0 - smoothstep(130.0, 190.0, vDepth);
    gl_FragColor = vec4(col, alpha);
  }
`;

const streakVertex = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aSpeed;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uLength;
  varying vec3 vColor;
  varying float vAlong;
  varying float vDepth;

  void main() {
    vec3 p = position;
    float z = mod(aOffset.z + uTime * aSpeed, uLength) - uLength + 24.0;
    vec3 world = p + vec3(aOffset.x, aOffset.y, z);
    vColor = aColor;
    vAlong = position.z;
    vec4 mv = viewMatrix * vec4(world, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const streakFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlong;
  varying float vDepth;
  void main() {
    float a = clamp(0.5 + vAlong / 3.0, 0.0, 1.0) * (1.0 - smoothstep(90.0, 170.0, vDepth));
    gl_FragColor = vec4(vColor, a);
  }
`;

const gridVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const gridFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    float z = vWorld.z - uTime * 3.2;
    vec2 g = abs(fract(vec2(vWorld.x, z) / 4.0) - 0.5);
    float line = step(0.482, max(g.x, g.y));
    float lane = step(abs(vWorld.x), 0.09) * step(0.5, fract(z / 3.0));
    vec3 col = vec3(0.051, 0.008, 0.129);
    col = mix(col, vec3(0.55, 0.10, 0.55), line);
    col = mix(col, vec3(1.0, 0.88, 0.30), lane);
    float fog = smoothstep(20.0, 150.0, -vWorld.z);
    gl_FragColor = vec4(col, 1.0 - fog);
  }
`;

// Seeded random keeps the skyline identical on every visit.
function random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildings(count, narrow) {
  const rand = random(7);
  const base = new THREE.BoxGeometry(1, 1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.attributes.position = base.attributes.position;
  geo.attributes.normal = base.attributes.normal;

  const offset = new Float32Array(count * 3);
  const size = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const rows = Math.ceil(count / 6);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const lane = Math.floor(i / 2) % 3; // distance from the street
    const row = Math.floor(i / 6);
    const w = 2.6 + rand() * 2.6;
    const h = 3 + rand() * 7 + lane * (3 + rand() * 6);
    const d = 2.6 + rand() * 3;
    // phones get a tighter, taller street so it fills a narrow screen
    offset.set(
      [
        side * ((7 + lane * 7 + rand() * 2) * (narrow ? 0.62 : 1)),
        0,
        (row / rows) * LENGTH + rand() * 3,
      ],
      i * 3,
    );
    size.set([w * (narrow ? 0.75 : 1), h * (narrow ? 1.5 : 1), d], i * 3);
    seed[i] = rand();
  }
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offset, 3));
  geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 3));
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
  geo.instanceCount = count;
  return { geo, base };
}

function streaks(count) {
  const rand = random(23);
  const base = new THREE.BoxGeometry(0.07, 0.07, 3);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.attributes.position = base.attributes.position;
  const offset = new Float32Array(count * 3);
  const speed = new Float32Array(count);
  const color = new Float32Array(count * 3);
  const palette = [
    [1, 0.18, 0.53],
    [0, 0.9, 1],
    [1, 0.88, 0.3],
  ];
  for (let i = 0; i < count; i++) {
    const flying = i % 3 === 0;
    offset.set(
      [(rand() - 0.5) * (flying ? 20 : 8), flying ? 5 + rand() * 10 : 0.25, rand() * LENGTH],
      i * 3,
    );
    speed[i] = 14 + rand() * 26;
    color.set(palette[i % 3], i * 3);
  }
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offset, 3));
  geo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speed, 1));
  geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(color, 3));
  geo.instanceCount = count;
  return { geo, base };
}

export function createCity(canvas, { quality, onReady, onFail }) {
  const small = window.matchMedia('(max-width: 720px)').matches;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !small && quality !== 'Medium',
    powerPreference: 'high-performance',
  });

  // a shader the driver rejects should fall back to the drawn skyline
  let broken = false;
  renderer.debug.onShaderError = () => {
    broken = true;
  };

  // Start sharp, then step down if the device cannot keep up.
  const ratios = [
    Math.min(window.devicePixelRatio || 1, quality === 'High' ? 2 : small ? 1.4 : 1.6),
    1,
    0.7,
  ];
  let level = quality === 'Medium' ? 1 : 0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 240);

  const uniforms = {
    uTime: { value: 0 },
    uDay: { value: 0 },
    uLength: { value: LENGTH },
    uDot: { value: 6 },
  };

  const b = buildings(quality === 'Medium' ? 144 : small ? 180 : 270, small);
  const buildingMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: buildingVertex,
    fragmentShader: buildingFragment,
    transparent: true,
  });
  const s = streaks(small ? 36 : 72);
  const streakMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: streakVertex,
    fragmentShader: streakFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const gridGeo = new THREE.PlaneGeometry(120, LENGTH);
  gridGeo.rotateX(-Math.PI / 2);
  gridGeo.translate(0, 0, -LENGTH / 2 + 24);
  const gridMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: gridVertex,
    fragmentShader: gridFragment,
    transparent: true,
  });

  for (const [geo, mat] of [
    [gridGeo, gridMat],
    [b.geo, buildingMat],
    [s.geo, streakMat],
  ]) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
  }

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let scroll = 0;
  let speed = 1;
  let frame = 0;
  let last = 0;
  let visible = true;
  let ready = false;
  let slowFrames = 0;
  let samples = 0;
  let disposed = false;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(ratios[level]);
    renderer.setSize(w, h, false);
    uniforms.uDot.value = 6 * ratios[level];
    camera.aspect = w / h;
    // keep the street visible on tall phone screens
    camera.fov = w / h < 0.8 ? 78 : 62;
    camera.updateProjectionMatrix();
  };

  const render = (now) => {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const delta = last ? Math.min(now - last, 100) : 16;
    last = now;

    // judge speed after warm up, in batches of 90 frames
    if (ready) {
      samples++;
      // under 25 fps counts as slow, so 30 fps battery saver modes keep the city
      if (delta > 40) slowFrames++;
      if (samples >= 90) {
        if (slowFrames > 45) {
          if (level < ratios.length - 1) {
            level++;
            resize();
          } else {
            onFail();
            return;
          }
        }
        samples = 0;
        slowFrames = 0;
      }
    }

    uniforms.uDay.value = Number(canvas.dataset.day);
    const paused = canvas.dataset.paused === 'true';
    if (!paused) {
      speed += ((canvas.dataset.boost === 'true' ? 4 : 1) - speed) * (1 - Math.exp(-delta / 380));
      uniforms.uTime.value += (speed * delta) / 1000;
    }
    const ease = 1 - Math.pow(0.002, delta / 1000);
    pointer.sx += (pointer.x - pointer.sx) * ease;
    pointer.sy += (pointer.y - pointer.sy) * ease;

    camera.position.set(pointer.sx * 2.4, 5.5 - (speed - 1) * 0.82 - pointer.sy * 1.2 + scroll * 17, 20);
    camera.lookAt(pointer.sx * 0.6, (small ? 6 : 8) - scroll * 3, -30);
    camera.rotateZ(-pointer.sx * 0.035);

    renderer.render(scene, camera);
    if (broken) {
      onFail();
      return;
    }
    if (!ready) {
      ready = true;
      onReady();
    }
    if (!paused) frame = requestAnimationFrame(render);
  };

  const start = () => {
    if (!frame && !disposed && visible && !document.hidden) {
      last = 0;
      frame = requestAnimationFrame(render);
    }
  };

  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onScroll = () => {
    const rect = canvas.getBoundingClientRect();
    scroll = Math.max(
      0,
      Math.min(0.7, (window.innerHeight * 0.45 - rect.top - rect.height / 2) / window.innerHeight),
    );
  };
  const onLost = (e) => {
    e.preventDefault();
    onFail();
  };

  const config = new MutationObserver(start);
  config.observe(canvas, { attributes: true, attributeFilter: ['data-day', 'data-paused'] });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  });
  observer.observe(canvas);
  const sizer = new ResizeObserver(() => {
    resize();
    start();
  });
  sizer.observe(canvas);

  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', start);
  canvas.addEventListener('webglcontextlost', onLost);

  resize();
  onScroll();
  start();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    config.disconnect();
    sizer.disconnect();
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', start);
    canvas.removeEventListener('webglcontextlost', onLost);
    for (const item of [b.geo, b.base, s.geo, s.base, gridGeo, buildingMat, streakMat, gridMat])
      item.dispose();
    renderer.dispose();
  };
}
