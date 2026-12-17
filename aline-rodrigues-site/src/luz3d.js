// Pó de luz: partículas douradas (three.quarks) com brilho (postprocessing) sobre a fotografia.
// Carregado só depois da primeira pintura e nunca com "reduzir movimento".
import { WebGLRenderer, Scene, OrthographicCamera, CanvasTexture, MeshBasicMaterial, AdditiveBlending, Clock, HalfFloatType } from 'three';
import {
  BatchedRenderer, ParticleSystem, RenderMode, SphereEmitter, IntervalValue, ConstantValue, ConstantColor,
  ColorOverLife, SizeOverLife, Gradient, PiecewiseBezier, Bezier, Noise, ApplyForce, Vector3, Vector4
} from 'three.quarks';
import { EffectComposer, RenderPass, EffectPass, BloomEffect } from 'postprocessing';

function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,248,232,1)'); r.addColorStop(.25, 'rgba(255,214,150,.85)'); r.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export function mountLuz(host, { count = 26 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-canvas'; canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  let renderer;
  try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' }); }
  catch { canvas.remove(); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10); cam.position.z = 5;
  const batch = new BatchedRenderer(); scene.add(batch);
  const mat = new MeshBasicMaterial({ map: dotTexture(), blending: AdditiveBlending, transparent: true, depthWrite: false });

  const make = (rate, size, speed) => {
    const ps = new ParticleSystem({
      duration: 6, looping: true, worldSpace: true, maxParticle: 600,
      startLife: new IntervalValue(4, 9), startSpeed: new IntervalValue(speed * .3, speed),
      startSize: new IntervalValue(size * .35, size), startColor: new ConstantColor(new Vector4(1, .86, .62, 1)),
      emissionOverTime: new ConstantValue(rate), shape: new SphereEmitter({ radius: .55, thickness: 1 }),
      material: mat, renderMode: RenderMode.BillBoard
    });
    ps.addBehavior(new ColorOverLife(new Gradient(
      [[new Vector3(1, .82, .55), 0], [new Vector3(1, .93, .78), 1]],
      [[0, 0], [.9, .18], [.7, .7], [0, 1]])));
    ps.addBehavior(new SizeOverLife(new PiecewiseBezier([[new Bezier(.6, 1, 1, .7), 0]])));
    ps.addBehavior(new Noise(new ConstantValue(.35), new ConstantValue(.06)));
    ps.addBehavior(new ApplyForce(new Vector3(.15, 1, 0), new ConstantValue(.012)));
    scene.add(ps.emitter); batch.addSystem(ps);
    return ps;
  };
  const dust = make(count, .028, .05);      // pó fino
  const motes = make(count * .18, .07, .03);  // poucos pontos maiores, desfocados pelo brilho

  const composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType });
  composer.addPass(new RenderPass(scene, cam));
  const bloom = new BloomEffect({ intensity: 1.6, luminanceThreshold: .15, luminanceSmoothing: .4, mipmapBlur: true, radius: .7 });
  composer.addPass(new EffectPass(cam, bloom));

  let aspect = 1;
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight;
    aspect = w / Math.max(1, h);
    cam.left = -aspect; cam.right = aspect; cam.top = 1; cam.bottom = -1; cam.updateProjectionMatrix();
    renderer.setSize(w, h, false); composer.setSize(w, h);
  };
  const ro = new ResizeObserver(size); ro.observe(host); size();

  let lux = .5, running = false, raf = 0;
  const clock = new Clock();
  const place = () => {
    // a mesma geometria do brilho CSS: x de 20% a 75%, y de 62% a 40% (a partir de cima)
    const x = (.2 + lux * .55) * 2 - 1, y = 1 - (.62 - lux * .22) * 2;
    for (const ps of [dust, motes]) ps.emitter.position.set(x * aspect, y, 0);
    dust.emissionOverTime = new ConstantValue(4 + lux * count);
    motes.emissionOverTime = new ConstantValue(.6 + lux * count * .18);
    bloom.intensity = .6 + lux * 1.6;
  };
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05);
    batch.update(dt);
    composer.render(dt);
  };
  const play = on => {
    if (on === running) return; running = on;
    if (on) { clock.getDelta(); loop(); } else cancelAnimationFrame(raf);
  };
  const io = new IntersectionObserver(([e]) => play(e.isIntersecting && !document.hidden), { threshold: .05 });
  io.observe(host);
  document.addEventListener('visibilitychange', () => play(!document.hidden && host.getBoundingClientRect().bottom > 0));
  place();
  requestAnimationFrame(() => canvas.classList.add('on'));
  return { setLux(v) { lux = v; place(); } };
}
