function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function createConfettiParticles(colors, particleCount) {
  return Array.from({ length: particleCount }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * window.innerHeight * 0.5,
    size: 6 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    velocityY: 2 + Math.random() * 3,
    velocityX: -1.5 + Math.random() * 3,
    rotation: Math.random() * 360,
    rotationVelocity: -8 + Math.random() * 16,
    shape: Math.random() > 0.5 ? 'square' : 'circle',
  }));
}

export function launchConfetti(config) {
  if (!config.confetti.enabled || prefersReducedMotion()) {
    return;
  }

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) {
    return;
  }

  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '999999',
  });

  document.body.appendChild(canvas);

  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  context.scale(dpr, dpr);

  const particles = createConfettiParticles(config.confetti.colors, config.confetti.particleCount);
  const startedAt = performance.now();

  function drawFrame(now) {
    const elapsedMs = now - startedAt;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles.forEach((particle) => {
      particle.x += particle.velocityX;
      particle.y += particle.velocityY;
      particle.rotation += particle.rotationVelocity;

      context.save();
      context.translate(particle.x, particle.y);
      context.rotate((particle.rotation * Math.PI) / 180);
      context.fillStyle = particle.color;

      if (particle.shape === 'square') {
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.6);
      } else {
        context.beginPath();
        context.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
        context.fill();
      }

      context.restore();
    });

    if (elapsedMs < config.timings.confettiDurationMs) {
      requestAnimationFrame(drawFrame);
      return;
    }

    canvas.remove();
  }

  requestAnimationFrame(drawFrame);
}
