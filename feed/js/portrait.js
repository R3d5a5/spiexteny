// Генератор живописных портретов (SVG). Свет слева сверху, приглушённая
// насыщенность, виньетка в цвет фона. Кадры: "main" — карточка, "sus" — тройка
// подозреваемых, "thumb" — кружок в развязке.
(function () {
  "use strict";
  let uid = 0;

  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const shade = (h, f) => hex(rgb(h).map((v) => (f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  function rng(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

  const VIEW = { main: "-50 34 400 366", sus: "-14 44 328 356", thumb: "66 78 168 168" };

  function facePath(j, c) {
    return `M150 88 C196 88 211 124 211 166 C211 204 ${150 + j + 12} 232 ${150 + j} 244 C${150 + j - 14} ${c - 6} 164 ${c} 150 ${c} C136 ${c} ${150 - j + 14} ${c - 6} ${150 - j} 244 C${150 - j - 12} 232 89 204 89 166 C89 124 104 88 150 88Z`;
  }

  // crown — откуда «растут» пряди; dir — общий наклон прядей
  const HAIR = {
    short: {
      front: "M86 176 C78 112 106 72 152 72 C200 72 225 112 214 176 C210 152 205 133 195 121 C170 104 128 106 104 122 C95 133 90 154 86 176Z",
      crown: [168, 64], len: 70,
    },
    buzz: {
      front: "M90 164 C88 112 112 82 150 82 C188 82 212 112 210 164 C205 140 198 123 186 114 C162 104 138 104 114 114 C103 123 95 140 90 164Z",
      buzz: true,
    },
    receding: {
      front: "M89 180 C84 142 90 114 107 99 C101 122 99 150 101 180Z M211 180 C216 142 210 114 193 99 C199 122 201 150 199 180Z M110 100 C126 85 174 85 190 100 C170 92 130 92 110 100Z",
      crown: [150, 40], len: 150,
    },
    bob: {
      back: "M70 272 C60 178 78 78 150 72 C222 78 240 178 230 272 C200 282 100 282 70 272Z",
      front: "M83 218 C72 126 104 76 152 76 C200 76 228 126 217 218 C212 172 203 138 185 116 C172 131 138 137 110 129 C97 151 88 184 83 218Z",
      crown: [128, 74], len: 170,
    },
    bun: {
      back: "M120 68 a30 25 0 1 0 60 0 a30 25 0 1 0 -60 0Z",
      front: "M88 174 C86 116 112 79 150 79 C188 79 214 116 212 174 C206 137 188 108 150 104 C112 108 94 137 88 174Z",
      crown: [150, 62], len: 130, inward: true,
    },
  };

  function strands(H, id, hl, hd, seed, clip) {
    if (!H.crown) return "";
    const r = rng(seed * 97 + 13), [cx, cy] = H.crown;
    let s = "";
    for (let i = 0; i < 70; i++) {
      const a = Math.PI * (0.05 + 0.9 * r()), L = H.len * (0.6 + 0.5 * r());
      const ex = cx + Math.cos(a) * L * 1.3 * (r() > 0.5 ? 1 : -1), ey = cy + Math.sin(a) * L;
      const mx = (cx + ex) / 2 + (r() - 0.5) * 30, my = (cy + ey) / 2 - 10;
      const col = r() > 0.45 ? hl : hd;
      s += `<path d="M${cx.toFixed(0)} ${cy} Q${mx.toFixed(0)} ${my.toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}" stroke="${col}" stroke-width="${(0.6 + r() * 1.3).toFixed(1)}" opacity="${(0.18 + r() * 0.3).toFixed(2)}"/>`;
    }
    return `<g clip-path="url(#${id}${clip || "hc"})" fill="none" stroke-linecap="round">${s}</g>`;
  }

  function portrait(p, frame) {
    const id = "pt" + ++uid;
    frame = frame || "main";
    const f = !!p.female;
    const j = p.jaw || (f ? 35 : 42), c = p.chin || (f ? 255 : 262);
    const skin = p.skin, sl = shade(skin, 0.24), sd = shade(skin, -0.2), sdd = shade(skin, -0.45);
    const hair = p.hair, hl = shade(hair, 0.28), hd = shade(hair, -0.4);
    const brow = p.browColor || shade(hair, -0.15);
    const cloth = p.cloth || "#2b3134";
    const lip = p.lip || mix(skin, "#8c4740", f ? 0.42 : 0.3);
    const iris = p.iris || "#4a3a2c";
    const H = HAIR[p.hairStyle] || HAIR.short;
    const face = facePath(j, c);
    const age = p.age || 30;
    const ey = 170, eo = p.eyeOpen || 1, lx = p.look || 0;
    const bt = p.browTilt || 0, bw = p.brow || 1;
    const my = f ? 226 : 228, mw = p.mouthW || (f ? 16 : 18), sm = (p.smile || 0) * 3;
    const bg = p.bg || "#2f4244";
    const nw = f ? j - 5 : j - 1; // полуширина шеи
    const sc = p.stubbleColor || hd;
    const beard = `M${150 - j - 8} 194 C${150 - j - 4} 236 ${150 - j + 10} 254 150 ${c + 4} C${150 + j - 10} 254 ${150 + j + 4} 236 ${150 + j + 8} 194 C${150 + j - 4} 222 172 238 150 236 C128 238 ${150 - j + 4} 222 ${150 - j - 8} 194Z M128 ${my - 4} Q150 ${my - 18} 172 ${my - 4} Q150 ${my - 8} 128 ${my - 4}Z`;

    const defs = `
<defs>
  <radialGradient id="${id}bg" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="${shade(bg, 0.14)}"/><stop offset=".55" stop-color="${bg}"/><stop offset="1" stop-color="#0f1617"/></radialGradient>
  <radialGradient id="${id}sk" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="${sl}"/><stop offset=".45" stop-color="${skin}"/><stop offset="1" stop-color="${sd}"/></radialGradient>
  <linearGradient id="${id}nk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${sd}"/><stop offset=".4" stop-color="${skin}"/><stop offset="1" stop-color="${sdd}"/></linearGradient>
  <linearGradient id="${id}hr" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${hl}"/><stop offset=".45" stop-color="${hair}"/><stop offset="1" stop-color="${hd}"/></linearGradient>
  <linearGradient id="${id}cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(cloth, 0.1)}"/><stop offset="1" stop-color="${shade(cloth, -0.45)}"/></linearGradient>
  <linearGradient id="${id}sd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset=".42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
  <radialGradient id="${id}vg" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#0f1617" stop-opacity="0"/><stop offset="1" stop-color="#0f1617" stop-opacity=".85"/></radialGradient>
  <clipPath id="${id}f"><path d="${face}"/></clipPath>
  <clipPath id="${id}hc"><path d="${H.front}"/></clipPath><clipPath id="${id}hb"><path d="${H.back || "M0 0"}"/></clipPath>
  <clipPath id="${id}nc"><path d="M${150 - nw} 214 L${150 - nw - 2} 304 Q150 320 ${150 + nw + 2} 304 L${150 + nw} 214Z"/></clipPath>
  <clipPath id="${id}e"><path d="M111 ${ey} Q124 ${ey - 9.5 * eo} 140 ${ey - 1} Q127 ${ey + 6 * eo} 111 ${ey}Z"/></clipPath>
  <filter id="${id}b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="${id}b4" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="${id}b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="${id}b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".9"/></filter>
  <filter id="${id}sp" x="-60" y="0" width="420" height="420" filterUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="${uid}"/>
    <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 5 -2.1" result="n"/>
    <feFlood flood-color="${p.buzzColor || sc}"/><feComposite in2="n" operator="in"/>
  </filter>
  <mask id="${id}bm"><path d="${beard}" fill="#fff" filter="url(#${id}b4)"/></mask>
  <mask id="${id}hm"><path d="${H.front}" fill="#fff" filter="url(#${id}b2)"/></mask>
  <filter id="${id}ph"><feGaussianBlur stdDeviation=".3"/><feColorMatrix type="saturate" values=".8"/></filter>
</defs>`;

    // --- одежда ---
    const T = "M-40 420 L-40 334 C-14 304 70 292 120 290 Q150 306 180 290 C230 292 314 304 340 334 L340 420Z";
    const cd = shade(cloth, -0.4), cll = shade(cloth, 0.12);
    let cl = `<path d="${T}" fill="url(#${id}cl)"/>`;
    const sh = p.shirt || p.blouse || "#cfd2cc";
    const collar = `<path d="M123 291 L139 317 L149 302Z M177 291 L161 317 L151 302Z" fill="${shade(sh, 0.08)}" stroke="${shade(sh, -0.3)}" stroke-width=".8"/>`;
    const lapels = `<path d="M120 290 L141 348 L130 353 L96 304Z M180 290 L159 348 L170 353 L204 304Z" fill="${cll}" stroke="${cd}" stroke-width="1.2"/>
      <path d="M141 348 L148 400 M159 348 L152 400" stroke="${cd}" stroke-width="2"/>`;
    switch (p.clothes) {
      case "tee":
        cl += `<path d="M118 290 Q150 312 182 290" fill="none" stroke="${shade(cloth, 0.12)}" stroke-width="7"/>
          <path d="M40 330 C70 352 80 380 76 400 M260 330 C230 352 220 380 224 400" stroke="${cd}" stroke-width="2.5" fill="none" opacity=".7"/>`;
        break;
      case "cardigan":
        cl += `<path d="M121 291 Q150 306 179 291 L160 340 Q150 352 140 340Z" fill="${sh}"/>${collar}
          <path d="M120 291 L146 354 L148 400 M180 291 L154 354 L152 400" fill="none" stroke="${cd}" stroke-width="3"/>
          <circle cx="150" cy="368" r="2.6" fill="${cd}"/><circle cx="150" cy="390" r="2.6" fill="${cd}"/>
          <path d="M60 320 C66 350 64 380 60 400 M240 320 C234 350 236 380 240 400" stroke="${cd}" stroke-width="1.5" fill="none" opacity=".5" stroke-dasharray="1 3"/>`;
        if (p.brooch) cl += `<circle cx="192" cy="328" r="5.5" fill="#a88a52"/><circle cx="192" cy="328" r="2.6" fill="#6b2f2a"/><circle cx="190.5" cy="326.5" r="1" fill="#fff" opacity=".6"/>`;
        break;
      case "suit":
      case "coat":
      case "jacket":
        cl += `<path d="M120 290 Q150 306 180 290 L156 386 L144 386Z" fill="${sh}"/>`;
        if (p.tie) cl += `<path d="M144 303 L156 303 L153 315 L147 315Z" fill="${shade(p.tie, -0.2)}"/><path d="M147 315 L153 315 L159 366 L150 378 L141 366Z" fill="${p.tie}"/>`;
        cl += collar + lapels;
        if (p.clothes === "coat") cl += `<path d="M200 346 h28 v4 h-28z" fill="${cd}" opacity=".5"/><path d="M208 333 v16" stroke="#2c4f7a" stroke-width="3" stroke-linecap="round"/><path d="M215 336 v13" stroke="#8b2f2a" stroke-width="2.5" stroke-linecap="round"/>`;
        if (p.necklace) cl += `<path d="M128 300 Q150 336 172 300" fill="none" stroke="#c4a25c" stroke-width="1.1"/><circle cx="150" cy="318" r="2" fill="#c4a25c"/>`;
        break;
      case "overall":
        cl += `<path d="M114 287 Q150 302 186 287 L190 303 Q150 320 110 303Z" fill="${shade(cloth, -0.2)}"/>
          <path d="M150 311 V400" stroke="${cd}" stroke-width="2.2"/><path d="M150 311 V400" stroke="#9aa0a0" stroke-width=".8" stroke-dasharray="2 2"/>
          <path d="M196 340 h34 v26 h-34z" fill="none" stroke="${cd}" stroke-width="1.5"/>`;
        break;
    }
    cl += `<path d="${T}" fill="url(#${id}sd)"/><ellipse cx="152" cy="300" rx="44" ry="11" fill="#000" opacity=".4" filter="url(#${id}b4)"/>`;
    cl = `<g transform="translate(150 -14) scale(${f ? 0.94 : 1.04} 1) translate(-150 0)">${cl}</g>`;

    // --- глаз (левый; правый — зеркально) ---
    const eye = (dx) => `
      <ellipse cx="126" cy="${ey - 5}" rx="18" ry="10" fill="${sdd}" opacity=".28" filter="url(#${id}b4)"/>
      <path d="M111 ${ey} Q124 ${ey - 9.5 * eo} 140 ${ey - 1} Q127 ${ey + 6 * eo} 111 ${ey}Z" fill="#d8d0c5"/>
      <g clip-path="url(#${id}e)">
        <path d="M111 ${ey} Q124 ${ey - 9.5 * eo} 140 ${ey - 1} Q127 ${ey + 6 * eo} 111 ${ey}Z" fill="url(#${id}sd)"/>
        <circle cx="${126.5 + dx}" cy="${ey - 1.5}" r="6.2" fill="${iris}"/>
        <circle cx="${126.5 + dx}" cy="${ey - 1.5}" r="6.2" fill="none" stroke="#120c09" stroke-width="1.1" opacity=".7"/>
        <circle cx="${127 + dx}" cy="${ey}" r="3.2" fill="${shade(iris, 0.25)}" opacity=".5"/>
        <circle cx="${126.5 + dx}" cy="${ey - 1.5}" r="2.7" fill="#0d0907"/>
        <circle cx="${124.6 + dx}" cy="${ey - 3.6}" r="1.4" fill="#fff" opacity=".9"/>
        <path d="M108 ${ey - 7} Q126 ${ey - 1} 144 ${ey - 7}" stroke="${sdd}" stroke-width="6" opacity=".4" fill="none"/>
      </g>
      <path d="M110.5 ${ey + 0.6} Q124 ${ey - 10.2 * eo} 140.5 ${ey - 1.3}" fill="none" stroke="#21150e" stroke-width="${f ? 2.8 : 2.1}" stroke-linecap="round"/>
      ${f ? `<path d="M134 ${ey - 5} l5 -3 M137 ${ey - 3} l5 -2" stroke="#21150e" stroke-width="1.2" stroke-linecap="round"/>` : ""}
      <path d="M114 ${ey + 2} Q127 ${ey + 6.6 * eo} 139 ${ey}" fill="none" stroke="${sdd}" stroke-width="1" opacity=".55"/>
      <path d="M112 ${ey - 7} Q125 ${ey - 15.5} 140 ${ey - 8}" fill="none" stroke="${sdd}" stroke-width="1.2" opacity=".5"/>
      <path d="M114 ${ey - 9} Q125 ${ey - 16} 138 ${ey - 10}" fill="none" stroke="${sl}" stroke-width="1.5" opacity=".35"/>
      ${age >= 45 ? `<path d="M115 ${ey + 8} Q127 ${ey + 13} 138 ${ey + 7}" fill="none" stroke="${sdd}" stroke-width="1" opacity=".4"/><path d="M108 ${ey - 2} l-5 -2 M108 ${ey + 1} l-5 1" stroke="${sdd}" stroke-width=".8" opacity=".4"/>` : ""}
      <path d="M107 ${ey - 17} Q122 ${ey - 28} 141 ${ey - 22 + bt} L141 ${ey - 22 + bt + 3.2 * bw} Q122 ${ey - 28 + 4.8 * bw} 107 ${ey - 17 + 2 * bw}Z" fill="${brow}" filter="url(#${id}b1)"/>`;
    const eyeR = (dx) => `<g transform="translate(300 0) scale(-1 1)">${eye(dx)}</g>`;

    // --- морщины ---
    let lines = "";
    if (age >= 40) lines += `<path d="M137 203 Q127 214 130 231" fill="none" stroke="${sdd}" stroke-width="1.5" opacity=".38"/><path d="M163 203 Q173 214 170 231" fill="none" stroke="${sdd}" stroke-width="1.6" opacity=".45"/>`;
    if (age >= 55) lines += `<path d="M120 127 Q150 121 180 127" fill="none" stroke="${sdd}" stroke-width=".9" opacity=".22"/><path d="M126 137 Q150 132 174 137" fill="none" stroke="${sdd}" stroke-width=".9" opacity=".18"/>
      <path d="M${150 - j + 4} 238 Q${150 - j + 10} 252 ${150 - j + 22} 256 M${150 + j - 4} 238 Q${150 + j - 10} 252 ${150 + j - 22} 256" fill="none" stroke="${sdd}" stroke-width="1.2" opacity=".32"/>`;

    // --- щетина / усы ---
    const stub = p.stubble ? `<g clip-path="url(#${id}f)">
        <path d="${beard}" fill="${mix(sc, "#4a5a66", 0.3)}" opacity="${(p.stubbleOp || 0.3) * 0.55}" filter="url(#${id}b4)"/>
        <rect x="-60" y="0" width="420" height="400" filter="url(#${id}sp)" mask="url(#${id}bm)" opacity=".7"/></g>` : "";
    const mus = p.mustache ? `<g filter="url(#${id}b1)"><path d="M127 ${my - 1} Q137 ${my - 16} 150 ${my - 11} Q163 ${my - 16} 173 ${my - 1} Q163 ${my - 7} 150 ${my - 5} Q137 ${my - 7} 127 ${my - 1}Z" fill="${p.mustacheColor || hair}"/>
        <path d="M132 ${my - 6} Q140 ${my - 12} 148 ${my - 9} M168 ${my - 6} Q160 ${my - 12} 152 ${my - 9}" stroke="${shade(p.mustacheColor || hair, -0.3)}" stroke-width="1" fill="none" opacity=".6"/></g>` : "";

    // --- волосы ---
    const hairBack = H.back ? `<g filter="url(#${id}b1)"><path d="${H.back}" fill="url(#${id}hr)"/><path d="${H.back}" fill="${hd}" opacity=".4"/>${strands(H, id, hl, hd, uid + 5, "hb")}</g>` : "";
    let hairFront;
    if (H.buzz) {
      hairFront = `<path d="${H.front}" fill="${hair}" opacity=".55" filter="url(#${id}b2)"/>
        <rect x="-60" y="0" width="420" height="400" filter="url(#${id}sp)" mask="url(#${id}hm)"/>`;
    } else {
      hairFront = `<g filter="url(#${id}b1)"><path d="${H.front}" fill="url(#${id}hr)"/>${strands(H, id, hl, hd, uid)}</g>`;
    }

    // --- очки ---
    let gl = "";
    if (p.glasses) {
      const r = p.glassesRound ? 13 : 7;
      gl = `<path d="M106 ${ey + 15} Q126 ${ey + 20} 146 ${ey + 15} M154 ${ey + 15} Q174 ${ey + 20} 194 ${ey + 15}" stroke="${sdd}" stroke-width="3" opacity=".25" fill="none" filter="url(#${id}b1)"/>
        <g fill="none" stroke="${p.glasses}" stroke-width="2.3">
        <rect x="104" y="${ey - 14}" width="43" height="29" rx="${r}" fill="#fff" fill-opacity=".05"/>
        <rect x="153" y="${ey - 14}" width="43" height="29" rx="${r}" fill="#fff" fill-opacity=".05"/>
        <path d="M147 ${ey - 3} Q150 ${ey - 7} 153 ${ey - 3} M104 ${ey - 6} L89 ${ey - 10} M196 ${ey - 6} L211 ${ey - 10}"/></g>
        <path d="M111 ${ey - 9} L120 ${ey - 12} M160 ${ey - 9} L169 ${ey - 12}" stroke="#fff" stroke-width="2" opacity=".2" stroke-linecap="round"/>`;
    }

    const extras =
      (p.scar ? `<path d="M116 ${ey - 31} L123 ${ey - 12}" stroke="${sl}" stroke-width="2.4" opacity=".85" stroke-linecap="round"/><path d="M117.8 ${ey - 30} L124 ${ey - 13}" stroke="${sdd}" stroke-width=".7" opacity=".6"/>` : "") +
      (p.earrings ? `<circle cx="90" cy="195" r="3.2" fill="#c6a35e"/><circle cx="89" cy="194" r="1" fill="#fff" opacity=".6"/><circle cx="210" cy="195" r="3.2" fill="#8e7444"/>` : "");
    const tattoo = p.tattoo ? `<g fill="none" stroke="#2a3a3b" stroke-width="2" opacity=".7" stroke-linecap="round" filter="url(#${id}b1)">
        <path d="M${150 + nw - 16} 258 q10 8 4 22 q-4 8 6 16"/><path d="M${150 + nw - 8} 262 q8 4 6 14"/><path d="M${150 + nw - 20} 280 l8 -3 l-2 8z"/></g>` : "";

    return `<svg class="ptr" viewBox="${VIEW[frame]}" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}
<rect x="-100" y="0" width="500" height="420" fill="url(#${id}bg)"/>
<ellipse cx="110" cy="140" rx="130" ry="120" fill="#d8e6e2" opacity=".06" filter="url(#${id}b8)"/>
<g filter="url(#${id}ph)">
  ${hairBack}
  <path d="M${150 - nw} 214 L${150 - nw - 2} 304 Q150 320 ${150 + nw + 2} 304 L${150 + nw} 214Z" fill="url(#${id}nk)"/>
  <g clip-path="url(#${id}nc)">
    <ellipse cx="156" cy="${c + 4}" rx="${j + 4}" ry="20" fill="${sdd}" opacity=".85" filter="url(#${id}b4)"/>
    ${age >= 60 ? `<path d="M140 270 Q146 290 142 306 M160 270 Q154 290 158 306" stroke="${sdd}" stroke-width="1.3" fill="none" opacity=".4"/>` : ""}
    ${f ? `<path d="M136 296 Q142 300 148 298 M164 296 Q158 300 152 298" stroke="${sl}" stroke-width="2" fill="none" opacity=".4"/>` : ""}
  </g>
  ${tattoo}
  ${cl}
  <ellipse cx="90" cy="177" rx="9.5" ry="17" fill="${sd}"/><path d="M91 165 Q83 177 90 190" fill="none" stroke="${sdd}" stroke-width="1.4" opacity=".55"/>
  <ellipse cx="210" cy="177" rx="9.5" ry="17" fill="${sdd}"/>
  <path d="${face}" fill="url(#${id}sk)"/>
  <g clip-path="url(#${id}f)">
    <g filter="url(#${id}b8)">
      <ellipse cx="208" cy="186" rx="24" ry="70" fill="${sdd}" opacity=".6"/>
      <ellipse cx="90" cy="180" rx="9" ry="60" fill="${sd}" opacity=".45"/>
      <ellipse cx="101" cy="140" rx="12" ry="22" fill="${sd}" opacity=".5"/>
      <ellipse cx="199" cy="140" rx="12" ry="22" fill="${sdd}" opacity=".5"/>
      <ellipse cx="150" cy="${c + 2}" rx="${j + 14}" ry="15" fill="${sdd}" opacity=".35"/>
      <ellipse cx="120" cy="203" rx="14" ry="9" fill="#c0604f" opacity=".16"/>
      <ellipse cx="180" cy="203" rx="14" ry="9" fill="#c0604f" opacity=".1"/>
      <ellipse cx="136" cy="118" rx="34" ry="15" fill="${sl}" opacity=".6"/>
      <ellipse cx="117" cy="188" rx="15" ry="8" fill="${sl}" opacity=".45"/>
      <ellipse cx="188" cy="218" rx="10" ry="16" fill="${sdd}" opacity=".3"/>
    </g>
    <g filter="url(#${id}b2)">
      <path d="M154 158 Q159 180 160 198" stroke="${sdd}" stroke-width="5" opacity=".42" fill="none"/>
      <path d="M146 158 Q143 180 142 196" stroke="${sd}" stroke-width="3" opacity=".25" fill="none"/>
      <ellipse cx="148" cy="186" rx="2.6" ry="12" fill="${sl}" opacity=".65"/>
      <ellipse cx="149" cy="200" rx="5.5" ry="4.5" fill="${sl}" opacity=".55"/>
      <ellipse cx="153" cy="212" rx="13" ry="3.6" fill="${sdd}" opacity=".5"/>
      <ellipse cx="151" cy="${my + 11}" rx="12" ry="4" fill="${sdd}" opacity=".45"/>
      <ellipse cx="147" cy="${c - 10}" rx="11" ry="6" fill="${sl}" opacity=".45"/>
    </g>
    <path d="M147.5 212 L146.5 ${my - 7} M152.5 212 L153.5 ${my - 7}" stroke="${sd}" stroke-width="1" opacity=".45"/>
    <rect x="80" y="80" width="140" height="200" fill="url(#${id}sd)"/>
  </g>
  ${lines}
  ${stub}
  ${eye(lx)}${eyeR(-lx)}
  <path d="M140 198 Q133 206 142 209.5 Q146 210.5 147 207" fill="${sd}" opacity=".6" filter="url(#${id}b1)"/>
  <path d="M160 198 Q167 206 158 209.5 Q154 210.5 153 207" fill="${sdd}" opacity=".65" filter="url(#${id}b1)"/>
  <ellipse cx="144" cy="206.5" rx="3.2" ry="1.7" fill="#2a1a14" opacity=".55"/>
  <ellipse cx="156" cy="206.5" rx="3.2" ry="1.7" fill="#2a1a14" opacity=".6"/>
  <path d="M${150 - mw} ${my - sm} Q142 ${my - 7} 150 ${my - 4.5} Q158 ${my - 7} ${150 + mw} ${my - sm} Q150 ${my + 1} ${150 - mw} ${my - sm}Z" fill="${shade(lip, -0.22)}"/>
  <path d="M${150 - mw + 2} ${my - sm + 0.5} Q150 ${my + 1.5} ${150 + mw - 2} ${my - sm + 0.5} Q150 ${my + 10.5} ${150 - mw + 2} ${my - sm + 0.5}Z" fill="${lip}"/>
  <ellipse cx="147" cy="${my + 4.5}" rx="6" ry="1.7" fill="#fff" opacity=".17"/>
  <path d="M${150 - mw} ${my - sm} Q150 ${my + 1.8} ${150 + mw} ${my - sm}" fill="none" stroke="#3a211b" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
  <circle cx="${150 - mw - 0.5}" cy="${my - sm + 0.5}" r="1.4" fill="${sdd}" opacity=".5"/><circle cx="${150 + mw + 0.5}" cy="${my - sm + 0.5}" r="1.4" fill="${sdd}" opacity=".6"/>
  ${mus}
  <path d="${H.front}" fill="${sdd}" opacity="${H.buzz ? 0.15 : 0.4}" transform="translate(2 5)" filter="url(#${id}b4)" clip-path="url(#${id}f)"/>
  ${hairFront}
  ${gl}
  ${extras}
</g>
<rect x="-100" y="0" width="500" height="420" fill="url(#${id}vg)"/>
</svg>`;
  }

  window.PORTRAIT = portrait;
})();
