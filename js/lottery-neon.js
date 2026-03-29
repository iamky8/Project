(function () {
  const host = document.querySelector(".lottery");
  const canvas = document.querySelector(".lottery-neon");

  if (!host || !canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let raf = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pointAt(t, time, waveShift) {
    const p = -Math.PI + t * Math.PI * 2;
    const drift = time * 0.00145 + waveShift;
    const x = width * 0.5 + Math.sin(p + drift) * width * 0.49;
    const y =
      height * 0.54 +
      Math.sin((p + drift) * 2) * height * 0.23 +
      Math.cos(drift * 1.8 + p) * height * 0.028;

    return { x, y };
  }

  function drawRibbon(time, offset, hueShift, alpha, widthScale) {
    const steps = 90;
    const points = [];

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      points.push(pointAt(t, time + offset * 180, offset * 0.45));
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length - 1; i += 1) {
      const midX = (points[i].x + points[i + 1].x) * 0.5;
      const midY = (points[i].y + points[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }

    const tail = points[points.length - 1];
    const prev = points[points.length - 2];
    ctx.quadraticCurveTo(prev.x, prev.y, tail.x, tail.y);

    const gradient = ctx.createLinearGradient(width * 0.06, height * 0.46, width * 0.94, height * 0.7);
    gradient.addColorStop(0, `hsla(${272 + hueShift}, 92%, 50%, ${alpha})`);
    gradient.addColorStop(0.36, `hsla(${9 + hueShift}, 98%, 62%, ${alpha})`);
    gradient.addColorStop(0.68, `hsla(${204 + hueShift}, 100%, 72%, ${alpha})`);
    gradient.addColorStop(1, `hsla(${272 + hueShift}, 92%, 52%, ${alpha})`);

    const pulse = 0.96 + Math.sin(time * 0.0032 + offset * 8) * 0.18;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 14 * widthScale * pulse;
    ctx.shadowBlur = 86 * pulse;
    ctx.shadowColor = `hsla(${272 + hueShift}, 100%, 70%, ${alpha})`;
    ctx.globalAlpha = alpha * 0.72;
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = 4.2 * widthScale * pulse;
    ctx.shadowBlur = 62 * pulse;
    ctx.shadowColor = "rgba(255,255,255,0.36)";
    ctx.globalAlpha = alpha * 0.36;
    ctx.stroke();
    ctx.restore();
  }

  function drawGlow(time) {
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.54,
      0,
      width * 0.5,
      height * 0.54,
      Math.max(width, height) * 0.6
    );
    bg.addColorStop(0, "rgba(112, 68, 184, 0.32)");
    bg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const hotspots = [
      { x: width * 0.14, y: height * 0.58, size: 168, color: "rgba(255, 112, 84, 0.34)" },
      { x: width * 0.52, y: height * 0.54, size: 182, color: "rgba(126, 214, 255, 0.3)" },
      { x: width * 0.88, y: height * 0.78, size: 176, color: "rgba(98, 56, 198, 0.36)" },
      { x: width * 0.72, y: height * 0.34, size: 148, color: "rgba(122, 84, 232, 0.22)" }
    ];

    hotspots.forEach((spot, index) => {
      const pulse = 0.98 + Math.sin(time * 0.0024 + index * 1.4) * 0.16;
      const glow = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, spot.size * pulse);
      glow.addColorStop(0, spot.color);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    });
  }

  function render(time) {
    ctx.clearRect(0, 0, width, height);
    drawGlow(time);

    drawRibbon(time, 0, 0, 0.46, 1.34);
    drawRibbon(time, 0.08, 0, 0.24, 1.06);
    drawRibbon(time, 0.16, 0, 0.14, 0.88);

    raf = window.requestAnimationFrame(render);
  }

  resize();
  raf = window.requestAnimationFrame(render);

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  window.addEventListener("resize", resize);

  window.addEventListener("pagehide", function () {
    observer.disconnect();
    window.removeEventListener("resize", resize);
    window.cancelAnimationFrame(raf);
  });
})();
