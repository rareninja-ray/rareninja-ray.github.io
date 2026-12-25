/* =============================
   RAREMASTER_RAY PIXEL SITE
   CUTE GHIBLI ART + AOT-INSPIRED ATMOSPHERE
   FINAL VERSION - 25 DEC 2026
   ============================= */

document.addEventListener('DOMContentLoaded', () => {
  initIntro();
  initBackground();
  initPets();
  initNav();
  initRevealOnScroll();
  initAvatar();
  initSocials();
  initLetters();
  initGame();
  initButtonClicks();
  initBirthdayCountdown();
  initMusic();
  initSliceSounds();
});

// 1. Attack on Titan Background Canvas
function initBackground() {
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let clouds = [];
  let birds = [];
  let petals = [];
  let fireflies = [];
  let titans = [];
  let scouts = [];
  let cadets = [];
  let slashes = [];
  let steams = [];   // steam puffs from nape strikes on passing scouts

  // ----- Night mode: the sky follows the visitor's local clock -----
  // Night runs 7:00 PM → 6:00 AM local time. The html.night class is also set
  // early in index.html so the page paints dark from the very first frame.
  // Optional preview override: ?night=1 forces night, ?day=1 forces day.
  const forcedTheme = () => {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('night') === '1') return true;
      if (q.get('day') === '1') return false;
    } catch (e) {}
    return null;
  };
  const isNightNow = () => {
    const forced = forcedTheme();
    if (forced !== null) return forced;
    const h = new Date().getHours();
    return h >= 19 || h < 6;
  };
  let night = isNightNow();

  function applyNightTheme() {
    night = isNightNow();
    document.documentElement.classList.toggle('night', night);
  }
  applyNightTheme();
  // Flips live if the visitor is still around when the clock crosses 7 PM / 6 AM.
  setInterval(applyNightTheme, 30000);

  let stars = [];
  function makeStars() {
    stars = [];
    const count = Math.min(230, Math.max(90, Math.round((width * height) / 8000)));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.62,
        r: Math.random() * 1.35 + 0.35,
        sp: 0.5 + Math.random() * 2.4,
        ph: Math.random() * Math.PI * 2,
        big: Math.random() > 0.9
      });
    }
  }
  let shootingStar = null;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    makeStars();
  }
  window.addEventListener('resize', resize);
  resize();

  class Cloud {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * (height * 0.35);
      this.speed = Math.random() * 0.25 + 0.08;
      this.scale = Math.random() * 0.5 + 0.4;
    }
    update() {
      this.x += this.speed;
      if (this.x > width + 140) this.x = -140;
    }
    draw() {
      const s = this.scale;
      ctx.save();
      // soft Ghibli puff
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 24*s, 0, Math.PI*2);
      ctx.arc(this.x + 34*s, this.y - 10*s, 30*s, 0, Math.PI*2);
      ctx.arc(this.x + 72*s, this.y - 2*s, 22*s, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,243,225,0.85)';
      ctx.beginPath();
      ctx.ellipse(this.x + 38*s, this.y + 10*s, 54*s, 16*s, 0, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

  class Bird {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * (height * 0.4);
      this.speed = Math.random() * 1.5 + 0.8;
      this.flap = 0;
    }
    update() {
      this.x += this.speed;
      this.flap += 0.2;
      if (this.x > width + 60) this.x = -60;
    }
    draw() {
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      const wing = Math.sin(this.flap) * 8;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.quadraticCurveTo(this.x - 25, this.y - wing, this.x - 50, this.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.quadraticCurveTo(this.x + 25, this.y - wing, this.x + 50, this.y);
      ctx.stroke();
    }
  }

  // Distant titans beyond the walls — three breeds of them:
  //   walker   · steady marcher, slow swinging arms
  //   abnormal · smaller, hunched, bounding forward with dangling arms
  //   brute    · hulking shoulders, thick limbs, heavy steam
  // All of them march on striding legs, grin with a row of teeth, steam from
  // the nape, pulse their glowing eyes, and reach up for any scout that flies
  // too close — a passing blade leaves a flash + a puff of steam behind.
  class Titan {
    constructor() {
      this.spawn(true);
    }
    spawn(initial) {
      const roll = Math.random();
      this.kind = roll > 0.84 ? 'brute' : (roll > 0.6 ? 'abnormal' : 'walker');
      if (this.kind === 'brute') {
        this.size = 92 + Math.random() * 30;
        this.speed = 0.1 + Math.random() * 0.1;
      } else if (this.kind === 'abnormal') {
        this.size = 50 + Math.random() * 20;
        this.speed = 0.5 + Math.random() * 0.4;
      } else {
        this.size = 62 + Math.random() * 32;
        this.speed = 0.16 + Math.random() * 0.16;
      }
      this.dir = Math.random() > 0.5 ? 1 : -1;
      this.y = height * 0.72;
      this.wobble = Math.random() * Math.PI * 2;
      this.stride = Math.random() * Math.PI * 2;
      this.eyePhase = Math.random() * Math.PI * 2;
      const margin = this.size * 1.9;
      this.x = initial
        ? 60 + Math.random() * Math.max(1, width - 120)
        : (this.dir === 1 ? -margin : width + margin);
      this.aggro = 0;         // frames left of "reaching for a scout"
      this.aggroSide = this.dir;
      this.strikeCd = 120 + Math.random() * 300; // frames until the next nape strike
    }
    update() {
      const calm = this.aggro > 0 ? 0.35 : 1;
      const bound = this.kind === 'abnormal' ? 0.55 + 0.75 * Math.abs(Math.sin(this.stride * 0.5)) : 1;
      this.x += this.speed * this.dir * calm * bound;
      this.y = height * 0.72;
      const margin = this.size * 1.9;
      if (this.x < -margin) { this.spawn(false); this.x = -margin; this.dir = 1; }
      if (this.x > width + margin) { this.spawn(false); this.x = width + margin; this.dir = -1; }
      this.wobble += this.kind === 'abnormal' ? 0.04 : 0.02;
      this.stride += (0.016 + this.speed * 0.1) * (this.kind === 'abnormal' ? 2.1 : 1);
      this.eyePhase += 0.07;
      if (this.aggro > 0) this.aggro--;
      if (this.strikeCd > 0) this.strikeCd--;
    }
    draw() {
      const s = this.size;
      const bob = Math.sin(this.wobble) * (this.kind === 'abnormal' ? 5 : 3);
      const step = Math.sin(this.stride);
      const alarmed = this.aggro > 0;
      const col = this.kind === 'brute' ? '#402d3c' : (this.kind === 'abnormal' ? '#443142' : '#4a3b46');
      ctx.save();
      ctx.translate(this.x, this.y + bob);

      // ----- striding legs (lower part vanishes into the grass field) -----
      ctx.strokeStyle = col;
      ctx.lineCap = 'round';
      ctx.lineWidth = s * (this.kind === 'brute' ? 0.14 : 0.115);
      for (const side of [-1, 1]) {
        const lift = Math.max(0, step * side);
        const swingX = step * side * s * 0.13 + (this.kind === 'abnormal' ? s * 0.09 : 0);
        ctx.beginPath();
        ctx.moveTo(side * s * 0.11, -s * 0.2);
        ctx.lineTo(side * s * 0.11 + swingX, 4 - lift * s * 0.07);
        ctx.stroke();
      }

      ctx.globalAlpha = 0.5;
      ctx.fillStyle = col;

      // ----- torso -----
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.42, s * (this.kind === 'brute' ? 0.29 : 0.24), s * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      if (this.kind === 'brute') {
        // heavy shoulder bulge
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.66, s * 0.34, s * 0.13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // muscle shading across the chest / abs (drawn slightly darker)
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#1a1018';
      ctx.lineWidth = Math.max(1, s * 0.016);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.62);
      ctx.lineTo(0, -s * 0.24);
      for (let i = 0; i < 3; i++) {
        const ay = -s * (0.54 - i * 0.1);
        ctx.moveTo(-s * 0.11, ay);
        ctx.lineTo(s * 0.11, ay);
      }
      ctx.stroke();
      ctx.restore();

      // ----- arms: swing with the stride, dangle when abnormal, reach up at scouts -----
      ctx.fillStyle = col;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * s * (this.kind === 'brute' ? 0.32 : 0.27), -s * 0.6);
        let ang = -side * (0.2 + step * side * 0.16);
        if (this.kind === 'abnormal') ang = -this.dir * (0.85 + Math.sin(this.wobble * 1.4) * 0.25);
        if (alarmed && side === this.aggroSide) ang = -side * Math.PI * (0.72 + Math.sin(this.wobble * 3) * 0.06);
        ctx.rotate(ang);
        ctx.strokeStyle = col;
        ctx.lineWidth = s * (this.kind === 'brute' ? 0.125 : 0.095);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, s * 0.34);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, s * 0.38, s * 0.055, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // ----- head -----
      const headY = -s * 0.9;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, headY, s * 0.155, 0, Math.PI * 2);
      ctx.fill();
      // dark hair tufts
      ctx.fillStyle = 'rgba(18, 12, 18, 0.85)';
      ctx.beginPath();
      ctx.arc(0, headY - s * 0.02, s * 0.158, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      // ear-to-ear grin + teeth
      ctx.strokeStyle = 'rgba(16, 8, 12, 0.8)';
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.2, s * 0.022);
      ctx.beginPath();
      ctx.arc(0, headY + s * 0.035, s * 0.1, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, s * 0.014);
      for (let i = -1; i <= 1; i++) {
        const tx = i * s * 0.048;
        ctx.beginPath();
        ctx.moveTo(tx, headY + s * 0.1);
        ctx.lineTo(tx, headY + s * 0.128);
        ctx.stroke();
      }

      // ----- glowing eyes (pulse; widen at night and blaze when a scout is near) -----
      const pulse = 0.72 + 0.28 * Math.sin(this.eyePhase);
      const boost = alarmed ? 1.45 : (night ? 1.28 : 1);
      const eyeGlow = ctx.createRadialGradient(0, headY - s * 0.02, 0, 0, headY - s * 0.02, s * 0.2 * boost);
      eyeGlow.addColorStop(0, 'rgba(255, 233, 168, ' + (0.38 * pulse).toFixed(3) + ')');
      eyeGlow.addColorStop(1, 'rgba(255, 233, 168, 0)');
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(0, headY - s * 0.02, s * 0.2 * boost, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.globalAlpha = 0.65 + 0.35 * pulse;
      ctx.beginPath();
      ctx.arc(-s * 0.058, headY - s * 0.02, s * 0.024 * boost, 0, Math.PI * 2);
      ctx.arc(s * 0.058, headY - s * 0.02, s * 0.024 * boost, 0, Math.PI * 2);
      ctx.fill();
      if (alarmed) {
        // little "!" alert tick over the head
        ctx.strokeStyle = 'rgba(255, 233, 168, 0.6)';
        ctx.lineWidth = Math.max(1.4, s * 0.022);
        ctx.beginPath();
        ctx.moveTo(0, headY - s * 0.3);
        ctx.lineTo(0, headY - s * 0.21);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, headY - s * 0.165, Math.max(1, s * 0.015), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 233, 168, 0.7)';
        ctx.fill();
      }

      // ----- nape steam wisps -----
      ctx.globalAlpha = 1;
      ctx.strokeStyle = night ? 'rgba(214, 226, 255, 0.42)' : 'rgba(255, 236, 214, 0.35)';
      ctx.lineWidth = 2;
      const wisps = (this.kind === 'brute' || alarmed) ? 5 : 3;
      for (let i = 0; i < wisps; i++) {
        const t = this.wobble + i * 1.7;
        ctx.beginPath();
        ctx.arc(Math.sin(t) * s * 0.36, -s * 1.03 - i * 9, 6 + i * 4, Math.PI, Math.PI * 1.8);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  class Petal {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vy = Math.random() * 1.5 + 0.5;
      this.vx = (Math.random() - 0.5) * 0.7;
      this.size = Math.random() * 4 + 2;
      this.color = Math.random() > 0.5 ? '#ff9ff3' : '#ffd966';
      this.wobble = Math.random() * Math.PI * 2;
    }
    update() {
      this.y += this.vy;
      this.x += this.vx + Math.sin(Date.now() * 0.002 + this.wobble) * 0.6;
      if (this.y > height) { this.y = -10; this.x = Math.random() * width; }
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
    }
    draw() {
      // mellow moonlit petals after dark
      ctx.fillStyle = night
        ? (this.color === '#ff9ff3' ? '#a48be0' : '#c9c5f2')
        : this.color;
      ctx.fillRect(this.x, this.y, this.size, this.size);
    }
  }

  class Firefly {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;
      this.alpha = Math.random();
      this.dir = 1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy * this.dir;
      this.alpha += 0.015 * this.dir;
      if (this.alpha >= 1) this.dir = -1;
      if (this.alpha <= 0.2) this.dir = 1;
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 100 || this.y > height - 100) this.vy *= -1;
    }
    draw() {
      const a = Math.min(1, night ? this.alpha * 1.25 : this.alpha * 0.9);
      if (night) {
        // soft golden halo — fireflies own the night
        const g = ctx.createRadialGradient(this.x + 1, this.y + 1, 0, this.x + 1, this.y + 1, 8);
        g.addColorStop(0, 'rgba(255, 246, 150, ' + (0.55 * a).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(255, 246, 150, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(this.x - 7, this.y - 7, 16, 16);
      }
      ctx.fillStyle = `rgba(255, 255, 160, ${a})`;
      ctx.fillRect(this.x, this.y, 2, 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.5})`;
      ctx.fillRect(this.x + 1, this.y + 1, 1, 1);
    }
  }

  // ----- ODM-gear scout soaring across the sky (original inspired character) -----
  class Scout {
    constructor(dir) {
      this.dir = dir;
      this.reset(true);
    }
    reset(initial) {
      this.size = 0.72 + Math.random() * 0.42;
      this.speed = (2.2 + Math.random() * 1.9) * this.size;
      this.baseY = height * (0.09 + Math.random() * 0.28);
      this.amp = 20 + Math.random() * 26;
      this.phase = Math.random() * Math.PI * 2;
      this.x = this.dir === 1
        ? -160 - Math.random() * (initial ? width * 0.9 : 420)
        : width + 160 + Math.random() * (initial ? width * 0.9 : 420);
      this.capeColor = Math.random() > 0.5 ? '#3e5f2a' : '#4d7a35';
      this.capePhase = Math.random() * 6;
      this.hair = ['#4e342e', '#2f2a28', '#6b4a3a', '#b07a45'][Math.floor(Math.random() * 4)];
      this.sliceDone = false;
    }
    update() {
      this.x += this.dir * this.speed;
      this.phase += 0.05;
      // wrap around after leaving the screen
      if (this.dir === 1 && this.x > width + 240) { this.reset(false); }
      if (this.dir === -1 && this.x < -240) { this.reset(false); }
    }
    draw() {
      const s = this.size;
      const x = this.x;
      const y = this.baseY + Math.sin(this.phase) * this.amp;
      const dir = this.dir;
      const t = Date.now() * 0.008;

      // Blade slash + quiet slice sound when gliding across the middle of the sky
      if (!this.sliceDone && x > width * 0.3 && x < width * 0.7) {
        this.sliceDone = true;
        slashes.push({ x: x + dir * 44 * s, y: y - 6 * s, life: 16, max: 16, angle: dir === 1 ? -0.35 : Math.PI + 0.35, len: 46 * s });
        if (window.playSlice && !window.sfxMuted) window.playSlice(0.16, 0.9 + Math.random() * 0.5);
      }
      if (x < -100 || x > width + 100) this.sliceDone = false;

      ctx.save();

      // Wind / speed lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const ly = y - 18 * s + i * 17 * s;
        ctx.beginPath();
        ctx.moveTo(x - dir * (58 + i * 20) * s, ly);
        ctx.lineTo(x - dir * (128 + i * 30) * s, ly);
        ctx.stroke();
      }

      // ODM cable anchor
      const anchorX = x - dir * 120 * s;
      const anchorY = Math.max(24, y - 150 * s);
      ctx.strokeStyle = 'rgba(35, 45, 55, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(x - dir * 6 * s, y - 8 * s);
      ctx.stroke();

      // Gas puff from ODM gear
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let i = 0; i < 3; i++) {
        const gx = x - dir * (20 + i * 12) * s + Math.sin(t * 2 + i) * 3 * s;
        const gy = y + 10 * s + Math.cos(t * 2 + i) * 4 * s;
        ctx.beginPath();
        ctx.arc(gx, gy, (5 - i) * s * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fluttering green cloak behind
      ctx.fillStyle = this.capeColor;
      ctx.beginPath();
      ctx.moveTo(x - dir * 2 * s, y - 8 * s);
      ctx.quadraticCurveTo(x - dir * 34 * s, y - 18 * s + Math.sin(t * 1.7 + this.capePhase) * 8 * s, x - dir * 54 * s, y + 4 * s + Math.sin(t * 1.7 + this.capePhase) * 11 * s);
      ctx.quadraticCurveTo(x - dir * 30 * s, y + 2 * s, x - dir * 4 * s, y + 8 * s);
      ctx.closePath();
      ctx.fill();

      // Trailing legs
      ctx.strokeStyle = '#e8dcc8';
      ctx.lineWidth = 4.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - dir * 2 * s, y + 6 * s); ctx.lineTo(x - dir * 17 * s, y + 15 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - dir * 2 * s, y + 6 * s); ctx.lineTo(x - dir * 10 * s, y + 24 * s); ctx.stroke();

      // Torso
      ctx.fillStyle = '#2b3d4f';
      ctx.beginPath();
      ctx.ellipse(x, y, 8 * s, 11 * s, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
      // Jacket highlight
      ctx.fillStyle = '#8d6242';
      ctx.beginPath();
      ctx.ellipse(x, y, 5 * s, 8 * s, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = '#f2cfa8';
      ctx.beginPath();
      ctx.arc(x + dir * 9 * s, y - 8 * s, 7 * s, 0, Math.PI * 2);
      ctx.fill();
      // Hair
      ctx.fillStyle = this.hair;
      ctx.beginPath();
      ctx.arc(x + dir * 8 * s, y - 10.5 * s, 7.6 * s, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + dir * 2.5 * s, y - 8 * s, 3 * s, 5.4 * s, dir * 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Eye
      ctx.fillStyle = '#1f2d3a';
      ctx.beginPath();
      ctx.arc(x + dir * 12.5 * s, y - 8.5 * s, 1.2 * s, 0, Math.PI * 2);
      ctx.fill();
      // Arm
      ctx.strokeStyle = '#2b3d4f';
      ctx.lineWidth = 4 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + dir * 4 * s, y - 2 * s);
      ctx.lineTo(x + dir * 17 * s, y + 2 * s);
      ctx.stroke();
      // Twin blades
      ctx.strokeStyle = '#f2fbff';
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath(); ctx.moveTo(x + dir * 15 * s, y); ctx.lineTo(x + dir * 46 * s, y - 11 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + dir * 15 * s, y + 5 * s); ctx.lineTo(x + dir * 42 * s, y + 13 * s); ctx.stroke();
      ctx.strokeStyle = 'rgba(160, 210, 255, 0.55)';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath(); ctx.moveTo(x + dir * 16 * s, y + 1 * s); ctx.lineTo(x + dir * 44 * s, y - 9 * s); ctx.stroke();
      ctx.restore();
    }
  }

  // ----- Ground squad cadets strolling through the grass (original inspired characters) -----
  class Cadet {
    constructor(idx) {
      this.idx = idx;
      this.size = 0.74 + (idx % 3) * 0.14;
      this.x = Math.random() * (width || 1200);
      this.y = 0;
      this.reposition();
      this.speed = 0.3 + (idx % 4) * 0.06;
      this.phase = Math.random() * Math.PI * 2;
      this.cape = ['#3e5f2a', '#5b4636', '#4d7a35', '#6b4a3a', '#3e5f2a'][idx % 5];
      this.hair = ['#4e342e', '#2f2a28', '#b07a45', '#6b4a3a', '#3a2a26'][idx % 5];
      this.lantern = idx === 1 || idx === 3;
    }
    reposition() {
      this.y = height * 0.72 + 54 + (this.idx % 4) * 26;
    }
    update() {
      this.x += this.speed;
      this.phase += this.speed * 0.13;
      if (this.x > width + 80) this.x = -80;
    }
    draw() {
      const s = this.size, x = this.x, y = this.y;
      const swing = Math.sin(this.phase);
      const bob = Math.abs(Math.sin(this.phase)) * 2 * s;
      const ct = Date.now() * 0.006 + this.idx;
      ctx.save();
      // ground shadow
      ctx.fillStyle = 'rgba(15, 35, 20, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 17 * s, 4.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // fluttering cape
      ctx.fillStyle = this.cape;
      ctx.beginPath();
      ctx.moveTo(x + 2 * s, y - 30 * s - bob);
      ctx.quadraticCurveTo(x - 18 * s, y - 28 * s + Math.sin(ct) * 4 * s, x - 27 * s, y - 11 * s + Math.sin(ct * 1.3) * 5 * s);
      ctx.quadraticCurveTo(x - 12 * s, y - 14 * s, x - 2 * s, y - 15 * s);
      ctx.closePath();
      ctx.fill();
      // running legs
      ctx.strokeStyle = '#2f2a28';
      ctx.lineWidth = 4 * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - 14 * s); ctx.lineTo(x + swing * 8 * s, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 14 * s); ctx.lineTo(x - swing * 8 * s, y); ctx.stroke();
      // torso
      ctx.fillStyle = '#3d4b3f';
      ctx.beginPath();
      ctx.ellipse(x, y - 24 * s - bob, 7.5 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // jacket lapel
      ctx.strokeStyle = '#8d6242';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(x - 4 * s, y - 30 * s - bob);
      ctx.lineTo(x + 4 * s, y - 19 * s - bob);
      ctx.stroke();
      // arm
      ctx.strokeStyle = '#3d4b3f';
      ctx.lineWidth = 3.6 * s;
      ctx.beginPath();
      ctx.moveTo(x + 2 * s, y - 27 * s - bob);
      ctx.lineTo(x + 10 * s, y - 20 * s - bob + swing * 3 * s);
      ctx.stroke();
      // head
      ctx.fillStyle = '#f2cfa8';
      ctx.beginPath();
      ctx.arc(x, y - 37 * s - bob, 6.6 * s, 0, Math.PI * 2);
      ctx.fill();
      // hair
      ctx.fillStyle = this.hair;
      ctx.beginPath();
      ctx.arc(x, y - 39 * s - bob, 6.9 * s, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x - 5.4 * s, y - 35 * s - bob, 2.6 * s, 4.8 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // eye
      ctx.fillStyle = '#1f2d3a';
      ctx.beginPath();
      ctx.arc(x + 3 * s, y - 36 * s - bob, 1.15 * s, 0, Math.PI * 2);
      ctx.fill();
      // lantern carried by two of the squad
      if (this.lantern) {
        const lx = x + 12 * s;
        const ly = y - 20 * s - bob + swing * 2 * s;
        const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 30 * s);
        glow.addColorStop(0, 'rgba(255, 220, 130, 0.8)');
        glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(lx, ly, 30 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3e2f22';
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath(); ctx.moveTo(x + 5 * s, y - 28 * s - bob); ctx.lineTo(lx, ly - 4 * s); ctx.stroke();
        ctx.fillStyle = '#ffd479';
        ctx.beginPath(); ctx.arc(lx, ly, 3.4 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3e2f22';
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath(); ctx.arc(lx, ly, 4.6 * s, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Sentries keeping watch on top of the wall towers
  function drawSentry(x, topY, facing, color, t) {
    const sway = Math.sin(t * 1.6 + x * 0.05) * 3;
    ctx.save();
    ctx.fillStyle = '#263445';
    ctx.fillRect(x - 4, topY - 16, 3.4, 16);
    ctx.fillRect(x + 1, topY - 16, 3.4, 16);
    ctx.beginPath(); ctx.ellipse(x, topY - 25, 5.6, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + facing * 0.8, topY - 38, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a26';
    ctx.beginPath(); ctx.arc(x + facing * 0.8, topY - 39.5, 5, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    // fluttering cape
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - facing * 2, topY - 33);
    ctx.quadraticCurveTo(x - facing * 13, topY - 26 + sway, x - facing * 19, topY - 8 + sway);
    ctx.quadraticCurveTo(x - facing * 9, topY - 17, x, topY - 18);
    ctx.closePath();
    ctx.fill();
    // blade
    ctx.strokeStyle = '#eef8ff';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + facing * 4, topY - 26);
    ctx.lineTo(x + facing * 12, topY - 45);
    ctx.stroke();
    ctx.restore();
  }

  // Spawn all the background life
  for (let i = 0; i < 5; i++) clouds.push(new Cloud());
  for (let i = 0; i < 12; i++) birds.push(new Bird());
  for (let i = 0; i < 5; i++) titans.push(new Titan());
  for (let i = 0; i < 40; i++) petals.push(new Petal());
  for (let i = 0; i < 50; i++) fireflies.push(new Firefly());
  scouts.push(new Scout(1), new Scout(1), new Scout(-1), new Scout(-1));
  for (let i = 0; i < 6; i++) cadets.push(new Cadet(i));

  // Original inspired "tower wall" pillars
  function drawWall(x, groundY, h) {
    const w = 50;
    ctx.save();
    ctx.fillStyle = '#7d6b5d';
    ctx.fillRect(x - 14, groundY - h, w, h);
    ctx.fillStyle = '#65564a';
    ctx.fillRect(x - 14, groundY - h, 11, h);
    ctx.fillStyle = '#9c8976';
    ctx.fillRect(x + 22, groundY - h, 14, h);
    // stone bricks
    ctx.strokeStyle = 'rgba(50, 36, 28, 0.35)';
    ctx.lineWidth = 2;
    for (let yy = groundY - h + 26; yy < groundY; yy += 26) {
      ctx.beginPath();
      ctx.moveTo(x - 14, yy);
      ctx.lineTo(x + 36, yy);
      ctx.stroke();
    }
    // battlements
    ctx.fillStyle = '#7d6b5d';
    for (let i = 0; i < 3; i++) ctx.fillRect(x - 18 + i * 21, groundY - h - 13, 13, 15);
    // warm sunlit edge
    ctx.fillStyle = 'rgba(255, 226, 170, 0.55)';
    ctx.fillRect(x + 22, groundY - h, 5, h);
    // tiny ivy / flowers at base
    ctx.fillStyle = '#5f9e58';
    ctx.beginPath();
    ctx.arc(x - 10, groundY - 4, 8, 0, Math.PI * 2);
    ctx.arc(x - 22, groundY - 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb3d1';
    ctx.beginPath();
    ctx.arc(x - 16, groundY - 8, 2.5, 0, Math.PI * 2);
    ctx.arc(x - 26, groundY - 5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Runner with fluttering cloak (original inspired hero silhouette)
  function drawErenSilhouette(x, y, scale) {
    const t = Date.now() * 0.012;
    const swing = Math.sin(t) * 6;
    ctx.save();
    ctx.fillStyle = '#25384a';
    // fluttering cloak
    ctx.beginPath();
    ctx.moveTo(x + 4 * scale, y + 11 * scale);
    ctx.quadraticCurveTo(x - 20 * scale, y + 16 * scale + Math.sin(t * 1.4) * 5 * scale, x - 32 * scale, y + 34 * scale + Math.sin(t * 1.4) * 6 * scale);
    ctx.quadraticCurveTo(x - 13 * scale, y + 33 * scale, x + 2 * scale, y + 30 * scale);
    ctx.closePath();
    ctx.fill();
    // head
    ctx.beginPath();
    ctx.arc(x + 1 * scale, y + 6 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.fill();
    // body
    ctx.fillRect(x - 5 * scale, y + 13 * scale, 12 * scale, 23 * scale);
    // legs
    ctx.save();
    ctx.translate(x - 1 * scale, y + 35 * scale);
    ctx.rotate(swing * 0.06);
    ctx.fillRect(-3 * scale, 0, 5 * scale, 22 * scale);
    ctx.restore();
    ctx.save();
    ctx.translate(x + 4 * scale, y + 35 * scale);
    ctx.rotate(-swing * 0.06);
    ctx.fillRect(-2 * scale, 0, 5 * scale, 22 * scale);
    ctx.restore();
    // arms
    ctx.save();
    ctx.translate(x - 4 * scale, y + 17 * scale);
    ctx.rotate(-swing * 0.08);
    ctx.fillRect(-3 * scale, 0, 4 * scale, 15 * scale);
    ctx.restore();
    ctx.save();
    ctx.translate(x + 6 * scale, y + 17 * scale);
    ctx.rotate(swing * 0.08);
    ctx.fillRect(-1 * scale, 0, 4 * scale, 15 * scale);
    ctx.restore();
    ctx.restore();
  }

  // Distant colossal-inspired giant peeking over the wall (original art)
  function drawColossal(x, baseY, s) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#573d3d';
    // shoulders / torso
    ctx.beginPath();
    ctx.moveTo(x - s * 0.85, baseY);
    ctx.quadraticCurveTo(x - s * 0.72, baseY - s * 0.5, x - s * 0.22, baseY - s * 0.66);
    ctx.lineTo(x + s * 0.22, baseY - s * 0.66);
    ctx.quadraticCurveTo(x + s * 0.72, baseY - s * 0.5, x + s * 0.85, baseY);
    ctx.closePath();
    ctx.fill();
    // neck
    ctx.fillRect(x - s * 0.1, baseY - s * 0.74, s * 0.2, s * 0.12);
    // head
    ctx.beginPath();
    ctx.ellipse(x, baseY - s * 0.98, s * 0.23, s * 0.29, 0, 0, Math.PI * 2);
    ctx.fill();
    // eyes
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(x - s * 0.085, baseY - s * 1.0, s * 0.038, s * 0.02, 0, 0, Math.PI * 2);
    ctx.ellipse(x + s * 0.085, baseY - s * 1.0, s * 0.038, s * 0.02, 0, 0, Math.PI * 2);
    ctx.fill();
    // rising steam
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#fff4e2';
    const tm = Date.now() * 0.0011;
    for (let i = 0; i < 4; i++) {
      const px = x + Math.sin(tm + i * 1.6) * s * 0.18 + (i - 1.5) * s * 0.14;
      const py = baseY - s * 1.25 - i * 12 + Math.cos(tm * 0.8 + i) * 5;
      ctx.beginPath();
      ctx.arc(px, py, s * (0.07 + i * 0.025), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Original emblem (inspired, NOT the official logo)
  function drawWingsEmblem(x, y, size, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#f5f0d8';
    ctx.fillStyle = 'rgba(245, 240, 216, 0.14)';
    ctx.lineWidth = size * 0.028;
    ctx.lineJoin = 'round';
    // shield
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.5);
    ctx.lineTo(size * 0.36, -size * 0.34);
    ctx.lineTo(size * 0.36, size * 0.08);
    ctx.quadraticCurveTo(size * 0.3, size * 0.42, 0, size * 0.58);
    ctx.quadraticCurveTo(-size * 0.3, size * 0.42, -size * 0.36, size * 0.08);
    ctx.lineTo(-size * 0.36, -size * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // two feathered wings
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.fillStyle = 'rgba(245, 240, 216, 0.85)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(size * 0.04, size * 0.04 - i * size * 0.08);
        ctx.quadraticCurveTo(size * 0.2, -size * 0.06 - i * size * 0.04, size * (0.4 - i * 0.04), -size * (0.14 + i * 0.08));
        ctx.quadraticCurveTo(size * 0.22, size * 0.06 - i * size * 0.05, size * 0.05, size * 0.09 - i * size * 0.06);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFlower(x, y, color) {
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSlash(sl) {
    const p = sl.life / sl.max;
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.globalAlpha = Math.min(1, p * 1.5);
    const r = sl.len * (1.15 - p * 0.25);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 2 + 3 * p;
    ctx.beginPath();
    ctx.arc(-r * 0.5, 0, r, -0.95, 0.95);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 214, 150, 0.85)';
    ctx.lineWidth = 1.5 + 1.5 * p;
    ctx.beginPath();
    ctx.arc(-r * 0.5, 0, r * 0.8, -1.0, 1.0);
    ctx.stroke();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(Math.cos(-0.95) * r - r * 0.5, Math.sin(-0.95) * r, 2.4 * p + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ----- Night sky dressing: stars, shooting star, moon, lantern pools -----
  function drawStars() {
    const t = Date.now() * 0.001;
    for (const st of stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * st.sp + st.ph);
      ctx.globalAlpha = 0.35 + 0.65 * tw;
      ctx.fillStyle = st.big ? '#e6efff' : '#ffffff';
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.big ? st.r * 1.5 : st.r, 0, Math.PI * 2);
      ctx.fill();
      if (st.big) {
        ctx.strokeStyle = 'rgba(190, 214, 255, ' + (0.5 * tw).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(st.x - 7, st.y); ctx.lineTo(st.x + 7, st.y);
        ctx.moveTo(st.x, st.y - 7); ctx.lineTo(st.x, st.y + 7);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // the odd shooting star
    if (!shootingStar && Math.random() < 0.004) {
      shootingStar = {
        x: width * (0.15 + Math.random() * 0.7), y: 20 + Math.random() * height * 0.22,
        vx: -(4.5 + Math.random() * 3), vy: 2 + Math.random() * 1.6,
        life: 46, max: 46
      };
    }
    if (shootingStar) {
      const sh = shootingStar;
      sh.x += sh.vx; sh.y += sh.vy; sh.life--;
      const a = Math.sin(Math.min(1, Math.max(0, sh.life / sh.max)) * Math.PI);
      const tailX = sh.x - sh.vx * 5, tailY = sh.y - sh.vy * 5;
      const sg = ctx.createLinearGradient(tailX, tailY, sh.x, sh.y);
      sg.addColorStop(0, 'rgba(180, 205, 255, 0)');
      sg.addColorStop(1, 'rgba(240, 247, 255, ' + (0.9 * a).toFixed(3) + ')');
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tailX, tailY); ctx.lineTo(sh.x, sh.y); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, ' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(sh.x, sh.y, 1.8, 0, Math.PI * 2); ctx.fill();
      if (sh.life <= 0) shootingStar = null;
    }
  }

  function drawMoon(sunX, sunY) {
    // wide cool glow
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 270);
    glow.addColorStop(0, 'rgba(200, 218, 255, 0.45)');
    glow.addColorStop(0.35, 'rgba(140, 170, 255, 0.17)');
    glow.addColorStop(1, 'rgba(90, 120, 220, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sunX, sunY, 270, 0, Math.PI * 2); ctx.fill();
    // halo ring
    ctx.strokeStyle = 'rgba(205, 222, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sunX, sunY, 58, 0, Math.PI * 2); ctx.stroke();
    // disc
    ctx.fillStyle = '#f2f0df';
    ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
    const shade = ctx.createRadialGradient(sunX - 14, sunY - 12, 6, sunX, sunY, 46);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    shade.addColorStop(0.6, 'rgba(226, 228, 240, 0)');
    shade.addColorStop(1, 'rgba(150, 165, 215, 0.6)');
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
    // craters
    ctx.fillStyle = 'rgba(170, 179, 212, 0.55)';
    for (const [cx, cy, cr] of [[-12, -8, 7], [10, 6, 9], [16, -16, 4], [-6, 16, 5], [26, 14, 3], [-24, 6, 4]]) {
      ctx.beginPath(); ctx.arc(sunX + cx, sunY + cy, cr, 0, Math.PI * 2); ctx.fill();
    }
    // thin cloud wisp drifting across the moon
    ctx.fillStyle = 'rgba(205, 218, 255, 0.18)';
    ctx.beginPath(); ctx.ellipse(sunX + 26, sunY + 24, 64, 10, -0.08, 0, Math.PI * 2); ctx.fill();
  }

  // Warm lantern pools from the ground squad + amber titan eyes, drawn on top of the night tint
  function drawNightGlows() {
    for (const c of cadets) {
      if (!c.lantern) continue;
      const s = c.size;
      const bob = Math.abs(Math.sin(c.phase)) * 2 * s;
      const swing = Math.sin(c.phase);
      const lx = c.x + 12 * s, ly = c.y - 20 * s - bob + swing * 2 * s;
      const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 62 * s);
      g.addColorStop(0, 'rgba(255, 214, 130, 0.5)');
      g.addColorStop(0.4, 'rgba(255, 190, 100, 0.16)');
      g.addColorStop(1, 'rgba(255, 190, 100, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx, ly, 62 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe2a0';
      ctx.beginPath(); ctx.arc(lx, ly, 3.2 * s, 0, Math.PI * 2); ctx.fill();
    }
    for (const t of titans) {
      const s = t.size;
      const bob = Math.sin(t.wobble) * (t.kind === 'abnormal' ? 5 : 3);
      const hy = t.y + bob - s * 0.92;
      const pulse = 0.72 + 0.28 * Math.sin(t.eyePhase);
      const boost = t.aggro > 0 ? 1.65 : 1.25;
      const rad = s * 0.3 * boost;
      const g = ctx.createRadialGradient(t.x, hy, 0, t.x, hy, rad);
      g.addColorStop(0, 'rgba(255, 226, 150, ' + (0.45 * pulse).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255, 226, 150, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(t.x, hy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 180, ' + (0.7 + 0.3 * pulse).toFixed(3) + ')';
      const er = s * 0.028 * boost;
      ctx.beginPath();
      ctx.arc(t.x - s * 0.058, hy, er, 0, Math.PI * 2);
      ctx.arc(t.x + s * 0.058, hy, er, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function animate() {
    // Sky: golden-hour Ghibli by day, deep-blue starry night after 7 PM
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    if (night) {
      grad.addColorStop(0, '#05081a');
      grad.addColorStop(0.32, '#0b1236');
      grad.addColorStop(0.56, '#1a2358');
      grad.addColorStop(0.72, '#2c2a62');
      grad.addColorStop(1, '#2c2a62');
    } else {
      grad.addColorStop(0, '#2f4b7c');
      grad.addColorStop(0.32, '#6fa3d2');
      grad.addColorStop(0.56, '#f3c6a0');
      grad.addColorStop(0.72, '#ffe2b8');
      grad.addColorStop(1, '#ffe2b8');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const sunX = width * 0.84, sunY = height * 0.18;
    if (night) {
      // Stars + a shooting star, then the moon takes the sun's seat
      drawStars();
      drawMoon(sunX, sunY);
    } else {
      // Sun + glow
      const glow = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 240);
      glow.addColorStop(0, 'rgba(255, 243, 176, 0.7)');
      glow.addColorStop(0.4, 'rgba(255, 214, 150, 0.3)');
      glow.addColorStop(1, 'rgba(255, 214, 150, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 240, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 245, 190, 0.35)';
      ctx.lineWidth = 3;
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(sunX + Math.cos(ang) * 56, sunY + Math.sin(ang) * 56);
        ctx.lineTo(sunX + Math.cos(ang) * (72 + (a % 2) * 10), sunY + Math.sin(ang) * (72 + (a % 2) * 10));
        ctx.stroke();
      }
    }

    // ODM-gear scouts soaring across the sky
    scouts.forEach(s => { s.update(); s.draw(); });

    clouds.forEach(c => { c.update(); c.draw(); });
    birds.forEach(b => { b.update(); b.draw(); });

    const groundY = height * 0.72;
    const wave = Date.now() * 0.0004;

    // Distant hills behind the walls
    ctx.fillStyle = 'rgba(120, 150, 140, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= width; x += 30) {
      const y = groundY - 46 - Math.sin(x * 0.006 + wave) * 22 - Math.sin(x * 0.017) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // Distant titans: original-inspired giants marching beyond the walls.
    // Any scout that soars above one gets reached for — and a nape strike flashes + steams.
    titans.forEach(t => {
      t.update();
      let nearest = null, bestDx = 1e9;
      for (const sc of scouts) {
        const sy = sc.baseY + Math.sin(sc.phase) * sc.amp;
        const dx = Math.abs(sc.x - t.x);
        if (dx < t.size * 1.5 + 110 && sy < t.y - t.size * 0.6 && dx < bestDx) { bestDx = dx; nearest = sc; }
      }
      if (nearest) {
        t.aggro = Math.max(t.aggro, 46);
        t.aggroSide = nearest.x > t.x ? 1 : -1;
        if (t.strikeCd <= 0) {
          t.strikeCd = 320 + Math.random() * 280;
          const nx = t.x - t.aggroSide * t.size * 0.04;
          const ny = t.y - t.size * 1.04;
          for (let i = 0; i < 2; i++) {
            slashes.push({
              x: nx + (i ? 6 : -4), y: ny + i * 5,
              life: 15, max: 15,
              angle: (i ? 0.5 : -0.7) + Math.random() * 0.3,
              len: 30 + t.size * 0.22
            });
          }
          for (let i = 0; i < 7; i++) {
            steams.push({
              x: nx + (Math.random() - 0.5) * t.size * 0.3,
              y: ny + (Math.random() - 0.5) * t.size * 0.25,
              vx: (Math.random() - 0.5) * 0.9 - t.aggroSide * 0.2,
              vy: -0.35 - Math.random() * 0.9,
              r: 3 + Math.random() * 5,
              life: 46 + Math.random() * 34, max: 80
            });
          }
          if (window.playSlice && !window.sfxMuted) window.playSlice(0.07, 1.15 + Math.random() * 0.35);
        }
      }
      t.draw();
    });

    // Nape-strike steam rising off the titans
    for (let i = steams.length - 1; i >= 0; i--) {
      const st = steams[i];
      st.x += st.vx; st.y += st.vy; st.vy *= 0.99; st.r += 0.16; st.life--;
      if (st.life <= 0) { steams.splice(i, 1); continue; }
      const a = Math.min(1, st.life / st.max);
      ctx.fillStyle = 'rgba(255, 240, 224, ' + (a * 0.34).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    }

    // Colossal-inspired silhouette peeking over the wall
    drawColossal(width * 0.66, groundY, Math.min(230, height * 0.3));

    // Three Wall Maria-inspired guard towers
    drawWall(width * 0.15, groundY, 190);
    drawWall(width * 0.55, groundY, 170);
    drawWall(width * 0.88, groundY, 210);

    // Sentries keeping watch from the wall tops
    const sentryTime = Date.now() * 0.003;
    drawSentry(width * 0.15 - 7, groundY - 190 - 13, 1, '#3e5f2a', sentryTime);
    drawSentry(width * 0.55 - 5, groundY - 170 - 13, -1, '#4d7a35', sentryTime);
    drawSentry(width * 0.88 + 1, groundY - 210 - 13, -1, '#5b4636', sentryTime);
    drawSentry(width * 0.88 + 14, groundY - 210 - 13, 1, '#3e5f2a', sentryTime);

    // Scout running with a fluttering cloak
    const erenX = ((Date.now() * 0.3) % (width + 240)) - 120;
    drawErenSilhouette(erenX, groundY - 62, 1.25);

    ctx.fillStyle = 'rgba(120, 150, 140, 0.18)';
    ctx.beginPath();
    ctx.ellipse(erenX + 6, groundY + 2, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Original wings emblem watermark
    drawWingsEmblem(width * 0.5, height * 0.34, 210, 0.075);

    // Grassy field
    const field = ctx.createLinearGradient(0, groundY, 0, height);
    field.addColorStop(0, '#9ccf7e');
    field.addColorStop(0.18, '#6fae5d');
    field.addColorStop(0.6, '#3f7c48');
    field.addColorStop(1, '#28523a');
    ctx.fillStyle = field;
    ctx.fillRect(0, groundY, width, height - groundY);

    ctx.fillStyle = 'rgba(255, 236, 170, 0.35)';
    ctx.fillRect(0, groundY, width, 5);

    // Swaying grass blades along the horizon
    const time = Date.now() * 0.0025;
    for (let i = 0; i < width; i += 14) {
      const sway = Math.sin(time + i * 0.12) * 6;
      const bh = 12 + ((i * 7) % 12);
      ctx.fillStyle = i % 28 === 0 ? '#8fce7c' : '#5f9e58';
      ctx.fillRect(i + sway, groundY, 5, bh);
    }

    // Little Ghibli flowers scattered in the grass
    for (let i = 0; i < 46; i++) {
      const fx = ((i * 197) + 37) % Math.max(width, 1);
      const fy = groundY + 24 + ((i * 83) % Math.max(height * 0.2, 1));
      const sway = Math.sin(time * 1.4 + i) * 3;
      const colors = ['#ffb3d1', '#fff3b0', '#ffffff', '#d7b6ff'];
      ctx.strokeStyle = '#4c8a45';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx, fy + 8);
      ctx.lineTo(fx + sway, fy);
      ctx.stroke();
      drawFlower(fx + sway, fy, colors[i % colors.length]);
    }

    // Ground squad strolling through the grass with lanterns
    cadets.forEach(c => { c.update(); c.draw(); });

    // Pixel blossom trees (left & right)
    ctx.fillStyle = '#6b4a3a';
    ctx.fillRect(width * 0.1 - 5, groundY - 160, 10, 160);
    ctx.fillStyle = '#f48fb1';
    ctx.beginPath();
    ctx.arc(width * 0.1, groundY - 170, 30, 0, Math.PI * 2);
    ctx.arc(width * 0.1 - 24, groundY - 156, 22, 0, Math.PI * 2);
    ctx.arc(width * 0.1 + 24, groundY - 154, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8bbd0';
    ctx.beginPath();
    ctx.arc(width * 0.1 - 8, groundY - 178, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7a5540';
    ctx.fillRect(width * 0.85 - 5, groundY - 190, 10, 190);
    ctx.fillStyle = '#ffab91';
    ctx.beginPath();
    ctx.arc(width * 0.85, groundY - 200, 32, 0, Math.PI * 2);
    ctx.arc(width * 0.85 - 26, groundY - 184, 24, 0, Math.PI * 2);
    ctx.arc(width * 0.85 + 26, groundY - 182, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffccbc';
    ctx.beginPath();
    ctx.arc(width * 0.85 - 8, groundY - 210, 17, 0, Math.PI * 2);
    ctx.fill();

    // Night falls over the whole scene: multiply everything drawn so far with a deep
    // moonlit blue, deepen it slightly, then let the moon, lanterns, titan eyes,
    // fireflies, petals and blade arcs shine on top of the tint.
    if (night) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      const tint = ctx.createLinearGradient(0, 0, 0, height);
      tint.addColorStop(0, 'rgb(112, 130, 220)');
      tint.addColorStop(0.55, 'rgb(88, 102, 190)');
      tint.addColorStop(1, 'rgb(56, 68, 140)');
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(8, 12, 40, 0.26)';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      drawMoon(width * 0.84, height * 0.18);
      drawNightGlows();
    }

    petals.forEach(p => { p.update(); p.draw(); });
    fireflies.forEach(f => { f.update(); f.draw(); });

    // Sword-slash arcs from clicks and soaring scouts
    for (let i = slashes.length - 1; i >= 0; i--) {
      slashes[i].life--;
      if (slashes[i].life <= 0) { slashes.splice(i, 1); continue; }
      drawSlash(slashes[i]);
    }

    requestAnimationFrame(animate);
  }

  // Sword-slash spark wherever the visitor clicks
  document.addEventListener('pointerdown', (e) => {
    slashes.push({
      x: e.clientX,
      y: e.clientY,
      life: 17,
      max: 17,
      angle: Math.random() * Math.PI,
      len: 58 + Math.random() * 46
    });
  });

  animate();
}

// 2. Floating Pixel Pets (butterflies)
function initPets() {
  const canvas = document.getElementById('petsCanvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let butterflies = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  class Butterfly {
    constructor(color) {
      this.color = color;
      this.x = Math.random() * width;
      this.y = 100 + Math.random() * (height - 200);
      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;
      this.angle = 0;
      this.wanderTimer = 0;
    }
    update() {
      this.wanderTimer++;
      if (this.wanderTimer > 80) {
        this.vx = (Math.random() - 0.5) * 0.7;
        this.vy = (Math.random() - 0.5) * 0.7;
        this.wanderTimer = 0;
      }
      this.x += this.vx;
      this.y += this.vy;
      this.angle += 0.14;
      if (this.x < 0 || this.x > width - 28) this.vx *= -1;
      if (this.y < 100 || this.y > height - 80) this.vy *= -1;
    }
    draw() {
      ctx.save();
      ctx.translate(this.x + 14, this.y + 14);
      ctx.rotate(Math.sin(this.angle) * 0.3);
      const c = this.color;
      ctx.fillStyle = c;
      ctx.fillRect(-16, -12, 16, 12);
      ctx.fillRect(0, -12, 16, 12);
      ctx.fillRect(-16, 0, 16, 12);
      ctx.fillRect(0, 0, 16, 12);
      ctx.fillStyle = '#3e2723';
      ctx.fillRect(-2, -8, 4, 16);
      ctx.strokeStyle = '#3e2723';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-5, -14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5, -14); ctx.stroke();
      ctx.restore();
    }
  }

  butterflies.push(new Butterfly('#ff9ff3'));
  butterflies.push(new Butterfly('#a2d2ff'));
  butterflies.push(new Butterfly('#ffd966'));

  function animate() {
    ctx.clearRect(0, 0, width, height);
    butterflies.forEach(b => { b.update(); b.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
}

// 3. Navigation
function initNav() {
  const navbar = document.getElementById('navbar');
  const links = document.querySelectorAll('.nav-link');
  const toggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 70) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  });

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        scrollTo(href);
      }
    });
  });

  toggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  links.forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

function scrollTo(selector) {
  const el = document.querySelector(selector);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// 4. Reveal on Scroll
function initRevealOnScroll() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.section.reveal').forEach(s => observer.observe(s));
}

// 5. Avatar
function initAvatar() {
  const wrap = document.getElementById('avatarWrap');
  const status = document.getElementById('avatarStatus');
  const messages = ['hello ☺', 'welcome ✧', 'click me!', 'nice to meet you', 'have fun 🌸', 'hehe ☺', 'chase your dreams :)'];

  let blinkTimer;
  function blink() {
    const eyes = document.getElementById('eyes');
    eyes.style.transform = 'scaleY(0.15)';
    eyes.style.transition = 'transform 0.1s';
    setTimeout(() => { eyes.style.transform = 'scaleY(1)'; }, 120);
    blinkTimer = setTimeout(blink, Math.random() * 3500 + 2000);
  }
  blink();

  wrap.addEventListener('click', () => {
    const msg = messages[Math.floor(Math.random() * messages.length)];
    status.textContent = msg;
    wrap.style.transform = 'scale(1.3) rotate(-12deg)';
    setTimeout(() => { wrap.style.transform = ''; }, 250);
  });

  document.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-8, Math.min(8, (e.clientX - cx) / 16));
    const dy = Math.max(-8, Math.min(8, (e.clientY - cy) / 16));
    const pL = document.getElementById('pupilL');
    const pR = document.getElementById('pupilR');
    pL.setAttribute('cx', 84 + dx * 0.55);
    pL.setAttribute('cy', 108 + dy * 0.55);
    pR.setAttribute('cx', 116 + dx * 0.55);
    pR.setAttribute('cy', 108 + dy * 0.55);
  });
}

// 6. Button Click Bounce
function initButtonClicks() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.glass-btn, .nav-link, .nav-toggle, button');
    if (btn) {
      btn.classList.add('btn-click');
      setTimeout(() => btn.classList.remove('btn-click'), 220);
    }
  });
}

// 7. Birthday Countdown (Feb 17)
function initBirthdayCountdown() {
  const daysEl = document.getElementById('bday-days');
  const hoursEl = document.getElementById('bday-hours');
  const minsEl = document.getElementById('bday-mins');
  const secsEl = document.getElementById('bday-secs');
  const messageEl = document.getElementById('bday-message');

  function updateCountdown() {
    const now = new Date();
    let next = new Date(now.getFullYear(), 1, 17);
    if (now > next) next = new Date(now.getFullYear() + 1, 1, 17);

    const diff = next - now;
    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      if (messageEl) messageEl.classList.remove('hidden');
      return;
    }
    if (messageEl) messageEl.classList.add('hidden');

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.textContent = days.toString().padStart(2, '0');
    hoursEl.textContent = hours.toString().padStart(2, '0');
    minsEl.textContent = mins.toString().padStart(2, '0');
    secsEl.textContent = secs.toString().padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// 8. Letters
function initLetters() {
  const form = document.getElementById('letterForm');
  const list = document.getElementById('lettersList');
  const status = document.getElementById('letterStatus');

  renderLetters();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('letterName').value.trim();
    const text = document.getElementById('letterText').value.trim();
    if (!name || !text) return;

    const letter = { name, text, date: new Date().toISOString() };
    const letters = JSON.parse(localStorage.getItem('pixel_letters') || '[]');
    letters.unshift(letter);
    localStorage.setItem('pixel_letters', JSON.stringify(letters));

    form.reset();
    status.textContent = "Letter sent! I'll read it soon ✉";
    status.style.color = '#81c784';
    setTimeout(() => { status.textContent = ''; }, 4000);

    renderLetters(letter.date);
    showLetterToast();
  });

  function showLetterToast() {
    const toast = document.getElementById('letterToast');
    const listEl = document.getElementById('lettersList');
    if (toast) {
      toast.classList.remove('show');
      void toast.offsetWidth; // restart the animation
      toast.classList.add('show');
      clearTimeout(showLetterToast._t);
      showLetterToast._t = setTimeout(() => toast.classList.remove('show'), 3200);
    }
    if (listEl) listEl.scrollTop = 0;
  }

  function renderLetters(freshDate) {
    const letters = JSON.parse(localStorage.getItem('pixel_letters') || '[]');
    if (letters.length === 0) {
      list.innerHTML = '<p class="empty-letters">No letters yet. Be the first!</p>';
      return;
    }
    list.innerHTML = letters.map(l => {
      const d = new Date(l.date);
      const time = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      return `
        <div class="letter${freshDate && l.date === freshDate ? ' fresh' : ''}">
          <strong>${escapeHtml(l.name)}</strong>
          <p>${escapeHtml(l.text)}</p>
          <small>${time}</small>
        </div>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
}

// 9. Titan Slayer — ODM Gear Arena (blood-red theme)
// No guns. Melee blade combos + gas dash + momentum slide + ODM grapple, wrapped in
// slow-mo finishers, hit-stop, letterboxed wave cards and blood/steam bursts.
// Auto-respawn on defeat is guaranteed.
function initGame() {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const hudScore = document.getElementById('hudScore');
  const hudKills = document.getElementById('hudKills');
  const hudBest = document.getElementById('hudBest');
  const hudWave = document.getElementById('hudWave');
  const overlay = document.getElementById('gameOverlay');
  const startScreen = document.getElementById('gameStart');
  const respawnEl = document.getElementById('respawnCount');
  const muteBtn = document.getElementById('muteBtn');

  let width, height;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width || 760;
    canvas.height = rect.height || 560;
    width = canvas.width;
    height = canvas.height;
  }
  window.addEventListener('resize', resize);
  resize();

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;

  // ---------- Sound ----------
  let muted = false;
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  function playSound(type) {
    if (muted || window.sfxMuted) return;
    if (type === 'wave') {
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330 * (i + 1), now);
        osc.frequency.exponentialRampToValueAtTime(660 * (i + 1), now + 0.3);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.09, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        osc.start(now); osc.stop(now + 0.5);
      }
      return;
    }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    if (type === 'die') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 0.55);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now); osc.stop(now + 0.56);
    } else if (type === 'hit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(46, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now); osc.stop(now + 0.11);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now); osc.stop(now + 0.13);
    }
  }
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });

  function updateMouseFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }

  // ---------- Input ----------
  const keys = {};
  window.addEventListener('keydown', e => { keys[e.code] = true; });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  let mouse = { x: 0, y: 0 };
  let attackHeld = false;

  canvas.addEventListener('mousemove', updateMouseFromEvent);
  canvas.addEventListener('mousedown', (e) => {
    updateMouseFromEvent(e);
    if (!playing || respawnTimer > 0) return;
    if (e.button === 0) { attackHeld = true; trySlash(); }
    else if (e.button === 2) { tryZip(); }
    e.preventDefault();
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) attackHeld = false; });
  canvas.addEventListener('mouseleave', () => { attackHeld = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // touch: aim at finger and slash; keeps the game playable on phones
  canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0]; if (!t) return;
    updateMouseFromEvent(t);
    if (playing && respawnTimer <= 0) { attackHeld = true; trySlash(); }
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    const t = e.touches[0]; if (!t) return;
    updateMouseFromEvent(t);
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('touchend', () => { attackHeld = false; });

  window.addEventListener('keydown', (e) => {
    if (!playing || respawnTimer > 0) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Space') trySlash();
    else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') tryDash();
    else if (e.code === 'KeyC' || e.code === 'ControlLeft' || e.code === 'ControlRight') trySlide();
    else if (e.code === 'KeyE' || e.code === 'KeyQ') tryZip();
  });

  // ---------- State ----------
  let player, titans, particles, slashes, afterimages, splats, popups, rings;
  let screenshake, score, kills, frame, playing, lastSpawn, best, respawnTimer;
  let wave, waveBanner, waveFlash, hurtFlash, hitstop, slowmo;

  function updateHud() {
    hudScore.textContent = score;
    hudKills.textContent = kills;
    if (hudWave) hudWave.textContent = wave;
  }

  function resetGame() {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    best = parseInt(localStorage.getItem('pixel_best') || '0', 10) || 0;
    hudBest.textContent = best;
    player = {
      x: width / 2, y: height / 2, radius: 12, speed: 5.1, hp: 3, maxHp: 3,
      invincible: 0, aim: -Math.PI / 2, swing: 1, step: 0,
      lastDx: 0, lastDy: -1,
      dashVx: 0, dashVy: 0, dashTime: 0, dashCd: 0,
      slideVx: 0, slideVy: 0, slideTime: 0, slideCd: 0,
      zip: null, zipCd: 0, zipTrail: 0,
      slashCd: 0, combo: 0, comboTimer: 0, swingT: 0, swingDir: 1, swingFin: false
    };
    mouse.x = width / 2 + 70;
    mouse.y = height / 2;
    titans = [];
    particles = [];
    slashes = [];
    afterimages = [];
    splats = [];
    popups = [];
    rings = [];
    screenshake = 0;
    score = 0;
    kills = 0;
    frame = 0;
    playing = true;
    lastSpawn = 0;
    respawnTimer = 0;
    wave = 1;
    waveBanner = 96;
    waveFlash = 0;
    hurtFlash = 0;
    hitstop = 0;
    slowmo = 0;
    attackHeld = false;
    updateHud();
    overlay.classList.add('hidden');
    startScreen.classList.add('hidden');
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  // ---------- FX helpers ----------
  function addRing(x, y, color, maxR, life) {
    rings.push({ x, y, r: 5, maxR: maxR || 38, life: life || 15, max: life || 15, color: color || '#fff3d0' });
  }

  function pushParticle(p) {
    particles.push(p);
    if (particles.length > 420) particles.shift();
  }

  function pushPuff(x, y, color, size, vx, vy) {
    pushParticle({
      kind: 'puff', x, y, vx: vx || 0, vy: vy || 0, color: color || 'rgba(200,225,255,',
      size: size || 3, life: 26 + Math.random() * 12, max: 38, drag: 0.94
    });
  }

  function pushChunk(x, y, color, vx, vy, size, life) {
    pushParticle({
      kind: 'chunk', x, y, vx, vy, color, size: size || 3, life: life || 30, max: life || 30, drag: 0.95
    });
  }

  function blowGas(x, y, dx, dy, n) {
    for (let i = 0; i < n; i++) {
      const spread = (Math.random() - 0.5) * 1.6;
      const px = -dy * spread + (Math.random() - 0.5) * 0.6;
      const py = dx * spread + (Math.random() - 0.5) * 0.6;
      pushPuff(
        x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14,
        Math.random() < 0.5 ? 'rgba(255,205,185,' : 'rgba(255,255,255,',
        2.5 + Math.random() * 3,
        -dx * (1 + Math.random() * 1.6) + px, -dy * (1 + Math.random() * 1.6) + py
      );
    }
  }

  function pushPopup(x, y, text, color, scale) {
    popups.push({ x, y, text, color: color || '#ffe3d6', scale: scale || 1, vy: -0.75, life: 46, max: 46 });
    if (popups.length > 16) popups.shift();
  }

  function pushAfterimage(color) {
    afterimages.push({ x: player.x, y: player.y, aim: player.aim, life: 15, max: 15, color: color || '#ff8a70' });
    if (afterimages.length > 46) afterimages.shift();
  }

  function burstBlood(x, y, kx, ky, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.atan2(ky, kx) + (Math.random() - 0.5) * 2.4;
      const s = 1.5 + Math.random() * 6.5;
      pushChunk(
        x + (Math.random() - 0.5) * 10, y + (Math.random() - 0.5) * 10,
        Math.random() < 0.7 ? '#c0392b' : '#7e1c16',
        Math.cos(a) * s, Math.sin(a) * s,
        2 + Math.random() * 2.6, 24 + Math.random() * 14
      );
    }
  }

  function burstGore(z, kx, ky, big) {
    const n = big ? 20 : 12;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const s = 1.5 + Math.random() * (big ? 8.5 : 6);
      pushChunk(
        z.x + (Math.random() - 0.5) * z.radius, z.y + (Math.random() - 0.5) * z.radius,
        Math.random() < 0.65 ? '#b3261e' : '#e05545',
        Math.cos(a) * s + kx * 3.2, Math.sin(a) * s + ky * 3.2,
        2 + Math.random() * 3.2, 30 + Math.random() * 18
      );
    }
    // pale body chunks + AOT-style steam
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * TAU;
      const s = 2 + Math.random() * 5.5;
      pushChunk(z.x, z.y, z.body, Math.cos(a) * s + kx * 2, Math.sin(a) * s + ky * 2, 3 + Math.random() * 2.4, 34 + Math.random() * 12);
    }
    for (let i = 0; i < 5; i++) {
      pushPuff(z.x + (Math.random() - 0.5) * z.radius * 2, z.y + (Math.random() - 0.5) * z.radius * 2,
        'rgba(255, 232, 218,', 4 + Math.random() * 4,
        (Math.random() - 0.5) * 1.6, -0.5 - Math.random() * 1.2);
    }
  }

  // ---------- Player abilities ----------
  function trySlash() {
    if (!playing || respawnTimer > 0 || player.slashCd > 0 || player.zip) return;
    performSlash(false);
  }

  function performSlash(odmStrike) {
    const chainOpen = player.comboTimer > 0;
    const fin = odmStrike || (chainOpen && player.combo === 2);

    if (odmStrike) {
      player.combo = 0;
      player.comboTimer = 0;
    } else {
      player.combo = chainOpen ? (player.combo + 1) % 3 : 1;
      player.comboTimer = 62;
    }

    player.slashCd = fin ? 20 : 11;
    player.aim = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    player.swing = -player.swing;

    const sliding = player.slideTime > 0;
    // M1 has a tight, honest reach — you have to get close. Finisher / ODM strike reach further.
    const reach = odmStrike ? 104 : (fin ? 78 : 60) * (sliding ? 1.12 : 1);
    const half = odmStrike ? Math.PI : (fin ? 1.7 : 1.1);

    // Swing animation state (blades sweep across during the slash)
    player.swingT = fin ? 19 : 15;
    player.swingDir = player.swing;
    player.swingFin = fin;

    slashes.push({
      x: player.x, y: player.y, angle: player.aim, dir: player.swing,
      reach, half, fin, odm: !!odmStrike, life: fin ? 17 : 12, max: fin ? 17 : 12
    });

    const dmg = fin ? 2 : 1;
    let hits = 0, killsNow = 0;

    for (let i = titans.length - 1; i >= 0; i--) {
      const z = titans[i];
      const dx = z.x - player.x, dy = z.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist - z.radius * 0.6 > reach) continue;

      if (!odmStrike) {
        let da = Math.atan2(dy, dx) - player.aim;
        while (da > Math.PI) da -= TAU;
        while (da < -Math.PI) da += TAU;
        const bodySlack = dist > 1 ? Math.min(0.6, (z.radius * 0.9) / dist) : 0.6;
        if (Math.abs(da) > half + bodySlack) continue;
      }

      hits++;
      z.hp -= dmg;
      z.flash = 7;
      const kx = dist > 1 ? dx / dist : Math.cos(player.aim);
      const ky = dist > 1 ? dy / dist : Math.sin(player.aim);
      const kb = fin ? 21 : 10;
      z.kx += kx * kb;
      z.ky += ky * kb;
      burstBlood(z.x, z.y, kx, ky, fin ? 10 : 6);

      if (z.hp <= 0) {
        killsNow++;
        killTitan(i, z, kx, ky, fin || odmStrike);
      } else {
        pushPopup(z.x, z.y - z.radius - 9, fin ? 'SLASHED!' : 'HIT', fin ? '#ffb38a' : '#ffffff', fin ? 1.05 : 0.85);
      }
    }

    if (hits > 0) {
      hitstop = Math.max(hitstop, fin ? 5 : 2);
      screenshake = Math.max(screenshake, fin ? 11 : 5);
      playSlice(fin ? 0.78 : 0.54 + hits * 0.035, fin ? 0.78 : 1.0 + player.combo * 0.07 + Math.random() * 0.12);
      playSound('hit');
      if (killsNow >= 2) {
        slowmo = Math.max(slowmo, 28);
        pushPopup(player.x, player.y - 46, killsNow + 'x BLADE STORM!', '#ffe3d6', 1.25);
      }
    } else {
      playSlice(0.3, 1.32 + Math.random() * 0.22);
    }
  }

  function killTitan(index, z, kx, ky, heavy) {
    titans.splice(index, 1);
    const pts = z.kind === 'brute' ? 30 : (z.kind === 'runner' ? 15 : 10);
    score += pts;
    kills += 1;
    updateHud();

    splats.push({ x: z.x, y: z.y, r: z.radius * (heavy ? 1.7 : 1.3), rot: Math.random() * TAU, life: 150, max: 150 });
    if (splats.length > 26) splats.shift();
    burstGore(z, kx, ky, heavy);
    addRing(z.x, z.y, '#fff3d0', z.radius * 2.7, 14);
    pushPopup(z.x + (Math.random() - 0.5) * 12, z.y - z.radius - 12, '+' + pts, '#ffe3d6', 0.95);
    if (z.kind === 'brute') {
      pushPopup(z.x, z.y - z.radius - 32, 'ABERRANT DOWN!', '#ff8a5c', 1.1);
      screenshake = Math.max(screenshake, 15);
    }
  }

  function tryDash() {
    if (!playing || respawnTimer > 0 || player.zip || player.dashCd > 0) return;
    let dx = mouse.x - player.x, dy = mouse.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d < 14) { dx = Math.cos(player.aim); dy = Math.sin(player.aim); } else { dx /= d; dy /= d; }

    player.dashVx = dx * 22;
    player.dashVy = dy * 22;
    player.dashTime = 12;
    player.dashCd = 46;
    player.invincible = Math.max(player.invincible, 18);
    player.slideTime = 0;
    screenshake = Math.max(screenshake, 6);
    playSlice(0.48, 1.55);
    addRing(player.x, player.y, '#ff8a70', 52, 14);
    blowGas(player.x, player.y, dx, dy, 9);
    pushPopup(player.x, player.y - 30, 'GAS BOOST!', '#ff8a70', 0.85);
  }

  function trySlide() {
    if (!playing || respawnTimer > 0 || player.zip || player.dashTime > 0 || player.slideTime > 0 || player.slideCd > 0) return;
    const moving = keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD || keys.ArrowUp || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight;
    let sx, sy;
    if (moving) { sx = player.lastDx; sy = player.lastDy; }
    else { sx = Math.cos(player.aim); sy = Math.sin(player.aim); }
    const d = Math.hypot(sx, sy) || 1;
    sx /= d; sy /= d;

    player.slideVx = sx * 15;
    player.slideVy = sy * 15;
    player.slideTime = 24;
    player.slideCd = 36;
    player.invincible = Math.max(player.invincible, 11);
    playSlice(0.4, 0.72);
    addRing(player.x, player.y, '#ff8a5c', 42, 13);
    for (let i = 0; i < 7; i++) {
      pushPuff(player.x + (Math.random() - 0.5) * 16, player.y + 6 + (Math.random() - 0.5) * 8,
        'rgba(214, 190, 150,', 2.5 + Math.random() * 2.5,
        -sx * (1 + Math.random()) + (Math.random() - 0.5), -sy * (1 + Math.random()) + (Math.random() - 0.5));
    }
    pushPopup(player.x, player.y - 28, 'SLIDE!', '#ffe3d6', 0.85);
  }

  function tryZip() {
    if (!playing || respawnTimer > 0 || player.zip || player.zipCd > 0) return;
    let dx = mouse.x - player.x, dy = mouse.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 18) return;
    const dirx = dx / dist, diry = dy / dist;
    const maxR = 300;
    const reach = Math.min(dist, maxR);
    let ax = clamp(player.x + dirx * reach, 20, width - 20);
    let ay = clamp(player.y + diry * reach, 20, height - 20);

    // ODM lock-on: if a titan is near the anchor, zip straight to it and slash
    let target = null, bestD = 58;
    for (const z of titans) {
      const dd = Math.hypot(z.x - ax, z.y - ay);
      if (dd < bestD) { bestD = dd; target = z; }
    }
    let ex = ax, ey = ay;
    if (target) {
      ex = clamp(target.x, 16, width - 16);
      ey = clamp(target.y, 16, height - 16);
      ax = target.x; ay = target.y;
    }

    player.zip = {
      sx: player.x, sy: player.y, ex, ey, ax, ay,
      t: 0, dur: target ? 9 : 9, target
    };
    player.zipTrail = 0;
    player.zipCd = 78;
    player.invincible = Math.max(player.invincible, 16);
    player.dashTime = 0;
    player.slideTime = 0;
    attackHeld = false;
    playSlice(0.5, 1.42);
    if (target) playSlice(0.34, 1.7);
    addRing(ax, ay, '#ffe3d6', 18, 10);
    pushPopup(player.x, player.y - 30, target ? 'ODM LOCK-ON!' : 'ODM GRAPPLE!', '#ffb38a', 0.9);
  }

  function finishZip() {
    const zp = player.zip;
    player.zip = null;
    addRing(player.x, player.y, '#ff8a5c', 44, 14);
    playSlice(0.34, 1.55);
    if (zp.target && titans.indexOf(zp.target) >= 0) {
      player.aim = Math.atan2(zp.ey - zp.sy, zp.ex - zp.sx);
      player.swing = -player.swing;
      player.slashCd = 0;
      player.combo = 2;        // next normal slash will be a finisher
      player.comboTimer = 62;
      performSlash(true);      // 360° spinning ODM strike
      slowmo = Math.max(slowmo, 18);
      screenshake = Math.max(screenshake, 13);
    }
  }

  // ---------- Titans ----------
  function spawnTitan() {
    if (titans.length >= 28) return;
    const roll = Math.random();
    const kind = (wave >= 3 && roll > 0.86) ? 'brute' : ((wave >= 2 && roll > 0.64) ? 'runner' : 'walker');
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = Math.random() * width; y = -26; }
    else if (side === 1) { x = width + 26; y = Math.random() * height; }
    else if (side === 2) { x = Math.random() * width; y = height + 26; }
    else { x = -26; y = Math.random() * height; }

    let radius = 13, hp = 1, speed = 1.25 + Math.random() * 0.6, body = '#e6c3a1';
    if (kind === 'runner') { radius = 10.5; hp = 1; speed = 2.15 + Math.random() * 0.7; body = '#d99677'; }
    if (kind === 'brute') { radius = 19; hp = 3; speed = 0.85 + Math.random() * 0.35; body = '#c06a5c'; }
    titans.push({
      x, y, radius, hp, maxHp: hp, kind, body,
      speed: speed + wave * 0.11 + score * 0.0006,
      wobble: Math.random() * TAU, flash: 0, kx: 0, ky: 0
    });
  }

  // Getting grabbed costs one of three lives, shoves you apart and grants brief i-frames.
  // Returns true when it was the final life (and the 3-second respawn has started).
  function hurtPlayer(z) {
    if (player.invincible > 0) return false;
    player.hp--;
    hurtFlash = 15;
    screenshake = 17;
    playSlice(0.55, 0.6);
    playSound('hit');
    const ang = Math.atan2(player.y - z.y, player.x - z.x);
    player.x = clamp(player.x + Math.cos(ang) * 38, player.radius, width - player.radius);
    player.y = clamp(player.y + Math.sin(ang) * 38, player.radius, height - player.radius);
    z.kx -= Math.cos(ang) * 16;
    z.ky -= Math.sin(ang) * 16;
    burstBlood(player.x, player.y, Math.cos(ang), Math.sin(ang), 9);
    addRing(player.x, player.y, '#ff6b5e', 66, 15);
    if (player.hp <= 0) {
      die();
      return true;
    }
    player.invincible = 80;
    slowmo = Math.max(slowmo, 10);
    pushPopup(player.x, player.y - 32, 'OUCH! ' + player.hp + ' LIFE LEFT', '#ff9d8f', 0.95);
    return false;
  }

  function die() {
    playSound('die');
    playSlice(0.7, 0.55);
    screenshake = 28;
    hurtFlash = 20;
    slowmo = 0;
    player.zip = null;
    player.dashTime = 0;
    player.slideTime = 0;
    burstBlood(player.x, player.y, 0, -1, 22);
    for (let i = 0; i < 6; i++) {
      pushPuff(player.x + (Math.random() - 0.5) * 20, player.y + (Math.random() - 0.5) * 20, 'rgba(255,240,220,', 4 + Math.random() * 3, (Math.random() - 0.5) * 2, -1 - Math.random());
    }
    addRing(player.x, player.y, '#ff6b5e', 70, 18);
    if (score > best) {
      best = Math.floor(score);
      localStorage.setItem('pixel_best', best);
      hudBest.textContent = best;
    }
    respawnTimer = 180; // 3 seconds at 60fps
    overlay.classList.remove('hidden');
    respawnEl.textContent = '3';
    hitstop = 6;
    slowmo = 0;
  }

  // ---------- Update ----------
  function update() {
    if (!playing) return;

    if (respawnTimer > 0) {
      respawnTimer--;
      if (respawnTimer === 0) {
        overlay.classList.add('hidden');
        player.x = width / 2;
        player.y = height / 2;
        player.hp = player.maxHp;
        player.invincible = 150;
        player.combo = 0;
        player.comboTimer = 0;
        player.zip = null;
        player.dashTime = 0;
        player.slideTime = 0;
        player.dashCd = 0;
        player.slideCd = 0;
        player.zipCd = 0;
        score = 0;
        kills = 0;
        wave = 1;
        waveBanner = 64;
        titans = [];
        slashes = [];
        afterimages = [];
        updateHud();
        addRing(player.x, player.y, '#ff8a70', 96, 20);
        pushPopup(player.x, player.y - 46, 'BACK IN THE FIGHT!', '#ff8a70', 1.1);
      } else {
        respawnEl.textContent = Math.max(1, Math.ceil(respawnTimer / 60));
      }
      return;
    }

    frame++;
    if (waveBanner > 0) waveBanner--;
    if (waveFlash > 0) waveFlash--;
    if (hurtFlash > 0) hurtFlash--;

    // cooldowns
    if (player.slashCd > 0) player.slashCd--;
    if (player.swingT > 0) player.swingT--;
    if (player.dashCd > 0) player.dashCd--;
    if (player.slideCd > 0) player.slideCd--;
    if (player.zipCd > 0) player.zipCd--;
    if (player.invincible > 0) player.invincible--;
    if (player.comboTimer > 0) {
      player.comboTimer--;
      if (player.comboTimer === 0) player.combo = 0;
    }

    // movement input
    const moveX = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    const moveY = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
    const moving = moveX !== 0 || moveY !== 0;
    const ml = moving ? Math.hypot(moveX, moveY) : 1;
    if (moving) { player.lastDx = moveX / ml; player.lastDy = moveY / ml; }

    if (player.zip) {
      // ODM grapple travel
      const zp = player.zip;
      zp.t++;
      const p = Math.min(1, zp.t / zp.dur);
      const e = 1 - Math.pow(1 - p, 3);
      player.x = zp.sx + (zp.ex - zp.sx) * e;
      player.y = zp.sy + (zp.ey - zp.sy) * e;
      player.zipTrail++;
      if (player.zipTrail % 2 === 1) pushAfterimage('#ffb38a');
      if (zp.t % 2 === 0) {
        pushPuff(player.x, player.y, 'rgba(200,230,255,', 2.5 + Math.random() * 2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2);
      }
      if (zp.t >= zp.dur) finishZip();
      if (!player.zip) {
        // strike resolved; aim at cursor again on the next frame
      }
    } else if (player.dashTime > 0) {
      // gas boost
      player.x += player.dashVx;
      player.y += player.dashVy;
      player.dashVx *= 0.86;
      player.dashVy *= 0.86;
      player.dashTime--;
      if (player.dashTime % 2 === 0) pushAfterimage('#ff8a70');
    } else if (player.slideTime > 0) {
      // momentum slide
      player.slideTime--;
      player.x += player.slideVx;
      player.y += player.slideVy;
      player.slideVx *= 0.935;
      player.slideVy *= 0.935;
      if (player.slideTime % 3 === 0) pushAfterimage('#ffe3d6');
      if (player.slideTime % 2 === 0) {
        pushPuff(player.x + (Math.random() - 0.5) * 10, player.y + 7, 'rgba(214, 190, 150,',
          2 + Math.random() * 2, -player.slideVx * 0.12 + (Math.random() - 0.5), -0.3 - Math.random() * 0.5);
      }
      if (player.slideTime === 0 && player.slideCd < 16) player.slideCd = 16;
    } else if (moving) {
      player.x += (moveX / ml) * player.speed;
      player.y += (moveY / ml) * player.speed;
      player.step += 0.25;
    }

    player.x = clamp(player.x, player.radius, width - player.radius);
    player.y = clamp(player.y, player.radius, height - player.radius);

    // keep slashing while the button / Space is held
    if ((attackHeld || keys.Space) && player.slashCd <= 0 && !player.zip) trySlash();

    // ----- Waves -----
    const newWave = 1 + Math.floor(score / 110);
    if (newWave > wave) {
      wave = newWave;
      waveBanner = 100;
      waveFlash = 15;
      if (hudWave) hudWave.textContent = wave;
      playSound('wave');
      if (player.hp < player.maxHp) {
        player.hp++;
        pushPopup(player.x, player.y - 74, '+1 LIFE', '#81c784', 0.95);
      }
      addRing(player.x, player.y, '#ff8a5c', 120, 22);
      pushPopup(player.x, player.y - 52, 'WAVE ' + wave, '#ffe3d6', 1.3);
      for (let k = 0; k < 8; k++) {
        pushPuff(player.x + (Math.random() - 0.5) * 90, player.y + (Math.random() - 0.5) * 60, 'rgba(255,240,210,', 4 + Math.random() * 4, (Math.random() - 0.5) * 2.4, -0.6 - Math.random() * 1.4);
      }
    }

    const spawnRate = Math.max(17, 74 - wave * 6 - Math.floor(score / 140));
    if (frame - lastSpawn > spawnRate) {
      spawnTitan();
      if (wave >= 4 && frame % 2 === 0) spawnTitan();
      lastSpawn = frame;
    }

    // ----- Titans -----
    const pr = player.slideTime > 0 ? 8.5 : player.radius;
    let deadNow = false;
    for (let i = titans.length - 1; i >= 0; i--) {
      const z = titans[i];
      if (z.flash > 0) z.flash--;
      z.wobble += z.kind === 'runner' ? 0.24 : 0.16;

      // knockback from blades
      if (Math.abs(z.kx) > 0.08 || Math.abs(z.ky) > 0.08) {
        z.x += z.kx; z.y += z.ky;
        z.kx *= 0.84; z.ky *= 0.84;
      }

      const ang = Math.atan2(player.y - z.y, player.x - z.x);
      const wob = Math.sin(z.wobble) * (z.kind === 'runner' ? 0.55 : 0.3);
      z.x += Math.cos(ang + wob) * z.speed;
      z.y += Math.sin(ang + wob) * z.speed;
      // don't let pushed titans leave the arena
      z.x = clamp(z.x, -40, width + 40);
      z.y = clamp(z.y, -40, height + 40);

      if (player.invincible <= 0 && Math.hypot(player.x - z.x, player.y - z.y) < pr + z.radius - 2) {
        if (hurtPlayer(z)) {
          deadNow = true;
          break;
        }
      }
    }
    if (deadNow) return;

    // ----- FX lifecycle -----
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vx *= p.drag || 0.96; p.vy *= p.drag || 0.96;
      p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life--;
      r.r += (r.maxR - r.r) * 0.2;
      if (r.life <= 0) rings.splice(i, 1);
    }
    for (let i = slashes.length - 1; i >= 0; i--) {
      slashes[i].life--;
      if (slashes[i].life <= 0) slashes.splice(i, 1);
    }
    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].life--;
      if (afterimages[i].life <= 0) afterimages.splice(i, 1);
    }
    for (let i = splats.length - 1; i >= 0; i--) {
      splats[i].life--;
      if (splats[i].life <= 0) splats.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y += p.vy; p.vy *= 0.97; p.life--;
      if (p.life <= 0) popups.splice(i, 1);
    }
    if (screenshake > 0) screenshake--;
  }

  // ---------- Draw helpers ----------
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSlash(s) {
    const p = s.life / s.max;                 // 1 → 0
    const prog = 1 - p;                       // 0 → 1
    const ease = 1 - Math.pow(1 - prog, 2.2); // snappy start, settles at the end
    const dir = s.dir || 1;
    const anti = dir < 0;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    const r = s.reach * (0.86 + 0.14 * ease);
    const inner = r * (s.fin ? 0.5 : 0.62);

    // faint ghost of the whole swing so the arc still reads
    ctx.globalAlpha = Math.max(0, p * 0.22);
    ctx.strokeStyle = s.fin ? 'rgba(255, 120, 80, 1)' : 'rgba(255, 145, 120, 1)';
    ctx.lineWidth = s.fin ? 9 : 6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.98, dir > 0 ? -s.half : s.half, dir > 0 ? s.half : -s.half, anti);
    ctx.stroke();

    // swept sector: from the start of the swing to where the blade is now
    const a0 = dir > 0 ? -s.half : s.half;
    const a1 = a0 + dir * 2 * s.half * ease;

    ctx.globalAlpha = Math.min(1, p * 1.5 + 0.2);
    const grad = ctx.createRadialGradient(0, 0, inner, 0, 0, r);
    grad.addColorStop(0, 'rgba(255, 215, 195, 0)');
    grad.addColorStop(0.55, s.fin ? 'rgba(255, 105, 65, 0.46)' : 'rgba(255, 210, 188, 0.38)');
    grad.addColorStop(0.88, 'rgba(255, 235, 220, 0.82)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.96)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1, anti);
    ctx.arc(0, 0, inner, a1, a0, !anti);
    ctx.closePath();
    ctx.fill();

    // bright rim along the swept edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = s.fin ? 4 : 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1, anti);
    ctx.stroke();

    // hot leading segment right at the blade tip
    const leadLen = Math.min(Math.abs(a1 - a0), s.fin ? 0.9 : 0.5);
    ctx.globalAlpha = Math.min(1, p * 2.2 + 0.2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = s.fin ? 6 : 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, a1 - dir * leadLen, a1, anti);
    ctx.stroke();
    // spark at the tip
    ctx.fillStyle = '#fff3ea';
    ctx.beginPath();
    ctx.arc(Math.cos(a1) * r, Math.sin(a1) * r, s.fin ? 4.2 : 3, 0, TAU);
    ctx.fill();

    if (s.fin) {
      ctx.strokeStyle = 'rgba(230, 57, 70, 0.8)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.86, a0, a1, anti);
      ctx.stroke();
      if (s.odm) {
        ctx.strokeStyle = 'rgba(255, 138, 112, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, a1 - dir * 1.6, a1, anti);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawAfterimage(a) {
    const p = a.life / a.max;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.globalAlpha = p * 0.42;
    ctx.fillStyle = a.color;
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = a.color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.save();
    ctx.rotate(a.aim);
    ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(36, -5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(36, 5); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawScout() {
    const x = player.x, y = player.y, a = player.aim;
    const sliding = player.slideTime > 0;
    const dashing = player.dashTime > 0;
    const blinking = player.invincible > 0 && !sliding && !dashing && !player.zip && Math.floor(Date.now() / 90) % 2 === 0;
    if (blinking) ctx.globalAlpha = 0.45;

    ctx.save();
    ctx.translate(x, y);
    if (sliding) ctx.scale(1.14, 0.84);

    // aura
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
    aura.addColorStop(0, dashing || player.zip ? 'rgba(255, 130, 100, 0.3)' : 'rgba(230, 90, 60, 0.2)');
    aura.addColorStop(1, 'rgba(120, 190, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, TAU); ctx.fill();

    // fluttering green cloak (behind)
    ctx.save();
    ctx.rotate(a + Math.PI);
    const flap = Math.sin(frame * 0.35) * 4 + (player.swingT > 0 ? 5 : 0) + (sliding ? 4 : 0);
    ctx.fillStyle = '#3e6b2c';
    ctx.strokeStyle = '#1f3a16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -9);
    ctx.quadraticCurveTo(18, -14 + flap, 32 + Math.abs(flap), -6);
    ctx.quadraticCurveTo(23, 0, 32 - Math.abs(flap), 8);
    ctx.quadraticCurveTo(16, 13 + flap, 4, 9);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // twin blades + ODM blade boxes — they sweep across with every slash
    ctx.save();
    ctx.rotate(a);
    let swingAng = 0, swingReach = 0;
    if (player.swingT > 0) {
      const dur = player.swingFin ? 19 : 15;
      const sp = 1 - player.swingT / dur;                 // 0 → 1 through the swing
      const se = 1 - Math.pow(1 - Math.min(1, sp * 1.35), 2.4);
      const span = (player.swingFin ? 1.3 : 0.85) * (player.swingDir || 1);
      swingAng = span * (se * 2 - 1);                      // sweeps from one side to the other
      swingReach = Math.sin(Math.min(1, sp) * Math.PI) * (player.swingFin ? 9 : 5);
    }
    ctx.rotate(swingAng * 0.78);
    const thrust = swingReach + (sliding ? 2 : 0);
    for (const side of [-1, 1]) {
      // blade box
      ctx.fillStyle = '#5d6672';
      roundRect(2, side * 10 - 3, 12, 6, 2); ctx.fill();
      // blade
      ctx.strokeStyle = '#c9d6e4';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, side * 10 + side * 1.2); ctx.lineTo(42 + thrust, side * 6); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(17, side * 9.4); ctx.lineTo(44 + thrust, side * 5.2); ctx.stroke();
      // grip
      ctx.strokeStyle = '#5b3a22';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(2, side * 11); ctx.lineTo(8, side * 10.6); ctx.stroke();
    }
    ctx.restore();

    // red scarf
    ctx.fillStyle = '#c0392b';
    ctx.strokeStyle = '#701c15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-1, 0, 11, 9, a, 0, TAU);
    ctx.fill(); ctx.stroke();

    // green corps jacket
    ctx.fillStyle = '#5d8f3f';
    ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#233d17'; ctx.lineWidth = 2; ctx.stroke();
    // harness straps
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(5, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 5); ctx.lineTo(5, -5); ctx.stroke();

    // head with messy black hair
    ctx.fillStyle = '#f2cfa8';
    ctx.beginPath(); ctx.arc(Math.cos(a) * 3, Math.sin(a) * 3, 6.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#15161c';
    ctx.beginPath();
    ctx.arc(Math.cos(a - Math.PI) * 2 - 0.5, Math.sin(a - Math.PI) * 2, 6.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#101c15';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 6.5 + 1.2, Math.sin(a) * 6.5, 1.5, 0, TAU);
    ctx.fill();

    // invincibility ring
    if (player.invincible > 0) {
      ctx.rotate(frame * 0.05);
      ctx.strokeStyle = player.zip ? 'rgba(255, 196, 120, 0.92)' : 'rgba(255, 138, 112, 0.88)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 7]);
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawTitan(z) {
    const ang = Math.atan2(player.y - z.y, player.x - z.x);
    const r = z.radius;
    const flashing = z.flash > 0;
    ctx.save();
    ctx.translate(z.x, z.y);

    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(0, r * 0.74, r * 0.95, r * 0.42, 0, 0, TAU); ctx.fill();

    // reaching arms
    ctx.save();
    ctx.rotate(ang);
    ctx.strokeStyle = flashing ? '#ffffff' : (z.kind === 'brute' ? '#9c4a3f' : '#c98d6a');
    ctx.lineWidth = Math.max(3.2, r * 0.3);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.55);
    ctx.lineTo(r * (1.22 + Math.sin(z.wobble) * 0.08), -r * 0.34 + Math.sin(z.wobble) * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.35, r * 0.55);
    ctx.lineTo(r * (1.22 - Math.sin(z.wobble) * 0.08), r * 0.34 - Math.sin(z.wobble) * 2);
    ctx.stroke();
    ctx.restore();

    // body
    ctx.fillStyle = flashing ? '#ffffff' : z.body;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = flashing ? '#ffffff' : 'rgba(20, 12, 12, 0.85)';
    ctx.lineWidth = z.kind === 'brute' ? 3.4 : 2.4;
    ctx.stroke();
    if (z.kind === 'brute') {
      ctx.strokeStyle = 'rgba(255, 240, 220, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, TAU); ctx.stroke();
    }

    // glowing eyes facing the player
    const ex = Math.cos(ang) * r * 0.5, ey = Math.sin(ang) * r * 0.5;
    const px = -Math.sin(ang) * r * 0.34, py = Math.cos(ang) * r * 0.34;
    ctx.fillStyle = z.kind === 'runner' ? '#ffd23f' : '#ffb347';
    ctx.beginPath(); ctx.arc(ex + px, ey + py, Math.max(2, r * 0.17), 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(ex - px, ey - py, Math.max(2, r * 0.17), 0, TAU); ctx.fill();

    // HP pips for brutes
    if (z.maxHp > 1) {
      for (let i = 0; i < z.maxHp; i++) {
        ctx.fillStyle = i < z.hp ? '#ffcf5c' : 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.arc(-r * 0.6 + i * (r * 0.6), -r - 8, 2.4, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawCrosshair() {
    const x = mouse.x, y = mouse.y;
    const pulse = Math.max(0, 1 - player.slashCd / 20);
    const zipReady = player.zipCd <= 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(frame * 0.02);
    ctx.strokeStyle = 'rgba(255, 240, 225, 0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 12 - pulse * 2.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = zipReady ? '#ff8a70' : 'rgba(230, 57, 70, 0.95)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(22, 0); ctx.stroke();
    }
    ctx.fillStyle = '#ff5a4f';
    ctx.beginPath(); ctx.arc(0, 0, 2.6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawAbility(x, y, w, label, cd, cdMax) {
    const ready = cd <= 0;
    ctx.save();
    ctx.fillStyle = 'rgba(24, 6, 9, 0.82)';
    roundRect(x, y, w, 28, 8); ctx.fill();
    if (!ready) {
      ctx.save();
      roundRect(x, y, w, 28, 8); ctx.clip();
      ctx.fillStyle = 'rgba(255, 96, 68, 0.26)';
      ctx.fillRect(x, y, w * (1 - cd / cdMax), 28);
      ctx.restore();
    }
    ctx.strokeStyle = ready ? '#ff7a5c' : 'rgba(150, 95, 90, 0.65)';
    ctx.lineWidth = 2;
    roundRect(x, y, w, 28, 8); ctx.stroke();
    ctx.font = '600 10.5px Oswald, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ready ? '#ffe6da' : 'rgba(205, 170, 165, 0.6)';
    ctx.fillText(label, x + 9, y + 14.5);
    ctx.restore();
  }

  function drawSpeedLines() {
    let dx = 0, dy = 0, active = false;
    if (player.dashTime > 0) { dx = player.dashVx; dy = player.dashVy; active = true; }
    else if (player.zip) { dx = player.zip.ex - player.zip.sx; dy = player.zip.ey - player.zip.sy; active = true; }
    else if (player.slideTime > 0) { dx = player.slideVx; dy = player.slideVy; active = true; }
    if (!active) return;
    const d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    const nx = -dy, ny = dx;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const off = (Math.random() - 0.5) * 86;
      const along = 18 + Math.random() * 64;
      const len = 16 + Math.random() * 30;
      const sx = player.x + dx * along + nx * off;
      const sy = player.y + dy * along + ny * off;
      ctx.strokeStyle = player.slideTime > 0 ? 'rgba(255, 205, 175, 0.42)' : 'rgba(255, 135, 110, 0.45)';
      ctx.lineWidth = 1.2 + Math.random() * 1.4;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - dx * len, sy - dy * len); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Draw ----------
  function draw() {
    ctx.save();
    if (screenshake > 0) {
      ctx.translate((Math.random() - 0.5) * screenshake, (Math.random() - 0.5) * screenshake);
    }

    // dark stone courtyard
    ctx.fillStyle = '#1a0708';
    ctx.fillRect(-34, -34, width + 68, height + 68);
    const step = 56;
    for (let x = -step; x < width + step; x += step) {
      for (let y = -step; y < height + step; y += step) {
        const odd = (Math.floor(x / step) + Math.floor(y / step)) % 2 === 0;
        ctx.fillStyle = odd ? 'rgba(74, 20, 22, 0.6)' : 'rgba(40, 10, 13, 0.6)';
        ctx.fillRect(x, y, step - 2, step - 2);
      }
    }
    ctx.strokeStyle = 'rgba(255, 110, 90, 0.13)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
    for (let y = 0; y < height; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }

    // faint wings-of-freedom-style emblem watermark (original shapes)
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = '#ff9a80';
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(dir * 20, -40 + i * 26);
        ctx.quadraticCurveTo(dir * (70 + i * 14), -64 + i * 30, dir * (104 + i * 12), -96 + i * 44);
        ctx.quadraticCurveTo(dir * (58 + i * 10), -44 + i * 26, dir * 20, -14 + i * 26);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();

    // body-red vignette + arena border
    const vig = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.32, width / 2, height / 2, Math.max(width, height) * 0.75);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.75, 'rgba(22, 4, 4, 0.55)');
    vig.addColorStop(1, 'rgba(74, 8, 8, 0.94)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(255, 90, 70, 0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    // ground blood splats
    for (const sp of splats) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.rot);
      ctx.globalAlpha = Math.max(0, sp.life / sp.max) * 0.5;
      ctx.fillStyle = '#6e120e';
      ctx.beginPath(); ctx.ellipse(0, 0, sp.r, sp.r * 0.62, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#9c1f17';
      ctx.beginPath(); ctx.ellipse(sp.r * 0.5, sp.r * 0.25, sp.r * 0.4, sp.r * 0.25, 0.4, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // expanding rings
    for (const r of rings) {
      ctx.globalAlpha = Math.max(0, r.life / r.max);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // blade slash arcs
    for (const s of slashes) drawSlash(s);

    // soft puffs (steam / gas / dust) under the fighters
    for (const p of particles) {
      if (p.kind !== 'puff') continue;
      const a = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color + (a * 0.32).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - a * 0.6), 0, TAU); ctx.fill();
    }

    // afterimages
    for (const a of afterimages) drawAfterimage(a);

    // ODM grapple cable
    if (player.zip) {
      const zp = player.zip;
      const tx = zp.ax, ty = zp.ay;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 226, 214, 0.92)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 120, 90, 0.5)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(tx, ty); ctx.stroke();
      // hook anchor diamond
      ctx.translate(tx, ty);
      ctx.rotate(frame * 0.2);
      ctx.fillStyle = zp.target ? '#ffb38a' : '#ffe2d6';
      ctx.strokeStyle = '#1a1208';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -8); ctx.lineTo(8, 0); ctx.lineTo(0, 8); ctx.lineTo(-8, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      // lock-on marker on the target
      if (zp.target) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 90, 79, 0.9)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.arc(zp.target.x, zp.target.y, zp.target.radius + 9, 0, TAU); ctx.stroke();
        ctx.restore();
      }
    }

    // speed lines while moving fast
    if (playing) drawSpeedLines();

    // titans
    for (const z of titans) drawTitan(z);

    // hero
    if (!playing) player.aim = -Math.PI / 2;
    drawScout();

    // chunky particles (blood, body chunks)
    for (const p of particles) {
      if (p.kind === 'puff') continue;
      const a = Math.max(0, Math.min(1, p.life / (p.max * 0.5)));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // floating text popups
    for (const p of popups) {
      const a = Math.min(1, p.life / (p.max * 0.45));
      const size = Math.round(14 * p.scale);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '700 ' + size + 'px Oswald, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    // wave banner + cinematic letterbox bars
    if (waveBanner > 0 && playing && respawnTimer <= 0) {
      const alpha = Math.min(1, waveBanner / 22);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fs = Math.max(30, Math.min(46, width * 0.08));
      ctx.font = '900 ' + fs + 'px "Cinzel Decorative", Georgia, serif';
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillText('WAVE ' + wave, width / 2 + 3, height * 0.2 + 3);
      ctx.fillStyle = '#ffe6da';
      ctx.fillText('WAVE ' + wave, width / 2, height * 0.2);
      const sub = wave === 1 ? 'TITANS ARE HERE - BLADES OUT.' : 'SINSO_SASOGAYO — HOLD THE LINE';
      ctx.font = '600 12px Oswald, "Segoe UI", sans-serif';
      ctx.fillStyle = '#ff8a5c';
      ctx.fillText(sub, width / 2, height * 0.2 + fs * 0.72);
      ctx.strokeStyle = 'rgba(255, 90, 70, 0.95)';
      ctx.lineWidth = 3;
      const lw = Math.min(200, width * 0.25);
      ctx.beginPath(); ctx.moveTo(width / 2 - fs * 2.1 - lw, height * 0.2 + 4); ctx.lineTo(width / 2 - fs * 2.3, height * 0.2 + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(width / 2 + fs * 2.3, height * 0.2 + 4); ctx.lineTo(width / 2 + fs * 2.1 + lw, height * 0.2 + 4); ctx.stroke();
      ctx.restore();
    }
    if (waveBanner > 0 && playing) {
      const barH = waveBanner > 70 ? (100 - waveBanner) * 0.85 : Math.min(25, waveBanner);
      if (barH > 0.5) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, barH);
        ctx.fillRect(0, height - barH, width, barH);
        ctx.fillStyle = 'rgba(255, 90, 70, 0.65)';
        ctx.fillRect(0, barH - 1, width, 1);
        ctx.fillRect(0, height - barH, width, 1);
      }
    }

    // damage / wave flashes
    if (hurtFlash > 0) {
      ctx.fillStyle = 'rgba(255, 60, 45, ' + ((hurtFlash / 20) * 0.45).toFixed(3) + ')';
      ctx.fillRect(0, 0, width, height);
    }
    if (waveFlash > 0) {
      ctx.fillStyle = 'rgba(255, 90, 70, ' + ((waveFlash / 15) * 0.24).toFixed(3) + ')';
      ctx.fillRect(0, 0, width, height);
    }
    if (slowmo > 0) {
      ctx.fillStyle = 'rgba(155, 220, 255, 0.055)';
      ctx.fillRect(0, 0, width, height);
    }

    // ability badges (dash / slide / grapple cooldowns)
    if (playing && respawnTimer <= 0) {
      const w = Math.max(64, Math.min(104, (width - 32 - 16) / 3));
      const by = height - 42;
      // lives (3 hearts)
      ctx.save();
      ctx.font = '700 19px "Segoe UI Symbol", "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      for (let i = 0; i < player.maxHp; i++) {
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillText('♥', 18 + i * 23, by - 12);
        ctx.fillStyle = i < player.hp ? '#ff5a4f' : 'rgba(120, 130, 140, 0.45)';
        ctx.fillText('♥', 16.5 + i * 23, by - 13.5);
      }
      ctx.restore();
      drawAbility(16, by, w, 'SHIFT · DASH', player.dashCd, 46);
      drawAbility(16 + (w + 8), by, w, 'C · SLIDE', player.slideCd, 36);
      drawAbility(16 + (w + 8) * 2, by, w, 'E · GRAPPLE', player.zipCd, 78);
    }

    // crosshair on top
    if (playing && respawnTimer <= 0) drawCrosshair();

    ctx.restore();
  }

  function loop() {
    if (hitstop > 0) {
      hitstop--;
      draw();
      requestAnimationFrame(loop);
      return;
    }
    if (slowmo > 0) {
      slowmo--;
      if (slowmo % 2 === 0) update();
    } else {
      update();
    }
    draw();
    requestAnimationFrame(loop);
  }

  window.startGame = resetGame;
  window.restartGame = resetGame;

  // Show the START GAME screen first; the game begins when the player clicks START.
  resetGame();
  playing = false;
  respawnTimer = 0;
  waveBanner = 0;
  hitstop = 0;
  slowmo = 0;
  overlay.classList.add('hidden');
  startScreen.classList.remove('hidden');
  loop();
}

// 10. Background Music (on / off toggle)
function initMusic() {
  const music = document.getElementById('bgMusic');
  const btn = document.getElementById('musicBtn');
  if (!music || !btn) return;

  music.volume = 0.55;
  let wantedOn = false;

  function render() {
    btn.textContent = wantedOn ? '🎵 Music: ON' : '🎵 Music: OFF';
    btn.classList.toggle('on', wantedOn);
    btn.setAttribute('aria-pressed', wantedOn ? 'true' : 'false');
  }

  btn.addEventListener('click', () => {
    if (!wantedOn) {
      wantedOn = true;
      music.play().catch(() => {
        // If the browser blocks playback, fall back to OFF
        wantedOn = false;
        render();
      });
    } else {
      wantedOn = false;
      music.pause();
    }
    render();
  });

  music.addEventListener('error', () => {
    wantedOn = false;
    render();
  });

  render();
}

// 11. Blade "Slice" Sound Effect (shared by buttons, avatar, cards, scouts & the game)
let sliceCtx = null;
let sliceNoise = null;
let sliceUnlocked = false;

function unlockSliceAudio() {
  sliceUnlocked = true;
  if (!sliceCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      try { sliceCtx = new AC(); } catch (err) { sliceCtx = null; }
    }
  }
  if (sliceCtx && sliceCtx.state === 'suspended') {
    sliceCtx.resume().catch(() => {});
  }
}
window.addEventListener('pointerdown', unlockSliceAudio, { capture: true });
window.addEventListener('keydown', unlockSliceAudio, { capture: true });

/**
 * Play a short anime sword-slice "shing": a sweeping noise swoosh
 * layered with a rising metallic ring.
 * @param {number} volume 0..1
 * @param {number} pitch  frequency multiplier
 */
function playSlice(volume = 0.5, pitch = 1) {
  if (window.sfxMuted) return;
  if (!sliceCtx) {
    if (!sliceUnlocked) return;
    unlockSliceAudio();
  }
  if (!sliceCtx) return;
  if (sliceCtx.state === 'suspended') sliceCtx.resume().catch(() => {});

  const ctx = sliceCtx;
  const now = ctx.currentTime;
  const dur = 0.3;
  const sr = ctx.sampleRate;

  // Reusable noise buffer for the swoosh
  if (!sliceNoise || sliceNoise.sampleRate !== sr) {
    const len = Math.floor(sr * 0.32);
    sliceNoise = ctx.createBuffer(1, len, sr);
    const data = sliceNoise.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 1.6);
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }

  // 1) Sweeping noise swoosh
  const src = ctx.createBufferSource();
  src.buffer = sliceNoise;
  src.playbackRate.value = Math.max(0.6, Math.min(1.8, pitch));

  const swooshFilter = ctx.createBiquadFilter();
  swooshFilter.type = 'bandpass';
  swooshFilter.Q.value = 1.1;
  swooshFilter.frequency.setValueAtTime(1300 * pitch, now);
  swooshFilter.frequency.exponentialRampToValueAtTime(6800 * pitch, now + 0.11);
  swooshFilter.frequency.exponentialRampToValueAtTime(1500 * pitch, now + dur);

  const swooshGain = ctx.createGain();
  swooshGain.gain.setValueAtTime(0.0001, now);
  swooshGain.gain.exponentialRampToValueAtTime(0.5 * volume, now + 0.035);
  swooshGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  src.connect(swooshFilter);
  swooshFilter.connect(swooshGain);
  swooshGain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.32);

  // 2) Bright metallic "shing"
  const ring = ctx.createOscillator();
  ring.type = 'triangle';
  ring.frequency.setValueAtTime(2300 * pitch, now);
  ring.frequency.exponentialRampToValueAtTime(5600 * pitch, now + 0.07);
  ring.frequency.exponentialRampToValueAtTime(3300 * pitch, now + dur * 0.9);

  const ringFilter = ctx.createBiquadFilter();
  ringFilter.type = 'highpass';
  ringFilter.frequency.value = 1700;

  const ringGain = ctx.createGain();
  ringGain.gain.setValueAtTime(0.0001, now);
  ringGain.gain.exponentialRampToValueAtTime(0.2 * volume, now + 0.02);
  ringGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.95);

  ring.connect(ringFilter);
  ringFilter.connect(ringGain);
  ringGain.connect(ctx.destination);
  ring.start(now);
  ring.stop(now + dur);

  // 3) Tiny sparkle tick
  const tick = ctx.createOscillator();
  tick.type = 'sine';
  tick.frequency.setValueAtTime(5200 * pitch, now + 0.04);
  tick.frequency.exponentialRampToValueAtTime(7600 * pitch, now + 0.12);
  const tickGain = ctx.createGain();
  tickGain.gain.setValueAtTime(0.0001, now);
  tickGain.gain.exponentialRampToValueAtTime(0.07 * volume, now + 0.05);
  tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  tick.connect(tickGain);
  tickGain.connect(ctx.destination);
  tick.start(now + 0.04);
  tick.stop(now + 0.18);
}

function initSliceSounds() {
  window.sfxMuted = false;
  const sfxBtn = document.getElementById('sfxBtn');

  function render() {
    if (!sfxBtn) return;
    sfxBtn.textContent = window.sfxMuted ? '⚔ SFX: OFF' : '⚔ SFX: ON';
    sfxBtn.classList.toggle('off', window.sfxMuted);
    sfxBtn.setAttribute('aria-pressed', window.sfxMuted ? 'false' : 'true');
  }

  if (sfxBtn) {
    sfxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.sfxMuted = !window.sfxMuted;
      render();
      if (!window.sfxMuted) playSlice(0.62, 1.05);
    });
  }

  // Every button, link, card, countdown tile, letter and avatar gets the slice SFX
  document.addEventListener('pointerdown', (e) => {
    if (window.sfxMuted) return;
    if (e.target.closest('#sfxBtn, input, textarea, select')) return;
    const clickable = e.target.closest('button, a, .avatar-svg-wrap, .logo, .fav-card, .proj-card, .help-card, .time-box, .letter');
    playSlice(
      clickable ? 0.58 : 0.34,
      clickable ? 1.05 : 0.85 + Math.random() * 0.35
    );
  });

  // Keyboard-activated buttons / links (Enter or Space) also slice
  document.addEventListener('click', (e) => {
    if (window.sfxMuted || e.detail !== 0) return;
    if (e.target.closest('#sfxBtn, input, textarea, select')) return;
    playSlice(0.56, 1.05);
  });

  render();
}

// 12. Opening Intro Curtain (AOT-style title card)
function initIntro() {
  const intro = document.getElementById('intro');
  if (!intro) {
    document.body.classList.remove('intro-open');
    return;
  }

  let closed = false;
  let autoTimer = null;
  function closeIntro() {
    if (closed) return;
    closed = true;
    clearTimeout(autoTimer);
    intro.classList.add('done');
    document.body.classList.remove('intro-open');
    setTimeout(() => { intro.style.display = 'none'; }, 1000);
  }

  const skip = document.getElementById('introSkip');
  if (skip) skip.addEventListener('click', (e) => { e.stopPropagation(); closeIntro(); });
  intro.addEventListener('click', closeIntro);
  window.addEventListener('keydown', (e) => {
    if (closed) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault();
      closeIntro();
    }
  });

  // Gently lifts on its own if the visitor just wants to look around
  autoTimer = setTimeout(closeIntro, 6500);
}

// 13. Social / bio cards (Discord click-to-copy)
function initSocials() {
  const discord = document.getElementById('copyDiscord');
  const status = document.getElementById('socialStatus');
  if (!discord) return;

  const handle = discord.dataset.handle || 'notrareninjaray';

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (err) { /* fall through */ }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  discord.addEventListener('click', async () => {
    const ok = await copyText(handle);
    discord.classList.add('copied');
    const hint = discord.querySelector('.social-hint');
    if (hint) hint.textContent = ok ? 'copied ✓' : handle;
    if (status) {
      status.textContent = ok
        ? `Discord username copied: ${handle}`
        : `My Discord: ${handle}`;
    }
    clearTimeout(initSocials._t);
    initSocials._t = setTimeout(() => {
      discord.classList.remove('copied');
      if (hint) hint.textContent = 'click to copy';
      if (status) status.textContent = '';
    }, 2600);
  });
}