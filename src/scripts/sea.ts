import {
  BufferGeometry, Float32BufferAttribute, Mesh, OrthographicCamera, Scene,
  ShaderMaterial, WebGLRenderer,
} from "three";

// Top rings grade into a rounded lip and a thin vertical wall. The camera
// looks over the front of the mesh, leaving the links in their own DOM layer.
function jellyGeometry() {
  const positions: number[] = [];
  const coords: number[] = [];
  const indices: number[] = [];
  const segments = 176;
  let rings = 0;

  function addRing(radius: number, depth: number) {
    for (let i = 0; i < segments; i++) {
      const angle = 2 * Math.PI * i / segments;
      const x = 3.44 * Math.cos(angle);
      const z = Math.tanh(2.6 * Math.sin(angle)) * (0.655 + 0.094 * Math.cos(x * 3.03));
      positions.push(radius * x, .056 - .12 * depth, radius * z);
      coords.push(radius, depth);
      if (rings === 0) continue;
      const previous = (rings - 1) * segments;
      const a = previous + i, b = previous + (i + 1) % segments;
      indices.push(a, b, a + segments, b, b + segments, a + segments);
    }
    rings++;
  }

  for (let i = 0; i <= 28; i++) addRing(i / 28 * .965, 0);
  addRing(.985, .036);
  addRing(.996, .126);
  addRing(1, .275);
  addRing(1, .765);
  addRing(.996, .924);
  addRing(.989, 1);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(coords, 2));
  geometry.setIndex(indices);
  return geometry;
}

const vertex = `
  uniform float time;
  varying vec3 p;
  varying vec2 rim;
  void main() {
    p = position;
    rim = uv;
    p.y += 0.014 * sin(4.4 * p.x + 3. * p.z + time)
         + 0.009 * cos(9. * p.z + time * 1.3 - 2. * p.x);
    p.z *= 1. + 0.04 * cos(4. * p.x + time * 0.75);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`;

const fragment = `
  uniform float time;
  varying vec3 p;
  varying vec2 rim;

  void main() {
    float t = time * .52;
    float x = p.x;
    float z = p.z;
    float depth = rim.y;
    vec3 white = vec3(1.);
    vec3 turquoise = vec3(.48, .84, 1.);
    vec3 blue = vec3(.34, .69, .99);
    vec3 pearl = vec3(.94, .94, 1.);
    // Multiple refracted bands move at different speeds across the surface.
    float low = cos(3.2*x + 6.*z + sin(4.*z + t) + t);
    float high = sin(13.*z + 6.*x + low - 1.2*t);
    float gleam = .5 + .5 * cos(10.*x + 4.*z + high + t);
    vec3 surface = mix(turquoise, pearl, .36 + .18*low + .1*high);
    surface = mix(surface, white, .18 * pow(gleam, 5.) + .45 * smoothstep(.12, .6, abs(z)));
    float inner = abs(rim.x - .91 + .016 * high);
    surface = mix(surface, white, .64 * (1. - smoothstep(.0, .031, inner)) * gleam);
    // Bright rounded rim and bands of sky reflected in the front wall.
    vec3 wall = mix(blue, turquoise, .55 + .24*low);
    wall = mix(wall, pearl, .24*high + .32);
    wall = mix(wall, white, (.22 + .47*pow(gleam, 3.)) * smoothstep(.24, .9, depth));
    vec3 color = mix(surface, wall, smoothstep(.955, .995, rim.x));
    float lip = 1. - smoothstep(.0, .075, abs(rim.x - .998 + depth));
    color = mix(color, white, .92 * lip);
    color = mix(color, white, smoothstep(.72, .96, depth));
    gl_FragColor = vec4(color, .9);
  }
`;

export function createSea(surface: HTMLElement) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true, antialias: true, powerPreference: "low-power",
  });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.5, 3.5, .6, -.6, .1, 20);
  camera.position.set(0, 4, 10);
  camera.lookAt(0, 0, 0);

  const geometry = jellyGeometry();
  const material = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { time: { value: 0 } },
    transparent: true,
  });
  scene.add(new Mesh(geometry, material));
  surface.append(canvas);

  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(surface.clientWidth, surface.clientHeight, false);
  });
  resize.observe(surface);

  let frame = 0;
  let previous = 0;
  let disposed = false;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    // The idle swell only needs 30 frames per second.
    if (now - previous < 32) return;
    material.uniforms.time.value += Math.min(50, now - previous) / 1000;
    previous = now;
    renderer.render(scene, camera);
  }

  function setActive(active: boolean) {
    if (disposed) return;
    if (active && !frame) {
      frame = requestAnimationFrame(draw);
      surface.dataset.state = "running";
    } else if (!active && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      surface.dataset.state = "paused";
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    canvas.removeEventListener("webglcontextlost", dispose);
    resize.disconnect();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    if (!context?.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
    surface.dataset.state = "fallback";
  }

  canvas.addEventListener("webglcontextlost", dispose);
  return { setActive, dispose };
}
