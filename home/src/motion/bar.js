// Agents bar: shows the scan, how many layers have been built and the controls (Tour, speed,
// rebuild). Interface only: the swarm decides what happens.
export function bar() {
  const el = document.querySelector('.bar');
  const q = (s) => el.querySelector(s);
  const done = q('.bar__done');
  const total = q('.bar__total');
  const prog = q('.bar__progress > i');
  const scan = q('.bar__scan .bar__rail > i');
  const agents = q('.bar__agents b');
  const endN = q('.bar__end-n');
  const endT = q('.bar__end-t');
  const btTour = q('.bar__tour');
  const btVel = q('.bar__vel');
  const btRedo = q('.bar__redo');
  let T = 1;

  return {
    total(n) { T = Math.max(1, n); total.textContent = n; },
    layers(n) { done.textContent = n; prog.style.transform = `scaleX(${Math.min(1, n / T)})`; },
    state(s) { el.dataset.state = s; },
    // whole page built: "Built by N agents in T s"
    end(n, s) {
      endN.textContent = n;
      endT.textContent = `${s.toLocaleString('pt-PT', { maximumFractionDigits: 1 })} s`;
      el.dataset.state = 'end';
    },
    scan(p) { scan.style.transform = `scaleX(${p})`; },
    agents(n, colors) {
      agents.textContent = n;
      el.querySelectorAll('.bar__avatars i').forEach((i, k) => i.style.setProperty('--c', colors[k * 3 % colors.length]));
    },
    tour(on) {
      btTour.setAttribute('aria-pressed', String(on));
      btTour.textContent = on ? 'A passear' : 'Tour';
    },
    vel(v) {
      btVel.textContent = `${v}×`;
      btVel.setAttribute('aria-label', `Velocidade dos agentes: ${v}×`);
    },
    aoTour(fn) { btTour.addEventListener('click', fn); },
    aoVel(fn) { btVel.addEventListener('click', fn); },
    aoRedo(fn) { btRedo.addEventListener('click', fn); },
  };
}
