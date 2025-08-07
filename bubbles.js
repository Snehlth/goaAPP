// Animated bubbles/particles background for Axzora homepage
// Appends a canvas to the body and animates floating bubbles

(function() {
  const NUM_BUBBLES = 32;
  const COLORS = ['#e67e22', '#f9ca24', '#20B2AA', '#2980b9', '#fff'];
  const MIN_RADIUS = 14, MAX_RADIUS = 32;
  const MIN_SPEED = 0.6, MAX_SPEED = 2.0;

  let bubbles = [];
  let canvas, ctx, w, h, animationId;

  function randomBetween(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    w = window.innerWidth;
    h = Math.max(document.body.scrollHeight, window.innerHeight);
    canvas.width = w;
    canvas.height = h;
  }

  function createBubbles() {
    bubbles = [];
    for (let i = 0; i < NUM_BUBBLES; i++) {
      let r = randomBetween(MIN_RADIUS, MAX_RADIUS);
      // Ensure no bubble is created at the extreme left edge (avoid visual beam)
      let minX = r + 10;
      let maxX = w - r - 10;
      let minY = r + 10;
      let maxY = h - r - 10;
      bubbles.push({
        x: randomBetween(minX, maxX > minX ? maxX : minX),
        y: randomBetween(minY, maxY > minY ? maxY : minY),
        r,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        speed: randomBetween(MIN_SPEED, MAX_SPEED),
        dx: randomBetween(-0.5, 0.5),
        dy: randomBetween(-0.4, 0.7)
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let b of bubbles) {
      ctx.save();
      ctx.globalAlpha = 0.10;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 22;
      ctx.fill();
      ctx.restore();
    }
  }

  function animate() {
    for (let b of bubbles) {
      b.x += b.dx * b.speed;
      b.y += b.dy * b.speed;
      // Wrap around
      if (b.x < -b.r) b.x = w + b.r;
      if (b.x > w + b.r) b.x = -b.r;
      if (b.y < -b.r) b.y = h + b.r;
      if (b.y > h + b.r) b.y = -b.r;
    }
    draw();
    animationId = requestAnimationFrame(animate);
  }

  function start() {
    canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100%';
    canvas.style.zIndex = '-2';
    canvas.style.pointerEvents = 'none';
    canvas.style.background = 'transparent'; // Ensure fully transparent background

    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext('2d');
    resize();
    createBubbles();
    window.addEventListener('resize', () => {
      resize();
      createBubbles();
    });
    animate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
