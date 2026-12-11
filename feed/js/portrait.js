// Генератор портретов в стиле графического комикса (SVG):
// чёрный контур, жёсткие тени без размытия, штриховка, рваный красный фон.
// Свет слева сверху. Кадры: "main" — карточка, "sus" — тройка подозреваемых,
// "thumb" — кружок в развязке.
(function () {
  "use strict";
  let uid = 0;
  const INK = "#0d0a0b";

  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const shade = (h, f) => hex(rgb(h).map((v) => (f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  function rng(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  const f1 = (v) => v.toFixed(1);

  const VIEW = { main: "-50 34 400 366", sus: "-14 44 328 356", thumb: "66 78 168 168" };

  function facePath(j, c) {
    return `M150 88 C196 88 211 124 211 166 C211 204 ${150 + j + 12} 232 ${150 + j} 244 C${150 + j - 14} ${c - 6} 164 ${c} 150 ${c} C136 ${c} ${150 - j + 14} ${c - 6} ${150 - j} 244 C${150 - j - 12} 232 89 204 89 166 C89 124 104 88 150 88Z`;
  }

  const HAIR = {
    short: {
      front: "M86 176 C80 140 84 112 96 96 L100 84 L110 90 L116 76 L126 84 L136 70 L146 80 L158 68 L166 80 L178 72 L184 86 L196 82 L198 96 C214 112 222 140 214 176 C210 152 205 133 195 121 C170 104 128 106 104 122 C95 133 90 154 86 176Z",
      crown: [168, 64], len: 70,
    },
    buzz: {
      front: "M90 164 C88 112 112 82 150 82 C188 82 212 112 210 164 C205 140 198 123 186 114 C162 104 138 104 114 114 C103 123 95 140 90 164Z",
      buzz: true,
    },
    receding: {
      front: "M89 180 C84 142 90 114 107 99 C101 122 99 150 101 180Z M211 180 C216 142 210 114 193 99 C199 122 201 150 199 180Z",
      crown: [150, 40], len: 150, thin: "M112 99 C128 86 172 86 188 99",
    },
    bob: {
      back: "M70 272 C60 178 78 78 150 72 C222 78 240 178 230 272 L214 266 L206 276 L196 268 L104 268 L94 276 L86 266Z",
      front: "M83 218 C72 126 104 76 152 76 C200 76 228 126 217 218 C212 172 203 138 185 116 C172 131 138 137 110 129 C97 151 88 184 83 218Z",
      crown: [128, 74], len: 170,
    },
    bun: {
      back: "M120 68 a30 25 0 1 0 60 0 a30 25 0 1 0 -60 0Z",
      front: "M88 174 C86 116 112 79 150 79 C188 79 214 116 212 174 C206 137 188 108 150 104 C112 108 94 137 88 174Z",
      crown: [150, 62], len: 130,
    },
  };

  // пряди — тонкие чернильные штрихи от макушки
  function strands(H, seed, col, n) {
    if (!H.crown) return "";
    const r = rng(seed * 97 + 13), [cx, cy] = H.crown;
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.05 + 0.9 * r()), L = H.len * (0.55 + 0.5 * r());
      const ex = cx + Math.cos(a) * L * 1.3 * (r() > 0.5 ? 1 : -1), ey = cy + Math.sin(a) * L;
      const sx = cx + (ex - cx) * 0.35, sy = cy + (ey - cy) * 0.35;
      const mx = (sx + ex) / 2 + (r() - 0.5) * 20, my = (sy + ey) / 2 - 6;
      d += `M${f1(sx)} ${f1(sy)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`;
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width=".9" stroke-linecap="round" opacity=".75"/>`;
  }

  // штриховка под 45° в прямоугольнике
  function hatch(x0, y0, x1, y1, step, w, op) {
    let d = "";
    const h = y1 - y0;
    for (let k = x0 - h; k < x1; k += step) d += `M${f1(k)} ${y1}L${f1(k + h)} ${y0}`;
    return `<path d="${d}" stroke="${INK}" stroke-width="${w || 0.8}" opacity="${op || 0.55}" fill="none"/>`;
  }

  // рваный красный фон с мазками кистью
  function background(id, seed) {
    const r = rng(seed * 31 + 7);
    let s = "";
    const cols = ["#8f1416", "#6e0d0f", "#a51c1c", "#3d0607", "#57090b"];
    for (let i = 0; i < 34; i++) {
      const x = -120 + r() * 560, y = r() * 440, len = 60 + r() * 220, w = 3 + r() * 22;
      s += `<path d="M${f1(x)} ${f1(y)} l${f1(len)} ${f1(-len * 0.62)} l${f1(w * 0.5)} ${f1(w)} l${f1(-len)} ${f1(len * 0.62)}Z" fill="${cols[i % cols.length]}" opacity="${(0.25 + r() * 0.45).toFixed(2)}"/>`;
    }
    return `<rect x="-100" y="0" width="500" height="420" fill="url(#${id}bg)"/>
      <g filter="url(#${id}rough)">${s}</g>
      <rect x="-100" y="0" width="500" height="420" filter="url(#${id}grunge)" opacity=".5"/>`;
  }

  function portrait(p, frame) {
    const id = "pt" + ++uid;
    frame = frame || "main";
    const f = !!p.female;
    const j = p.jaw || (f ? 35 : 42), c = p.chin || (f ? 255 : 262);
    const skin = mix(p.skin, "#d4846a", 0.22), s1 = mix(shade(skin, -0.3), "#7a2a24", 0.15), s2 = mix(shade(skin, -0.55), "#3a0e0e", 0.2), sl = shade(skin, 0.14);
    const hair = p.hair, hd = shade(hair, -0.45), hl = shade(hair, 0.2);
    const brow = p.browColor || shade(hair, -0.2);
    const cloth = shade(p.cloth || "#2b3134", -0.28);
    const lip = p.lip || mix(skin, "#8c4740", f ? 0.45 : 0.22);
    const iris = p.iris || "#4a3a2c";
    const H = HAIR[p.hairStyle] || HAIR.short;
    const face = facePath(j, c);
    const age = p.age || 30;
    const ey = 170, lx = p.look || 0;
    const bt = p.browTilt || 0, bw = p.brow || 1;
    const my = f ? 226 : 228, mw = p.mouthW || (f ? 16 : 18), sm = (p.smile || 0) * 2.5;
    const nw = f ? j - 5 : j - 1;
    const sc = p.stubbleColor || hd;
    const beard = `M${150 - j - 8} 196 C${150 - j - 4} 236 ${150 - j + 10} 254 150 ${c + 4} C${150 + j - 10} 254 ${150 + j + 4} 236 ${150 + j + 8} 196 C${150 + j - 4} 222 172 238 150 236 C128 238 ${150 - j + 4} 222 ${150 - j - 8} 196Z M128 ${my - 4} Q150 ${my - 18} 172 ${my - 4} Q150 ${my - 8} 128 ${my - 4}Z`;
    // линия тени на лице (терминатор): всё правее — в тени
    const termin = `M172 86 C192 110 198 140 191 166 C186 190 197 212 ${150 + j - 3} 238 C${150 + j - 14} 252 168 ${c - 2} 152 ${c + 6} L280 ${c + 30} L280 60Z`;

    const defs = `
<defs>
  <radialGradient id="${id}bg" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#7d1214"/><stop offset=".6" stop-color="#4a0a0b"/><stop offset="1" stop-color="#1a0405"/></radialGradient>
  <linearGradient id="${id}cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cloth}"/><stop offset="1" stop-color="${shade(cloth, -0.35)}"/></linearGradient>
  <radialGradient id="${id}vg" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#0a0506" stop-opacity="0"/><stop offset="1" stop-color="#0a0506" stop-opacity=".8"/></radialGradient>
  <linearGradient id="${id}fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".6"/></linearGradient>
  <clipPath id="${id}f"><path d="${face}"/></clipPath>
  <clipPath id="${id}t"><path d="${termin}"/></clipPath>
  <clipPath id="${id}hc"><path d="${H.front}"/></clipPath>
  <clipPath id="${id}hb"><path d="${H.back || "M0 0"}"/></clipPath>
  <clipPath id="${id}nc"><path d="M${150 - nw} 214 L${150 - nw - 2} 304 Q150 320 ${150 + nw + 2} 304 L${150 + nw} 214Z"/></clipPath>
  <clipPath id="${id}e"><path d="M111 ${ey} Q124 ${ey - 9.5} 140 ${ey - 1} Q127 ${ey + 6} 111 ${ey}Z"/></clipPath>
  <filter id="${id}rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="${uid}"/><feDisplacementMap in="SourceGraphic" scale="18"/></filter>
  <filter id="${id}grunge" x="-100" y="0" width="500" height="420" filterUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="${uid + 3}"/>
    <feColorMatrix values="0 0 0 0 .02  0 0 0 0 0  0 0 0 0 0  0 0 0 2.6 -1.2"/>
  </filter>
  <filter id="${id}ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${uid + 9}"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>
  <filter id="${id}sp" x="-60" y="0" width="420" height="420" filterUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="${uid}"/>
    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 5 -2.2" result="n"/>
    <feFlood flood-color="${p.buzzColor || sc}"/><feComposite in2="n" operator="in"/>
  </filter>
  <mask id="${id}bm"><path d="${beard}" fill="#fff"/></mask>
  <mask id="${id}hm"><path d="${H.front}" fill="#fff"/></mask>
</defs>`;

    // --- одежда ---
    const T = "M-40 420 L-40 334 C-14 304 70 292 120 290 Q150 306 180 290 C230 292 314 304 340 334 L340 420Z";
    const cd = shade(cloth, -0.45), cll = shade(cloth, 0.14);
    const sh = p.shirt || p.blouse || "#cfd2cc";
    const ol = `stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"`;
    let cl = `<path d="${T}" fill="url(#${id}cl)"/>
      <path d="M196 292 C214 330 222 370 220 420 L340 420 L340 334 C320 310 260 296 196 292Z" fill="${cd}" opacity=".85"/>
      ${hatch(200, 300, 340, 420, 4.5, 0.9, 0.45)}
      <rect x="-60" y="320" width="420" height="100" fill="url(#${id}fd)"/>`;
    const collar = `<path d="M123 291 L139 317 L149 302Z M177 291 L161 317 L151 302Z" fill="${sh}" ${ol}/>`;
    const lapels = `<path d="M120 290 L141 348 L130 353 L96 304Z M180 290 L159 348 L170 353 L204 304Z" fill="${cll}" ${ol}/>
      <path d="M141 348 L148 420 M159 348 L152 420" stroke="${INK}" stroke-width="2" fill="none"/>`;
    switch (p.clothes) {
      case "tee":
        cl += `<path d="M118 290 Q150 312 182 290" fill="none" stroke="${INK}" stroke-width="2.4"/><path d="M121 296 Q150 316 179 296" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"/>
          <path d="M40 330 C70 352 80 380 76 420 M260 330 C230 352 220 380 224 420 M96 360 Q110 380 104 410" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".8"/>`;
        break;
      case "cardigan":
        cl += `<path d="M121 291 Q150 306 179 291 L160 340 Q150 352 140 340Z" fill="${sh}" ${ol}/>${collar}
          <path d="M120 291 L146 354 L148 420 M180 291 L154 354 L152 420" fill="none" stroke="${INK}" stroke-width="2.4"/>
          <circle cx="150" cy="368" r="3" fill="${cd}" ${ol}/><circle cx="150" cy="392" r="3" fill="${cd}" ${ol}/>
          <path d="M60 320 C66 350 64 380 60 420 M240 320 C234 350 236 380 240 420" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".6"/>`;
        if (p.brooch) cl += `<circle cx="192" cy="328" r="6" fill="#b08d4a" ${ol}/><circle cx="192" cy="328" r="2.6" fill="#7a1d1a"/>`;
        break;
      case "suit":
      case "coat":
      case "jacket":
        cl += `<path d="M120 290 Q150 306 180 290 L156 386 L144 386Z" fill="${sh}" ${ol}/>`;
        if (p.tie) cl += `<path d="M144 303 L156 303 L153 315 L147 315Z" fill="${shade(p.tie, -0.2)}" ${ol}/><path d="M147 315 L153 315 L159 366 L150 378 L141 366Z" fill="${p.tie}" ${ol}/>`;
        cl += collar + lapels;
        if (p.clothes === "coat") cl += `<path d="M200 346 h28" stroke="${INK}" stroke-width="2"/><path d="M208 333 v14" stroke="#2c4f7a" stroke-width="3.5" stroke-linecap="round"/><path d="M215 336 v11" stroke="#8b2f2a" stroke-width="3" stroke-linecap="round"/>`;
        if (p.necklace) cl += `<path d="M128 300 Q150 336 172 300" fill="none" stroke="#c4a25c" stroke-width="1.3"/><circle cx="150" cy="318" r="2.2" fill="#c4a25c" stroke="${INK}" stroke-width=".8"/>`;
        break;
      case "overall":
        cl += `<path d="M114 287 Q150 302 186 287 L190 303 Q150 320 110 303Z" fill="${shade(cloth, -0.2)}" ${ol}/>
          <path d="M150 311 V420" stroke="${INK}" stroke-width="2.4"/>
          <path d="M196 340 h34 v26 h-34z" fill="none" ${ol}/>`;
        break;
    }
    cl += `<path d="${T}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
    cl = `<g transform="translate(150 -14) scale(${f ? 0.94 : 1.04} 1) translate(-150 0)">${cl}</g>`;

    // --- глаз (левый; правый — зеркально) ---
    const eye = (dx, dark) => `
      <path d="M106 ${ey - 4} Q124 ${ey - 16} 144 ${ey - 6} Q126 ${ey - 9} 106 ${ey - 1}Z" fill="${dark ? s2 : s1}"/>
      <path d="M111 ${ey} Q124 ${ey - 9.5} 140 ${ey - 1} Q127 ${ey + 6} 111 ${ey}Z" fill="#e6ddd2"/>
      <g clip-path="url(#${id}e)">
        <circle cx="${126.5 + dx}" cy="${ey - 1.2}" r="6.3" fill="${iris}"/>
        <path d="M${120 + dx} ${ey - 3} a6.3 6.3 0 0 1 12.6 0" fill="${shade(iris, -0.4)}"/>
        <circle cx="${126.5 + dx}" cy="${ey - 1.2}" r="6.3" fill="none" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="${126.5 + dx}" cy="${ey - 1.2}" r="2.6" fill="${INK}"/>
        <circle cx="${124.4 + dx}" cy="${ey - 3.4}" r="1.4" fill="#fff"/>
        <path d="M108 ${ey - 6} Q126 ${ey - 1} 144 ${ey - 6} L144 ${ey - 12} L108 ${ey - 12}Z" fill="${s2}" opacity=".55"/>
      </g>
      <path d="M109.5 ${ey + 0.8} Q124 ${ey - 10.8} 141.5 ${ey - 1.5}" fill="none" stroke="${INK}" stroke-width="${f ? 3.2 : 2.7}" stroke-linecap="round"/>
      ${f ? `<path d="M135 ${ey - 5} l5 -3.5 M138 ${ey - 3} l5 -2" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>` : ""}
      <path d="M115 ${ey + 2.5} Q127 ${ey + 7} 139 ${ey + 0.5}" fill="none" stroke="${INK}" stroke-width=".9" opacity=".7"/>
      <path d="M112 ${ey - 8} Q125 ${ey - 16} 140 ${ey - 9}" fill="none" stroke="${INK}" stroke-width="1" opacity=".75"/>
      ${age >= 45 ? `<path d="M116 ${ey + 9} Q127 ${ey + 14} 137 ${ey + 8}" fill="none" stroke="${INK}" stroke-width=".8" opacity=".6"/><path d="M107 ${ey - 1} l-6 -2 M107 ${ey + 2} l-6 1" stroke="${INK}" stroke-width=".8" opacity=".6"/>` : ""}
      <path d="M106 ${ey - 17} Q122 ${ey - 29} 142 ${ey - 22 + bt} L141 ${ey - 22 + bt + 3.6 * bw} Q122 ${ey - 28 + 5 * bw} 107 ${ey - 16 + 2 * bw}Z" fill="${brow}" stroke="${INK}" stroke-width=".8"/>`;
    const eyeR = (dx) => `<g transform="translate(300 0) scale(-1 1)">${eye(dx, true)}</g>`;

    // --- морщины ---
    let lines = "";
    if (age >= 40) lines += `<path d="M137 203 Q127 214 130 231" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".55"/><path d="M163 203 Q173 214 170 231" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".7"/>`;
    if (age >= 55) lines += `<path d="M122 127 Q150 121 178 127 M128 137 Q150 132 172 137" fill="none" stroke="${INK}" stroke-width=".8" opacity=".45"/>
      <path d="M${150 - j + 6} 240 Q${150 - j + 12} 252 ${150 - j + 22} 255 M${150 + j - 6} 240 Q${150 + j - 12} 252 ${150 + j - 22} 255" fill="none" stroke="${INK}" stroke-width="1" opacity=".55"/>`;

    // --- щетина / усы ---
    const stub = p.stubble ? `<g clip-path="url(#${id}f)">
        <path d="${beard}" fill="${mix(sc, "#3e4c58", 0.35)}" opacity="${(p.stubbleOp || 0.3) * 0.7}"/>
        <rect x="-60" y="0" width="420" height="400" filter="url(#${id}sp)" mask="url(#${id}bm)"/></g>` : "";
    const mcol = p.mustacheColor || hair;
    const mus = p.mustache ? `<path d="M127 ${my - 1} Q137 ${my - 16} 150 ${my - 11} Q163 ${my - 16} 173 ${my - 1} Q163 ${my - 7} 150 ${my - 5} Q137 ${my - 7} 127 ${my - 1}Z" fill="${mcol}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M150 ${my - 11} Q160 ${my - 14} 172 ${my - 2} Q162 ${my - 7} 150 ${my - 5}Z" fill="${shade(mcol, -0.35)}"/>
        <path d="M134 ${my - 6} l4 -5 M140 ${my - 8} l3 -4 M160 ${my - 8} l-3 -4 M166 ${my - 6} l-4 -5" stroke="${INK}" stroke-width=".8" opacity=".6"/>` : "";

    // --- волосы ---
    let hairBack = "";
    if (H.back) hairBack = `<path d="${H.back}" fill="${hair}"/>
      <g clip-path="url(#${id}hb)"><path d="M168 40 L300 40 L300 300 L180 300 Q196 200 168 40Z" fill="${hd}" opacity=".8"/>${strands(H, uid + 5, INK, 26)}</g>
      <path d="${H.back}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    let hairFront;
    if (H.buzz) {
      hairFront = `<path d="${H.front}" fill="${hair}" opacity=".6"/>
        <rect x="-60" y="0" width="420" height="400" filter="url(#${id}sp)" mask="url(#${id}hm)"/>
        <path d="M90 164 C88 112 112 82 150 82 C188 82 212 112 210 164" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    } else {
      hairFront = `<path d="${H.front}" fill="${hair}"/>
        <g clip-path="url(#${id}hc)"><path d="M172 30 L300 30 L300 300 L188 300 Q206 180 172 30Z" fill="${hd}" opacity=".85"/>
          <path d="M100 70 Q130 90 120 130 L90 140Z" fill="${hl}" opacity=".35"/>${strands(H, uid, INK, 40)}</g>
        <path d="${H.front}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        ${H.thin ? `<path d="${H.thin}" fill="none" stroke="${hair}" stroke-width="4" opacity=".7"/>` : ""}`;
    }

    // --- очки ---
    let gl = "";
    if (p.glasses) {
      const r = p.glassesRound ? 13 : 7;
      gl = `<g fill="none" stroke="${p.glasses}" stroke-width="2.8">
        <rect x="104" y="${ey - 14}" width="43" height="29" rx="${r}" fill="#fff" fill-opacity=".06"/>
        <rect x="153" y="${ey - 14}" width="43" height="29" rx="${r}" fill="#fff" fill-opacity=".06"/>
        <path d="M147 ${ey - 3} Q150 ${ey - 7} 153 ${ey - 3} M104 ${ey - 6} L89 ${ey - 10} M196 ${ey - 6} L211 ${ey - 10}"/></g>
        <g fill="none" stroke="${INK}" stroke-width="1"><rect x="102.6" y="${ey - 15.4}" width="45.8" height="31.8" rx="${r + 1}"/><rect x="151.6" y="${ey - 15.4}" width="45.8" height="31.8" rx="${r + 1}"/></g>
        <path d="M112 ${ey - 8} L121 ${ey - 12} M161 ${ey - 8} L170 ${ey - 12}" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>`;
    }

    const extras =
      (p.scar ? `<path d="M116 ${ey - 31} L123 ${ey - 12}" stroke="${sl}" stroke-width="3" stroke-linecap="round"/><path d="M117.8 ${ey - 30} L124 ${ey - 13}" stroke="${INK}" stroke-width=".9"/>` : "") +
      (p.earrings ? `<circle cx="90" cy="195" r="3.4" fill="#c6a35e" stroke="${INK}" stroke-width=".9"/><circle cx="210" cy="195" r="3.4" fill="#8e7444" stroke="${INK}" stroke-width=".9"/>` : "");
    const tattoo = p.tattoo ? `<g fill="none" stroke="#1f2a2c" stroke-width="2.2" opacity=".85" stroke-linecap="round">
        <path d="M${150 + nw - 16} 258 q10 8 4 22 q-4 8 6 16"/><path d="M${150 + nw - 8} 262 q8 4 6 14"/><path d="M${150 + nw - 20} 280 l8 -3 l-2 8z"/></g>` : "";

    const lipUp = shade(lip, -0.25);

    return `<svg class="ptr" viewBox="${VIEW[frame]}" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}
${background(id, uid)}
<g filter="url(#${id}ink)">
  ${hairBack}
  <path d="M${150 - nw} 214 L${150 - nw - 2} 304 Q150 320 ${150 + nw + 2} 304 L${150 + nw} 214Z" fill="${skin}"/>
  <g clip-path="url(#${id}nc)">
    <path d="M${150 - nw - 4} 214 L${150 + nw + 4} 214 L${150 + nw + 4} 284 Q156 ${c + 22} ${150 - nw - 4} 252Z" fill="${s2}"/>
    <path d="M${150 + nw - 12} 214 L${150 + nw + 4} 214 L${150 + nw + 4} 320 L${150 + nw - 6} 320Z" fill="${s2}"/>
    ${hatch(150 - nw, 240, 150 + nw, 282, 4.5, 0.8, 0.5)}
    ${age >= 60 ? `<path d="M140 272 Q146 290 142 306 M160 272 Q154 290 158 306" stroke="${INK}" stroke-width="1" fill="none" opacity=".6"/>` : ""}
  </g>
  <path d="M${150 - nw} 214 L${150 - nw - 2} 304 M${150 + nw} 214 L${150 + nw + 2} 304" stroke="${INK}" stroke-width="2.2" fill="none"/>
  ${tattoo}
  ${cl}
  <ellipse cx="90" cy="177" rx="9.5" ry="17" fill="${skin}" stroke="${INK}" stroke-width="2.2"/><path d="M92 166 Q84 177 91 190" fill="none" stroke="${INK}" stroke-width="1.3"/>
  <ellipse cx="210" cy="177" rx="9.5" ry="17" fill="${s1}" stroke="${INK}" stroke-width="2.2"/><path d="M208 166 Q216 177 209 190" fill="none" stroke="${INK}" stroke-width="1.3"/>
  <path d="${face}" fill="${skin}"/>
  <g clip-path="url(#${id}f)">
    <path d="M60 60 L240 60 L240 ${c + 10} L60 ${c + 10}Z" fill="${sl}" opacity="0"/>
    <path d="M104 116 Q120 100 150 98 Q126 108 110 132Z" fill="${sl}" opacity=".55"/>
    <path d="M108 186 Q118 180 130 186 Q118 190 108 192Z" fill="${sl}" opacity=".45"/>
    <path d="${termin}" fill="${s1}"/>
    <g clip-path="url(#${id}t)">${hatch(170, 150, 240, 270, 4.5, 0.8, 0.45)}</g>
    <path d="M92 150 Q96 200 ${150 - j + 2} 240 L80 240 L80 150Z" fill="${s1}" opacity=".7"/>
    <path d="M100 126 Q104 142 102 158 L90 158 L90 126Z" fill="${s1}" opacity=".6"/>
    <path d="M152 158 Q158 182 160 198 Q162 206 154 208 L152 204 Q156 196 151 172Z" fill="${s2}"/>
    <path d="M140 211 Q150 216 164 210 Q152 222 140 211Z" fill="${s2}"/>
    <path d="M138 ${my + 9} Q150 ${my + 15} 162 ${my + 9} Q150 ${my + 12} 138 ${my + 9}Z" fill="${s2}"/>
    <path d="M${150 - j + 8} ${c - 14} Q150 ${c + 4} ${150 + j - 8} ${c - 14} L${150 + j} ${c + 10} L${150 - j} ${c + 10}Z" fill="${s1}" opacity=".6"/>
    <path d="M186 198 Q176 214 181 236 L198 230 L200 198Z" fill="${s2}" opacity=".7"/>
    <path d="M147.5 212 L146.5 ${my - 7} M152.5 212 L153.5 ${my - 7}" stroke="${INK}" stroke-width=".8" opacity=".45"/>
  </g>
  ${lines}
  ${stub}
  ${eye(lx, false)}${eyeR(-lx)}
  <path d="M141 199 Q134 206 143 210" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".8"/>
  <path d="M159 198 Q167 206 157 210.5" fill="none" stroke="${INK}" stroke-width="1.8"/>
  <path d="M143 209.5 Q150 212 157 209.5" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".7"/>
  <ellipse cx="144.5" cy="207" rx="2.8" ry="1.5" fill="${INK}"/>
  <ellipse cx="155.5" cy="207" rx="2.8" ry="1.5" fill="${INK}"/>
  <path d="M${150 - mw} ${my - sm} Q142 ${my - 7} 150 ${my - 4.5} Q158 ${my - 7} ${150 + mw} ${my - sm} Q150 ${my + 1} ${150 - mw} ${my - sm}Z" fill="${lipUp}"/>
  <path d="M${150 - mw + 2} ${my - sm + 0.5} Q150 ${my + 1.5} ${150 + mw - 2} ${my - sm + 0.5} Q150 ${my + 10} ${150 - mw + 2} ${my - sm + 0.5}Z" fill="${lip}"/>
  <path d="M150 ${my + 1.5} Q${150 + mw - 4} ${my + 1} ${150 + mw - 2} ${my - sm + 0.5} Q${150 + mw - 6} ${my + 8} 150 ${my + 9.5}Z" fill="${shade(lip, -0.2)}"/>
  ${f ? `<path d="M${150 - mw} ${my - sm} Q142 ${my - 7} 150 ${my - 4.5} Q158 ${my - 7} ${150 + mw} ${my - sm} M${150 - mw + 2} ${my - sm + 0.5} Q150 ${my + 10} ${150 + mw - 2} ${my - sm + 0.5}" fill="none" stroke="${INK}" stroke-width=".8" opacity=".7"/>` : ""}
  <path d="M${150 - mw - 1} ${my - sm} Q150 ${my + 1.8} ${150 + mw + 1} ${my - sm}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  <path d="M143 ${my + 12} Q150 ${my + 14} 157 ${my + 12}" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"/>
  ${mus}
  <path d="${face}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
  <g clip-path="url(#${id}f)"><path d="${H.front}" fill="${s2}" opacity=".6" transform="translate(2 6)"/></g>
  ${hairFront}
  ${gl}
  ${extras}
</g>
<rect x="-100" y="0" width="500" height="420" fill="#8a1518" opacity=".2" style="mix-blend-mode:multiply"/>
<rect x="-100" y="0" width="500" height="420" fill="url(#${id}vg)"/>
</svg>`;
  }

  // Если у персонажа есть картинка (face.img) — показываем её;
  // не загрузилась — подменяем на векторный портрет.
  const FACES = [];
  function PORTRAIT(p, frame) {
    if (!p.img) return portrait(p, frame);
    const k = FACES.push([p, frame]) - 1;
    return `<img class="ptr ptr-img f-${frame || "main"}" src="${p.img}" alt="" decoding="async" onerror="PORTRAIT.fallback(this,${k})">`;
  }
  PORTRAIT.fallback = (el, k) => { const [p, fr] = FACES[k]; el.outerHTML = portrait(p, fr); };
  window.PORTRAIT = PORTRAIT;
})();
