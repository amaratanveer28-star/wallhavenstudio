// Ye file abstract art wallpapers banati hai (SVG se, koi image file nahi chahiye)
const STY = ["Light", "Dark", "Aesthetic", "Colorful", "Artistic", "Games", "Space", "Cool", "Cute", "Travel", "Nature", "Autumn", "Supercars"];
const rng = s => () => {
  s |= 0;
  s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296
};
const hs = (h, s, l, a = 1) => `hsla(${h%360},${s}%,${l}%,${a})`;
const bg = (a, b, d = '0') => `<defs><linearGradient id="g" x1="0" y1="0" x2="${d==='d'?1:0}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="22"/></filter></defs><rect width="640" height="400" fill="url(#g)"/>`;
const hills = (r, h, n, l0) => {
  let s = '';
  for (let k = 0; k < n; k++) {
    let y = 190 + k * 55,
      p = `M0 400 L0 ${y}`;
    for (let x = 0; x <= 640; x += 80) p += ` L${x} ${y-r()*90}`;
    s += `<path d="${p} L640 400Z" fill="${hs(h+k*8,35,l0-k*7)}"/>`
  }
  return s
};
const stars = (r, n) => {
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${r()*640}" cy="${r()*400}" r="${r()*1.6+.3}" fill="#fff" opacity="${r()*.8+.2}"/>`;
  return s
};
const blobs = (r, h, n, l, a, blur) => {
  let s = '<g' + (blur ? ' filter="url(#b)"' : '') + '>';
  for (let i = 0; i < n; i++) s += `<circle cx="${r()*640}" cy="${r()*400}" r="${40+r()*110}" fill="${hs(h+r()*90,85,l,a)}"/>`;
  return s + '</g>'
};
const GEN = {
  Nature: r => {
    const h = 90 + r() * 110;
    return bg(hs(h + 60, 60, 78), hs(h, 50, 45)) + `<circle cx="${100+r()*440}" cy="110" r="45" fill="#fff6c9" opacity=".9"/>` + hills(r, h, 4, 38)
  },
  Space: r => {
    const h = r() * 360;
    return bg('#05030f', '#120a2a') + blobs(r, h, 6, 55, .55, 1) + stars(r, 110)
  },
  Aesthetic: r => {
    const h = r() * 360;
    return bg(hs(h, 80, 86), hs(h + 60, 80, 78), 'd') + blobs(r, h, 6, 70, .8, 1)
  },
  Dark: r => {
    const h = r() * 360;
    let s = bg('#07060c', '#15101f') + '<g fill="none" stroke-width="3">';
    for (let i = 0; i < 7; i++) s += `<circle cx="${r()*640}" cy="${r()*400}" r="${30+r()*120}" stroke="${hs(h+i*25,95,60,.7)}"/>`;
    return s + '</g>'
  },
  Colorful: r => {
    const h = r() * 360;
    let s = bg(hs(h, 90, 60), hs(h + 120, 90, 55), 'd');
    for (let i = 0; i < 7; i++) s += `<path d="M0 ${i*70-40} Q320 ${i*70+r()*120-40} 640 ${i*70-60} V${i*70+10} Q320 ${i*70+80} 0 ${i*70+40}Z" fill="${hs(h+i*40,90,60,.55)}"/>`;
    return s
  },
  Artistic: r => {
    const h = r() * 360;
    return bg(hs(h, 30, 92), hs(h + 40, 40, 85)) + blobs(r, h, 9, 55, .55, 0)
  },
  Games: r => {
    const h = r() * 360;
    let s = bg('#0b1020', '#1b1040');
    for (let x = 0; x < 640; x += 32)
      for (let y = 0; y < 400; y += 32)
        if (r() > .72) s += `<rect x="${x+3}" y="${y+3}" width="26" height="26" rx="4" fill="${hs(h+r()*120,90,58)}"/>`;
    return s
  },
  Cool: r => {
    const h = 180 + r() * 60;
    let s = bg(hs(h, 70, 25), hs(h + 30, 80, 50), 'd');
    for (let i = 0; i < 14; i++) {
      const x = r() * 640,
        y = r() * 400,
        z = 50 + r() * 90;
      s += `<polygon points="${x},${y} ${x+z},${y+z/2} ${x+z/3},${y+z}" fill="${hs(h+r()*40,80,60,.4)}"/>`
    }
    return s
  },
  Cute: r => {
    const h = 300 + r() * 80;
    let s = bg(hs(h, 90, 90), hs(h + 40, 90, 84), 'd') + blobs(r, h, 5, 82, .9, 0);
    const x = 320,
      y = 200;
    return s + `<circle cx="${x}" cy="${y}" r="80" fill="${hs(h+20,90,95)}"/><circle cx="${x-28}" cy="${y-8}" r="8" fill="#3b2a4d"/><circle cx="${x+28}" cy="${y-8}" r="8" fill="#3b2a4d"/><path d="M${x-22} ${y+22} Q${x} ${y+42} ${x+22} ${y+22}" stroke="#3b2a4d" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${x-50}" cy="${y+16}" r="12" fill="#ff9db8" opacity=".7"/><circle cx="${x+50}" cy="${y+16}" r="12" fill="#ff9db8" opacity=".7"/>`
  },
  Travel: r => {
    const h = r() * 60 + 10;
    let s = bg(hs(h + 240, 60, 30), hs(h, 90, 62)) + `<circle cx="${r()*640}" cy="230" r="60" fill="${hs(h,100,75,.9)}"/>`;
    let x = 0;
    while (x < 640) {
      const w = 30 + r() * 40,
        hh = 60 + r() * 160;
      s += `<rect x="${x}" y="${400-hh}" width="${w}" height="${hh}" fill="${hs(h+240,40,12)}"/>`;
      for (let k = 0; k < 5; k++) s += `<rect x="${x+6+r()*(w-16)}" y="${400-hh+10+r()*(hh-20)}" width="4" height="6" fill="#ffd77a"/>`;
      x += w + 4
    }
    return s
  },
  Light: r => {
    const h = r() * 360;
    return bg('#fdfcff', hs(h, 60, 92), 'd') + blobs(r, h, 4, 80, .7, 1)
  },
  Autumn: r => {
    const h = 15 + r() * 30;
    let s = bg(hs(h + 10, 90, 78), hs(h, 80, 50)) + hills(r, h, 2, 30);
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 70 + r() * 20,
        y = 250 + r() * 100;
      s += `<rect x="${x}" y="${y}" width="8" height="${400-y}" fill="#3b2314"/><circle cx="${x+4}" cy="${y}" r="${30+r()*20}" fill="${hs(h+r()*25,90,50)}"/>`
    }
    return s
  },
  Supercars: r => {
    const h = 270 + r() * 80;
    let s = bg('#12012b', hs(h, 80, 35)) + `<circle cx="320" cy="215" r="90" fill="${hs(h+60,100,60)}"/><rect y="215" width="640" height="185" fill="#0d0220"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${320+(i-4)*12} 215 L${320+(i-4)*140} 400" stroke="${hs(h+60,100,60)}" stroke-width="2" opacity=".7"/><path d="M0 ${230+i*i*2.5} H640" stroke="${hs(h+60,100,60)}" stroke-width="2" opacity=".7"/>`;
    return s + `<rect x="270" y="300" width="100" height="22" rx="8" fill="#e8e0ff"/><rect x="290" y="282" width="60" height="22" rx="8" fill="#9aa8d6"/><circle cx="292" cy="324" r="11" fill="#111"/><circle cx="348" cy="324" r="11" fill="#111"/>`
  }
};
const A1 = "Aurora Neon Velvet Golden Silent Crystal Midnight Electric Wild Lunar Frozen Hidden Cosmic Misty Radiant Pixel Dream Royal Sunset Ocean".split(" ");
const A2 = {
  Light: "Glow Mist Bloom",
  Dark: "Rings Abyss Pulse",
  Aesthetic: "Haze Pastel Drift",
  Colorful: "Waves Ribbons Rush",
  Artistic: "Canvas Splash Blend",
  Games: "Arcade Quest Pixels",
  Space: "Nebula Galaxy Orbit",
  Cool: "Shards Prism Ice",
  Cute: "Buddy Smile Pal",
  Travel: "Skyline City Dusk",
  Nature: "Valley Peaks Horizon",
  Autumn: "Grove Leaves Harvest",
  Supercars: "Drive Outrun Chrome"
};
const TAGS = ["WIDE", "UHD", "MOBILE", "DUAL"];
const mk = (i) => {
  const r = rng(i * 977 + 13),
    c = STY[i % STY.length],
    w = A2[c].split(" "),
    t = ["WIDE"];
  if (r() > .3) t.push("UHD");
  if (r() > .5) t.push("MOBILE");
  if (r() > .6) t.push("DUAL");
  return {
    id: i,
    seed: i * 31 + 7,
    cat: "Abstract Art",
    style: c,
    name: A1[Math.floor(r() * A1.length)] + " " + w[Math.floor(r() * w.length)],
    tags: t,
    rate: +(3.5 + r() * 1.5).toFixed(1),
    dl: Math.floor(r() * 9000 + 200),
    order: i
  }
};