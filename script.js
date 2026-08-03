const canvas = document.querySelector('#particle-canvas');
const ctx = canvas.getContext('2d');

const state = {
  width: 0,
  height: 0,
  pointerX: 0,
  pointerY: 0,
  targetX: 0,
  targetY: 0,
  dragBoost: 0,
  particles: [],
};

const PARTICLE_COUNT = 1100;
const FIELD_RADIUS = 280;

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = state.width * ratio;
  canvas.height = state.height * ratio;
  canvas.style.width = `${state.width}px`;
  canvas.style.height = `${state.height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createParticles() {
  state.particles = Array.from({ length: PARTICLE_COUNT }, (_, index) => {
    const angle = index * 0.33;
    const radius = Math.sqrt(index / PARTICLE_COUNT) * FIELD_RADIUS;
    return {
      baseX: Math.cos(angle) * radius,
      baseY: Math.sin(angle) * radius,
      baseZ: (Math.random() - 0.5) * FIELD_RADIUS,
      phase: Math.random() * Math.PI * 2,
      hue: 185 + Math.random() * 90,
    };
  });
}

function updatePointer(event) {
  const point = event.touches?.[0] ?? event;
  state.targetX = (point.clientX / state.width - 0.5) * 2;
  state.targetY = (point.clientY / state.height - 0.5) * 2;
  state.dragBoost = event.buttons || event.touches ? 1 : state.dragBoost;
}

function resetGesture() {
  state.targetX = 0;
  state.targetY = 0;
  state.dragBoost = 0;
}

function project(point, time) {
  const wave = Math.sin(point.phase + time * 0.0016 + state.pointerX * 2.5) * 42;
  const x = point.baseX + state.pointerX * 120 + wave * state.dragBoost;
  const y = point.baseY + state.pointerY * 90 + Math.cos(point.phase + time * 0.0012) * 28;
  const z = point.baseZ + Math.sin(time * 0.001 + point.phase) * 120;
  const depth = 580 / (580 + z);

  return {
    x: state.width / 2 + x * depth,
    y: state.height / 2 + y * depth,
    size: Math.max(0.6, depth * 2.5),
    alpha: Math.min(0.95, Math.max(0.12, depth * 0.65)),
    hue: point.hue,
  };
}

function draw(time = 0) {
  state.pointerX += (state.targetX - state.pointerX) * 0.07;
  state.pointerY += (state.targetY - state.pointerY) * 0.07;
  state.dragBoost *= 0.94;

  ctx.clearRect(0, 0, state.width, state.height);
  ctx.globalCompositeOperation = 'lighter';

  for (const particle of state.particles) {
    const dot = project(particle, time);
    ctx.beginPath();
    ctx.fillStyle = `hsla(${dot.hue}, 95%, 65%, ${dot.alpha})`;
    ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalCompositeOperation = 'source-over';
  requestAnimationFrame(draw);
}

window.addEventListener('resize', resize);
canvas.addEventListener('pointermove', updatePointer);
canvas.addEventListener('pointerdown', updatePointer);
canvas.addEventListener('touchmove', updatePointer, { passive: true });
canvas.addEventListener('dblclick', resetGesture);

resize();
createParticles();
draw();
