const BlackthornMotion = (() => {
  const width = 750;
  const height = 327;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = {
    bridge: {
      pivot: [374, 185],
      patch: [[330, 169], [424, 169], [485, 272], [264, 272]],
      part: [[330, 170], [423, 170], [483, 271], [266, 271]],
    },
    gate: {
      pivot: [375, 124],
      patch: [[250, 0], [499, 0], [499, 237], [250, 237]],
      part: [[255, 34], [287, 1], [471, 1], [496, 37], [496, 232], [255, 232]],
      holes: [268, 302, 334, 367, 399, 432, 466].flatMap(x =>
        [45, 84, 123, 162].map(y => [x, y, 20, 22])),
    },
    swing: {
      pivot: [380, 69],
      patch: [[342, 73], [415, 73], [423, 270], [340, 270]],
      part: [[369, 77], [391, 77], [393, 190], [411, 204], [416, 229], [407, 248], [387, 260], [365, 255], [350, 239], [346, 222], [351, 204], [365, 190]],
    },
  };
  const plates = new Map();
  let running = null;
  let frame = 0;

  function plateFor(id) {
    if (!plates.has(id)) {
      const img = new Image();
      img.src = 'art/trap-' + id + '-clear.jpg';
      plates.set(id, img);
    }
    return plates.get(id);
  }

  function crop(ctx, points, holes = []) {
    ctx.beginPath();
    for (const [index, [x, y]] of points.entries()) {
      if (index) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
    for (const hole of holes) ctx.rect(...hole);
    ctx.clip('evenodd');
  }

  function pose(e, t) {
    const failed = e.status === 'failed';
    const waiting = e.status === 'decision';
    const travel = Math.min(t / .62, 1);
    const fall = travel * travel;
    switch (e.id) {
      case 'bridge':
        return waiting ? {y: Math.sin(t * 2.1) * .7} : failed ? {x: 9 * fall, y: 155 * fall, tilt: .24 * fall, fade: 1 - fall} : {y: 1.8 * Math.sin(t * 5) * Math.exp(-t * 3)};
      case 'gate':
        return waiting ? {y: 3 + Math.sin(t * 4.6) * 2.5} :
          e.option === 'catch' ? {y: -14 * travel} : {y: 43 * fall - (travel === 1 ? Math.sin((t - .62) * 23) * Math.exp(-(t - .62) * 12) * 3 : 0)};
      case 'swing':
        return {tilt: waiting ? Math.sin(t * 2.55) * .23 : failed ? Math.sin(t * 3 + .6) * .34 * Math.exp(-t * .5) : Math.sin(t * 3) * .2 * Math.exp(-t * 2.3)};
    }
  }

  function drawMoisture(ctx, id, t, failed) {
    ctx.lineWidth = .7;
    for (let i = 0; i < 16; i++) {
      const x = id === 'bridge' ? (i % 2 ? 80 + i * 10 : 492 + i * 11) : 260 + ((i * 79) % 300);
      const baseY = id === 'swing' ? 175 + ((i * 47) % 123) : 237 + ((i * 31) % 74);
      const shimmer = (1 + Math.sin(t * (2 + (i % 3)) + i * .85)) / 2;
      const drift = Math.sin(t * .9 + i) * 2.5;
      ctx.strokeStyle = 'rgba(246,213,162,' + (.06 + shimmer * .18) + ')';
      ctx.beginPath();
      if (id === 'swing') {
        const drop = baseY + ((t * 42 + i * 17) % 18);
        ctx.moveTo(x, drop);
        ctx.lineTo(x, drop + 3 + shimmer * 2);
      } else {
        ctx.moveTo(x + drift, baseY);
        ctx.lineTo(x + drift + 2 + shimmer * 6, baseY + .3);
      }
      ctx.stroke();
    }
    if (failed && t > .43 && t < 1.7) {
      const ripple = (t - .43) / 1.27;
      const x = id === 'gate' ? 375 : 383;
      ctx.strokeStyle = 'rgba(201,217,211,' + ((1 - ripple) * .37) + ')';
      ctx.beginPath();
      ctx.ellipse(x, 275, 4 + ripple * 123, 1 + ripple * 19, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function draw(now) {
    frame = 0;
    if (!running) return;
    const {canvas, photo, backdrop, encounter, started} = running;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height || !photo.complete || !photo.naturalWidth) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(rect.width * ratio);
    const h = Math.round(rect.height * ratio);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext('2d');
    const scale = Math.max(w / width, h / height);
    const still = reduced.matches;
    const elapsed = Math.max(0, (now - started) / 1000);
    const t = still ? (encounter.status === 'decision' ? 0 : 1.7) : elapsed;
    const failed = encounter.status === 'failed';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(scale, 0, 0, scale, (w - width * scale) / 2, (h - height * scale) / 2);
    const geometry = frames[encounter.id];
    const move = pose(encounter, t);
    const cleanPlate = backdrop.complete && backdrop.naturalWidth;
    ctx.drawImage(photo, 0, 0, width, height);
    if (cleanPlate && (!still || encounter.status !== 'decision')) {
      ctx.save();
      crop(ctx, geometry.patch);
      ctx.drawImage(backdrop, 0, 0, width, height);
      ctx.restore();
      ctx.save();
      ctx.translate((move.x ?? 0) + geometry.pivot[0], (move.y ?? 0) + geometry.pivot[1]);
      ctx.rotate(move.tilt ?? 0);
      ctx.translate(-geometry.pivot[0], -geometry.pivot[1]);
      crop(ctx, geometry.part, geometry.holes);
      ctx.globalAlpha = move.fade ?? 1;
      ctx.drawImage(photo, 0, 0, width, height);
      ctx.restore();
    }
    if (!still) drawMoisture(ctx, encounter.id, t, failed);
    if (failed) {
      const darkness = still ? .55 : Math.max(0, Math.min((t - .45) * .62, .68));
      ctx.fillStyle = 'rgba(4,11,12,' + darkness + ')';
      ctx.fillRect(0, 0, width, height);
    }
    if (!still && (encounter.status === 'decision' || t < 1.8)) frame = requestAnimationFrame(draw);
  }

  function stop() {
    running = null;
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function show(canvas, photo, encounter) {
    stop();
    const backdrop = plateFor(encounter.id);
    const current = {canvas, photo, backdrop, encounter, started: performance.now()};
    running = current;
    backdrop.addEventListener('load', () => {
      if (running === current && !frame) frame = requestAnimationFrame(draw);
    }, {once: true});
    frame = requestAnimationFrame(draw);
  }

  function refresh() {
    if (!running) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }

  reduced.addEventListener('change', refresh);
  window.addEventListener('resize', refresh);
  return {show, stop};
})();
