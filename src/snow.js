// Falling snow drawn on a full-window canvas.
// No dependency, and it stays still when the user prefers reduced motion.

const canvas = document.getElementById('snow');

if (canvas) {
  const context = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const flakes = [];

  let width = 0;
  let height = 0;

  const flakeColor = () =>
    document.documentElement.classList.contains('dark')
      ? 'rgba(255, 255, 255, 0.9)'
      : 'rgba(71, 85, 105, 0.4)';

  const resetFlake = (flake, initial = false) => {
    flake.x = Math.random() * width;
    flake.y = initial ? Math.random() * height : -12 - Math.random() * 40;
    flake.radius = 1 + Math.random() * 2.2;
    flake.speed = 18 + Math.random() * 34;
    flake.sway = 8 + Math.random() * 22;
    flake.phase = Math.random() * Math.PI * 2;
    flake.spin = 0.3 + Math.random() * 1.1;
  };

  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const target = Math.round(
      Math.min(170, Math.max(40, (width * height) / 11_000)),
    );
    while (flakes.length < target) {
      const flake = {};
      resetFlake(flake, true);
      flakes.push(flake);
    }
    flakes.length = target;
    draw(0);
  };

  const draw = (delta) => {
    context.clearRect(0, 0, width, height);
    context.fillStyle = flakeColor();

    for (const flake of flakes) {
      flake.y += flake.speed * delta;
      flake.phase += flake.spin * delta;
      if (flake.y - flake.radius > height) resetFlake(flake);

      context.beginPath();
      context.arc(
        flake.x + Math.sin(flake.phase) * flake.sway,
        flake.y,
        flake.radius,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
  };

  let lastFrame = performance.now();

  const animate = (now) => {
    const delta = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    draw(delta);
    requestAnimationFrame(animate);
  };

  window.addEventListener('resize', resize);
  document.addEventListener('basecoat:themechange', () => draw(0));
  reducedMotion.addEventListener('change', resize);

  resize();

  if (!reducedMotion.matches) {
    requestAnimationFrame(animate);
  }
}
