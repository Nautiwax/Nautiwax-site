// Fireworks behind the home page headline. Runs only while the holiday notice
// is showing, so both disappear together. Skipped for visitors who prefer
// reduced motion, and paused while the headline is off screen.
document.addEventListener('DOMContentLoaded', function () {
  var hero = document.querySelector('.hero');
  if (!hero || !document.getElementById('holiday-notice')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'fireworks';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, hero.firstChild);

  var ctx = canvas.getContext('2d');
  var COLORS = ['#ffe08a', '#ffffff', '#ffb3e6', '#b9f3ff'];
  var width, height, sparks = [], nextBurst = 0, last = 0, running = false;

  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function burst() {
    // Keep bursts toward the sides and top so the headline stays readable
    var side = Math.random() < 0.5 ? 0.04 + Math.random() * 0.2 : 0.76 + Math.random() * 0.2;
    var x = width * side;
    var y = height * (0.12 + Math.random() * 0.4);
    var color = COLORS[Math.floor(Math.random() * COLORS.length)];
    var speed = width < 600 ? 85 : 170;
    for (var i = 0; i < 44; i++) {
      var angle = (i / 44) * Math.PI * 2;
      var v = speed * (0.45 + Math.random() * 0.6);
      sparks.push({ x: x, y: y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, age: 0, life: 1.4 + Math.random() * 0.8, color: color });
    }
  }

  function frame(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (now > nextBurst) {
      burst();
      nextBurst = now + 900 + Math.random() * 900;
    }
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    sparks = sparks.filter(function (s) { return s.age < s.life; });
    sparks.forEach(function (s) {
      s.age += dt;
      s.vx *= 1 - 0.9 * dt;
      s.vy = s.vy * (1 - 0.9 * dt) + 32 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.globalAlpha = Math.max(0, 1 - s.age / s.life) * 0.9;
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.12, s.y - s.vy * 0.12);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  function setRunning(on) {
    if (on === running) return;
    running = on;
    if (on) { last = performance.now(); requestAnimationFrame(frame); }
  }

  resize();
  window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      setRunning(entries[entries.length - 1].isIntersecting);
    }).observe(hero);
  } else {
    setRunning(true);
  }
});
