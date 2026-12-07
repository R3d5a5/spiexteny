/* =========================================================
   Векторные иллюстрации. Стиль: цирковой плакат-шелкография,
   ограниченная палитра, зерно и виньетка поверх.
   Общие градиенты и фильтры лежат в <defs> в index.html.
   ========================================================= */
(function () {
  const P = {
    ink: "#15100e", ink2: "#211815", wine: "#3a1a1c", wine2: "#2a1314",
    red: "#b8322a", red2: "#8e2620", red3: "#6d1c18",
    brass: "#c99a4a", brass2: "#8a6a34", wood: "#6a4826", wood2: "#3e2a18",
    paper: "#ece2cf", paper2: "#cfc2aa", steel: "#d3d4cc",
    teal: "#2b464c", teal2: "#1b2b2f",
  };
  const r = (n) => Math.round(n * 10) / 10;

  function frame(w, h, body, grain = 0.5) {
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}` +
      `<rect x="0" y="0" width="${w}" height="${h}" filter="url(#grain)" opacity="${grain}"/>` +
      `<rect x="0" y="0" width="${w}" height="${h}" fill="url(#vig)"/></svg>`;
  }

  // лучи шапито из одной точки
  function stripes(cx, top, bottom, n, w, c1, c2) {
    let s = "", x0 = cx - (n * w) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w;
      s += `<polygon points="${cx},${top} ${x},${bottom} ${x + w},${bottom}" fill="${i % 2 ? c1 : c2}"/>`;
    }
    return s;
  }

  // гирлянда лампочек
  function lights(y0, sag, n, w) {
    const c = y0 + sag * 2;
    let b = "";
    for (let i = 1; i < n; i++) {
      const t = i / n, x = w * t;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * c + t * t * y0 + 3;
      b += `<circle cx="${r(x)}" cy="${r(y)}" r="6" fill="#f2c46b" opacity=".16"/><circle cx="${r(x)}" cy="${r(y)}" r="2" fill="#f7dfa4"/>`;
    }
    return `<path d="M0 ${y0} Q${w / 2} ${c} ${w} ${y0}" stroke="#4a3a2c" stroke-width="1" fill="none"/>${b}`;
  }

  // сабля: от рукояти (hx,hy) к острию (tx,ty)
  function sabre(hx, hy, tx, ty, o = {}) {
    const a = Math.atan2(ty - hy, tx - hx), ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
    const gx = hx + ux * 12, gy = hy + uy * 12;
    let s = `<line x1="${r(gx)}" y1="${r(gy)}" x2="${tx}" y2="${ty}" stroke="#8f918a" stroke-width="${o.w || 2}" stroke-linecap="round"/>` +
      `<line x1="${r(gx - px * .5)}" y1="${r(gy - py * .5)}" x2="${r(tx - ux * 14 - px * .5)}" y2="${r(ty - uy * 14 - py * .5)}" stroke="#e4e2d8" stroke-opacity=".55" stroke-width=".7"/>` +
      `<line x1="${hx}" y1="${hy}" x2="${r(gx)}" y2="${r(gy)}" stroke="#3b2414" stroke-width="4.6" stroke-linecap="round"/>` +
      `<line x1="${r(gx + px * 7)}" y1="${r(gy + py * 7)}" x2="${r(gx - px * 7)}" y2="${r(gy - py * 7)}" stroke="${P.brass}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="${hx}" cy="${hy}" r="2.6" fill="${P.brass}"/>`;
    if (o.smear) s += `<path d="M${r(hx + ux * 5 - 3)} ${r(hy + uy * 5 - 1)} q3 2.5 7 1" stroke="${P.paper}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
    return s;
  }

  // ящик с саблями (координаты манежа)
  function box() {
    return `
      <ellipse cx="206" cy="210" rx="56" ry="8" fill="#000" opacity=".55"/>
      <rect x="166" y="200" width="6" height="10" fill="${P.brass2}"/><rect x="220" y="200" width="6" height="10" fill="${P.brass2}"/><rect x="240" y="191" width="5" height="9" fill="${P.brass2}"/>
      <polygon points="226,116 246,104 246,192 226,204" fill="#0b0807"/>
      <polygon points="160,116 180,104 246,104 226,116" fill="#2e2320"/>
      <rect x="160" y="116" width="66" height="88" fill="#1a1211"/>
      <rect x="164.5" y="120.5" width="57" height="79" fill="none" stroke="${P.brass}" stroke-width="1.2"/>
      <path d="M193 147l3 7h7.5l-6 4.6 2.3 7.2-6.8-4.4-6.8 4.4 2.3-7.2-6-4.6h7.5z" fill="${P.brass}"/>
      <path d="M170 134h12M204 178h12M172 188h10M208 130h10" stroke="#000" stroke-width="2"/>
      ${sabre(132, 128, 252, 150)}
      ${sabre(196, 82, 198, 214)}
      ${sabre(130, 172, 254, 180)}
      ${sabre(252, 134, 150, 192)}
      ${sabre(226, 86, 176, 212)}
      ${sabre(148, 98, 232, 208)}
      ${sabre(262, 100, 170, 206, { smear: true })}`;
  }

  /* ---------------- ЛОКАЦИИ 390×260 ---------------- */

  function arena() {
    return frame(390, 260, `
      <rect width="390" height="260" fill="#110b0a"/>
      ${stripes(195, -60, 205, 13, 58, "#3d1b1c", "#281213")}
      ${lights(16, 14, 14, 390)}
      <polygon points="180,-10 210,-10 305,222 85,222" fill="url(#spot)"/>
      <ellipse cx="195" cy="238" rx="270" ry="64" fill="#4b3020"/>
      <ellipse cx="195" cy="238" rx="270" ry="64" fill="url(#dots)" opacity=".6"/>
      <ellipse cx="195" cy="234" rx="226" ry="50" fill="none" stroke="${P.red2}" stroke-width="12"/>
      <ellipse cx="195" cy="231" rx="226" ry="50" fill="none" stroke="${P.red}" stroke-width="2.5"/>
      <ellipse cx="200" cy="212" rx="104" ry="22" fill="#f3e3bf" opacity=".13"/>
      <!-- стойка -->
      <g stroke="${P.brass2}" stroke-width="3" fill="none" stroke-linecap="round"><path d="M44 118v76M92 118v76M40 118h56M40 194h56"/></g>
      <path d="M52 118v-9M61 118v-9M70 118v-9M79 118v-9M87 118v-9" stroke="${P.brass}" stroke-width="2" stroke-linecap="round"/>
      <rect x="53" y="142" width="30" height="17" fill="${P.paper2}"/><path d="M57 148h22M57 153h15" stroke="#6b5f55" stroke-width="1.4"/>
      <circle cx="48" cy="201" r="5" fill="${P.ink}" stroke="${P.brass2}" stroke-width="2"/><circle cx="88" cy="201" r="5" fill="${P.ink}" stroke="${P.brass2}" stroke-width="2"/>
      ${box()}
      <!-- кулиса -->
      <path d="M326 0C338 50 322 120 334 170c6 30-4 60 2 90h54V0z" fill="${P.red2}"/>
      <path d="M347 0c5 70-7 140 3 260M367 0c4 80-6 160 6 260" stroke="${P.red3}" stroke-width="5" fill="none"/>
      <path d="M330 0c12 50-4 120 8 170" stroke="#c4483b" stroke-width="1.5" fill="none" opacity=".6"/>
      <g transform="rotate(5 357 110)"><rect x="343" y="90" width="28" height="38" fill="${P.paper}"/><rect x="343" y="90" width="28" height="7" fill="${P.red}"/>
      <path d="M347 103h20M347 108h16M347 113h20M347 118h12M347 123h18" stroke="#6b5f55" stroke-width="1.3"/></g>
      <circle cx="356" cy="92" r="1.8" fill="${P.brass}"/>`);
  }

  function marr() {
    let wall = "";
    for (let x = 6; x < 390; x += 26) wall += `<rect x="${x}" y="0" width="10" height="206" fill="#1f3337"/>`;
    let bulbs = "";
    for (let x = 128; x <= 264; x += 17) bulbs += bulb(x, 30);
    for (let y = 50; y <= 132; y += 20) bulbs += bulb(118, y) + bulb(272, y);
    let bars = "";
    for (let x = 311; x <= 359; x += 8) bars += `<path d="M${x} 160V${100 - Math.round(16 * Math.cos((x - 335) / 30 * 1.2))}" />`;
    return frame(390, 260, `
      <rect width="390" height="260" fill="#192a2e"/>${wall}
      <rect y="206" width="390" height="54" fill="#170f0d"/><rect y="203" width="390" height="4" fill="${P.wood2}"/>
      <!-- вешалка с плащом -->
      <path d="M48 36v170M34 206h28" stroke="${P.brass2}" stroke-width="3" stroke-linecap="round"/>
      <path d="M48 46C30 60 22 120 16 192h64C74 120 66 60 48 46z" fill="${P.ink}"/>
      <path d="M48 46c12 24 20 84 32 146H64C60 130 54 80 48 46z" fill="${P.red2}"/>
      <!-- зеркало -->
      <rect x="118" y="30" width="154" height="116" rx="4" fill="#7a5c2c"/>
      <rect x="130" y="42" width="130" height="92" fill="url(#mirror)"/>
      <path d="M160 42l-30 60M186 42l-46 92" stroke="${P.paper}" stroke-opacity=".07" stroke-width="10"/>
      <path d="M150 76c4-8 8-8 9 0s5 6 8-2 6-6 8 2M188 70v13M184 72c7-2 11 3 4 7M204 68c-3 10 4 14 9 4M224 80l2 2" stroke="${P.red}" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${bulbs}
      <!-- стол -->
      <rect x="86" y="148" width="218" height="9" fill="${P.wood}"/><rect x="92" y="157" width="206" height="49" fill="${P.wood2}"/>
      <path d="M195 160v44M100 181h88M202 181h88" stroke="#2a1c10" stroke-width="2"/>
      <circle cx="144" cy="170" r="2" fill="${P.brass}"/><circle cx="246" cy="170" r="2" fill="${P.brass}"/>
      <g transform="rotate(-9 148 142)"><rect x="130" y="132" width="36" height="22" fill="${P.paper}"/><path d="M130 132l18 12 18-12" stroke="${P.paper2}" stroke-width="1.4" fill="none"/><circle cx="148" cy="146" r="3.5" fill="${P.red}"/></g>
      <g transform="rotate(4 196 141)"><rect x="180" y="133" width="32" height="14" rx="1.5" fill="${P.red2}"/><rect x="180" y="133" width="32" height="3" fill="#a8342b"/><rect x="204" y="133" width="3" height="14" fill="${P.brass}"/></g>
      <ellipse cx="262" cy="148" rx="24" ry="4.5" fill="#0c0807"/><rect x="249" y="116" width="26" height="32" fill="#100b0a"/><ellipse cx="262" cy="116" rx="13" ry="2.5" fill="#2a1f1c"/><rect x="249" y="138" width="26" height="5" fill="${P.red}"/>
      <!-- клетка -->
      <path d="M335 160v46M318 206h34" stroke="${P.brass2}" stroke-width="3" stroke-linecap="round"/>
      <path d="M305 160V100Q335 50 365 100v60z" fill="#000" fill-opacity=".22"/>
      <g stroke="${P.brass}" stroke-width="1.2" fill="none">${bars}<path d="M305 160V100Q335 50 365 100v60"/><path d="M305 160h60" stroke-width="3"/><path d="M309 128h52" stroke="${P.brass2}" stroke-width="2"/><circle cx="335" cy="68" r="4"/></g>
      <g fill="${P.paper}"><ellipse cx="324" cy="152" rx="8" ry="5.5"/><circle cx="331" cy="147" r="3.6"/><path d="M316 152l-7-3 1 6z"/>
      <ellipse cx="346" cy="122" rx="7.5" ry="5"/><circle cx="340" cy="117.5" r="3.4"/><path d="M353 122l7-3-1 6z"/></g>
      <circle cx="332" cy="146.5" r=".9" fill="${P.ink}"/><circle cx="339" cy="117" r=".9" fill="${P.ink}"/>`);

    function bulb(x, y) {
      return `<circle cx="${x}" cy="${y}" r="9" fill="#f5d58f" opacity=".14"/><circle cx="${x}" cy="${y}" r="4.2" fill="#f6e6bf"/>`;
    }
  }

  function common() {
    let panels = "";
    for (let x = 0; x < 390; x += 32) panels += `<path d="M${x} 154v68" stroke="#2c1517" stroke-width="2"/>`;
    const wig = [[-12, -6, 9], [-15, 6, 8], [-6, -14, 8], [4, -15, 8], [13, -8, 8], [15, 4, 7.5]]
      .map(([dx, dy, rr]) => `<circle cx="${286 + dx}" cy="${142 + dy}" r="${rr}" fill="#c2452f"/>`).join("");
    return frame(390, 260, `
      <rect width="390" height="260" fill="#2a1416"/>
      <rect y="150" width="390" height="110" fill="#1d0e0f"/>${panels}
      <rect y="222" width="390" height="38" fill="#120a0a"/>
      <polygon points="172,58 218,58 372,262 18,262" fill="url(#spot)"/>
      <path d="M195 0v40" stroke="#4a3a2c" stroke-width="1.5"/>
      <polygon points="180,40 210,40 226,60 164,60" fill="${P.brass}"/><ellipse cx="195" cy="60" rx="31" ry="3.5" fill="#f6dfa8"/>
      <!-- зеркала -->
      <rect x="36" y="78" width="64" height="58" fill="${P.wood}"/><rect x="41" y="83" width="54" height="48" fill="url(#mirror)"/>
      <circle cx="196" cy="104" r="32" fill="${P.brass2}"/><circle cx="196" cy="104" r="27" fill="url(#mirror)"/>
      <path d="M180 90l-8 16M190 84l-14 30" stroke="${P.paper}" stroke-opacity=".1" stroke-width="5"/>
      <!-- ведомость -->
      <g transform="rotate(3 236 128)"><rect x="224" y="112" width="26" height="34" fill="${P.paper2}"/><path d="M228 119h18M228 124h14M228 129h18M228 134h10M228 139h16" stroke="#6b5f55" stroke-width="1.2"/></g>
      <circle cx="237" cy="113" r="1.6" fill="${P.red}"/>
      <!-- афиша Тото -->
      <g transform="rotate(-3 320 92)">
        <rect x="284" y="40" width="72" height="102" fill="#e3d2ad"/><rect x="284" y="40" width="72" height="20" fill="${P.red}"/>
        <text x="320" y="55" font-family="Playfair Display, Georgia, serif" font-weight="700" font-size="12" fill="${P.paper}" text-anchor="middle" letter-spacing="1">ТОТО</text>
        <rect x="304" y="72" width="32" height="42" fill="${P.ink}"/><rect x="307" y="75" width="26" height="36" fill="none" stroke="${P.brass}" stroke-width="1"/>
        <path d="M296 84l46 14M300 108l40-26M318 64v54" stroke="${P.steel}" stroke-width="1.6"/>
        <text x="320" y="132" font-family="IBM Plex Mono, monospace" font-size="8" fill="${P.red2}" text-anchor="middle">1·9·0·9</text>
      </g>
      <circle cx="288" cy="44" r="2" fill="${P.brass}"/><circle cx="352" cy="40" r="2" fill="${P.brass}"/>
      <!-- столы -->
      <rect x="10" y="168" width="118" height="8" fill="${P.wood}"/><rect x="16" y="176" width="106" height="46" fill="${P.wood2}"/>
      <rect x="137" y="168" width="118" height="8" fill="${P.wood}"/><rect x="143" y="176" width="106" height="46" fill="${P.wood2}"/>
      <rect x="264" y="168" width="118" height="8" fill="${P.wood}"/><rect x="270" y="176" width="106" height="46" fill="${P.wood2}"/>
      <!-- Борис -->
      <rect x="22" y="152" width="9" height="16" rx="2" fill="#2e2e2c"/><rect x="51" y="152" width="9" height="16" rx="2" fill="#2e2e2c"/><rect x="30" y="158" width="22" height="4" fill="#5a5a56"/>
      <rect x="70" y="149" width="15" height="19" rx="3" fill="${P.brass}"/><rect x="69" y="146" width="17" height="4" fill="${P.wood2}"/>
      <rect x="94" y="161" width="28" height="7" fill="${P.ink}"/><rect x="94" y="161" width="28" height="1.6" fill="${P.brass}"/>
      <!-- Лина -->
      <ellipse cx="172" cy="165" rx="13" ry="4" fill="${P.paper2}"/><ellipse cx="172" cy="162" rx="9" ry="3" fill="#e8c9b3"/>
      <path d="M200 167l18-12" stroke="${P.wood2}" stroke-width="3" stroke-linecap="round"/><path d="M216 156l5-4" stroke="${P.paper2}" stroke-width="5" stroke-linecap="round"/>
      <rect x="228" y="156" width="6" height="12" fill="${P.red}"/><rect x="228" y="152" width="6" height="5" fill="${P.brass}"/>
      <g fill="${P.brass}"><circle cx="190" cy="166" r="1"/><circle cx="196" cy="164" r="1"/><circle cx="243" cy="166" r="1"/><circle cx="185" cy="163" r=".8"/></g>
      <!-- Тото -->
      <path d="M286 168v-12" stroke="${P.brass2}" stroke-width="3"/><ellipse cx="286" cy="146" rx="10" ry="12" fill="${P.paper2}"/>${wig}
      <rect x="306" y="153" width="12" height="15" rx="2" fill="${P.paper}"/><rect x="306" y="151" width="12" height="3" fill="${P.brass2}"/>
      <rect x="321" y="156" width="11" height="12" rx="2" fill="${P.paper}"/><rect x="321" y="154" width="11" height="3" fill="${P.brass2}"/>
      <circle cx="344" cy="163" r="5" fill="${P.red}"/><circle cx="342.5" cy="161.5" r="1.4" fill="#fff" opacity=".6"/>
      <ellipse cx="364" cy="165" rx="9" ry="3" fill="${P.brass2}"/><rect x="355" y="158" width="18" height="7" fill="${P.brass}"/><ellipse cx="364" cy="158" rx="9" ry="3" fill="#dbb466"/>`);
  }

  function props() {
    let planks = "";
    for (let x = 100; x < 390; x += 24) planks += `<path d="M${x} 0v228" stroke="#1e1714" stroke-width="2"/>`;
    const rnd = mulberry(7);
    let conf = "";
    const cols = [P.red, P.brass, P.paper, "#c2452f", P.paper2];
    for (let i = 0; i < 46; i++) {
      const x = 288 + rnd() * 96, y = i < 30 ? 170 + rnd() * 14 : 230 + rnd() * 24;
      const c = cols[i % cols.length];
      conf += i % 3 ? `<rect x="${r(x)}" y="${r(y)}" width="3" height="2" fill="${c}" transform="rotate(${Math.round(rnd() * 90)} ${r(x)} ${r(y)})"/>` : `<circle cx="${r(x)}" cy="${r(y)}" r="1.4" fill="${c}"/>`;
    }
    return frame(390, 260, `
      <rect width="390" height="260" fill="#16110f"/>${planks}
      <rect y="228" width="390" height="32" fill="#0e0a09"/>
      <polygon points="150,-10 260,-10 330,228 80,228" fill="url(#spot)" opacity=".55"/>
      <!-- дверь -->
      <rect x="16" y="58" width="76" height="172" fill="#3a2716"/>
      <rect x="25" y="68" width="58" height="68" fill="none" stroke="#2a1b0e" stroke-width="3"/><rect x="25" y="146" width="58" height="74" fill="none" stroke="#2a1b0e" stroke-width="3"/>
      <rect x="74" y="134" width="12" height="22" rx="2" fill="${P.brass2}"/><circle cx="80" cy="141" r="2.6" fill="${P.brass}"/><rect x="78.6" y="147" width="2.8" height="6" fill="#000"/>
      <rect x="92" y="58" width="2" height="172" fill="#f2c46b" opacity=".35"/>
      <!-- полки -->
      <rect x="112" y="72" width="272" height="6" fill="${P.wood}"/><rect x="112" y="124" width="272" height="6" fill="${P.wood}"/>
      <ellipse cx="136" cy="50" rx="17" ry="21" fill="none" stroke="${P.red}" stroke-width="4"/>
      <ellipse cx="152" cy="52" rx="16" ry="19" fill="none" stroke="${P.brass}" stroke-width="3"/>
      <rect x="180" y="44" width="34" height="28" fill="#4a3522"/><rect x="216" y="54" width="24" height="18" fill="${P.red2}"/>
      <g fill="${P.paper2}"><path d="M258 72c-4-18-3-32 3-36 6 4 7 18 3 36z"/><path d="M270 72c-4-18-3-32 3-36 6 4 7 18 3 36z"/><path d="M282 72c-4-18-3-32 3-36 6 4 7 18 3 36z"/></g>
      <g fill="${P.red}"><rect x="259" y="44" width="8" height="3"/><rect x="271" y="44" width="8" height="3"/><rect x="283" y="44" width="8" height="3"/></g>
      <rect x="306" y="40" width="40" height="32" fill="#2d241e"/><rect x="348" y="50" width="30" height="22" fill="#4a3522"/>
      <ellipse cx="146" cy="110" rx="18" ry="5" fill="${P.red2}"/><rect x="128" y="96" width="36" height="14" fill="${P.red}"/><ellipse cx="146" cy="96" rx="18" ry="5" fill="${P.paper2}"/>
      <rect x="182" y="98" width="46" height="26" fill="#3a2a1e"/><rect x="236" y="104" width="30" height="20" fill="#4a3522"/>
      <ellipse cx="330" cy="123" rx="22" ry="3.5" fill="#0c0807"/><rect x="318" y="98" width="24" height="25" fill="#100b0a"/><rect x="318" y="115" width="24" height="4" fill="${P.red}"/>
      <!-- верстак и станок -->
      <rect x="132" y="164" width="146" height="9" fill="${P.wood}"/>
      <rect x="140" y="173" width="7" height="55" fill="${P.wood2}"/><rect x="263" y="173" width="7" height="55" fill="${P.wood2}"/>
      <rect x="188" y="150" width="34" height="14" fill="#3a3a38"/>
      <circle cx="205" cy="138" r="20" fill="#585653" stroke="#2a2a28" stroke-width="3"/><circle cx="205" cy="138" r="13" fill="none" stroke="#6e6c68" stroke-width="1"/><circle cx="205" cy="138" r="4" fill="#2a2a28"/>
      <path d="M187 126a22 22 0 0 1 36 0" stroke="#3a3a38" stroke-width="5" fill="none"/>
      <g stroke="#f2c46b" stroke-width="1.4" stroke-linecap="round"><path d="M224 150l14 7M226 146l16 1M222 154l9 11"/></g>
      <g stroke="${P.steel}" stroke-width="1" fill="none"><path d="M234 162c2-3 5-1 3 1M244 161c2-2 4 0 2 2M240 163c1-2 3-1 2 0"/></g>
      <!-- перчатка -->
      <path d="M132 228c-2-8 4-12 10-10l4-10c1-3 5-3 5 1l-1 9 3-12c1-3 5-3 5 1l-2 12 3-9c1-3 5-2 4 2l-3 14c-2 6-10 8-18 6z" fill="#6b4a2e"/>
      <path d="M143 222l4 2" stroke="#2a1b0e" stroke-width="1.6"/>
      <!-- коробка с конфетти -->
      <polygon points="288,182 300,164 388,164 376,182" fill="#a8342b"/>
      ${sabre(356, 146, 336, 184)}
      <rect x="288" y="182" width="88" height="46" fill="${P.red2}"/>
      <rect x="300" y="196" width="46" height="13" fill="${P.paper}"/><path d="M304 201h30M304 205h20" stroke="${P.red}" stroke-width="1.5"/>
      ${conf}`);
  }

  function office() {
    let planks = "";
    for (let y = 0; y < 226; y += 18) planks += `<rect y="${y}" width="390" height="17" fill="${(y / 18) % 2 ? "#331f10" : "#2c1a0d"}"/>`;
    let stars = "";
    [[44, 46], [58, 66], [70, 50], [50, 78], [98, 74]].forEach(([x, y]) => (stars += `<circle cx="${x}" cy="${y}" r=".9" fill="${P.paper}"/>`));
    let keys = "";
    [38, 56, 74, 92].forEach((x, i) => {
      keys += `<path d="M${x} 128v6" stroke="${P.brass}" stroke-width="1.6" stroke-linecap="round"/>`;
      if (i !== 2) keys += `<circle cx="${x}" cy="${138}" r="3.4" fill="none" stroke="${P.brass}" stroke-width="1.6"/><path d="M${x} 141v14M${x} 151h3M${x} 155h3" stroke="${P.brass}" stroke-width="1.6"/>`;
    });
    return frame(390, 260, `
      ${planks}<rect y="226" width="390" height="34" fill="#140c08"/>
      <!-- окно -->
      <rect x="24" y="26" width="90" height="70" rx="10" fill="${P.brass2}"/><rect x="30" y="32" width="78" height="58" rx="7" fill="#121a28"/>${stars}
      <circle cx="88" cy="52" r="9" fill="${P.paper}"/><circle cx="92" cy="49" r="8" fill="#121a28"/>
      <path d="M69 32v58M30 61h78" stroke="${P.brass2}" stroke-width="3"/>
      <!-- доска с ключами -->
      <rect x="24" y="110" width="84" height="58" fill="${P.wood}"/><rect x="24" y="110" width="84" height="12" fill="${P.wood2}"/>
      <rect x="44" y="113" width="44" height="6" fill="${P.paper2}"/>${keys}
      <!-- стол -->
      <polygon points="220,90 290,90 340,228 130,228" fill="url(#spot)" opacity=".5"/>
      <rect x="118" y="164" width="170" height="10" fill="${P.wood}"/><rect x="124" y="174" width="158" height="52" fill="${P.wood2}"/>
      <path d="M203 178v44" stroke="#2a1c10" stroke-width="2"/>
      <g transform="rotate(-4 148 156)"><rect x="132" y="154" width="38" height="10" fill="${P.paper2}"/><rect x="134" y="150" width="36" height="5" fill="${P.paper}"/><rect x="131" y="146" width="36" height="5" fill="#e0d4bb"/></g>
      <path d="M266 164v-42" stroke="${P.brass}" stroke-width="3"/><ellipse cx="266" cy="164" rx="10" ry="2.5" fill="${P.brass}"/>
      <path d="M252 122h30l-6-14h-18z" fill="${P.teal}"/><ellipse cx="267" cy="122" rx="15" ry="2" fill="#f6dfa8"/>
      <!-- телефон -->
      <path d="M182 164l6-20h36l6 20z" fill="#0f0b0a"/>
      <path d="M178 140c0-8 52-8 52 0l-6 4h-7c-4-4-22-4-26 0h-7z" fill="#0a0707"/>
      <circle cx="206" cy="154" r="8" fill="${P.paper2}"/><circle cx="206" cy="154" r="3" fill="#0f0b0a"/>
      <g fill="#0f0b0a"><circle cx="206" cy="148.5" r="1.2"/><circle cx="211" cy="151" r="1.2"/><circle cx="211" cy="157" r="1.2"/><circle cx="201" cy="151" r="1.2"/><circle cx="201" cy="157" r="1.2"/></g>
      <!-- пепельница -->
      <ellipse cx="240" cy="163" rx="9" ry="2.5" fill="#57534d"/><path d="M236 161l14-3" stroke="#5a3a24" stroke-width="2.5"/>
      <path d="M252 156c-4-8 4-12 0-20s4-12 2-18" stroke="${P.paper}" stroke-opacity=".22" stroke-width="2" fill="none"/>
      <!-- сейф -->
      <rect x="296" y="114" width="84" height="112" fill="#2b2b2a"/><rect x="302" y="120" width="72" height="100" fill="#0d0d0c"/>
      <path d="M302 166h72" stroke="#2b2b2a" stroke-width="3"/>
      <rect x="308" y="152" width="42" height="5" fill="${P.paper}"/><rect x="310" y="147" width="40" height="5" fill="${P.paper2}"/><rect x="312" y="157" width="38" height="8" fill="#e0d4bb"/>
      <circle cx="322" cy="161" r="3" fill="${P.red}"/>
      <rect x="310" y="196" width="28" height="22" fill="#3a2a1a"/>
      <polygon points="374,120 392,112 392,232 374,220" fill="#3b3b39"/>
      <rect x="296" y="226" width="8" height="4" fill="#1a1a19"/><rect x="372" y="226" width="8" height="4" fill="#1a1a19"/>`);
  }

  /* ---------------- ПОРТРЕТЫ 200×240 ---------------- */

  function shoulders(fill, wide = 0, top = 152) {
    return `<path d="M${22 - wide} 240C${28 - wide} ${top + 18} 60 ${top} 100 ${top}s${72 + wide} 18 ${78 + wide} ${240 - top}z" fill="${fill}"/>`;
  }

  function lina() {
    return frame(200, 240, `
      <rect width="200" height="240" fill="${P.teal2}"/><circle cx="100" cy="104" r="80" fill="#243b41"/>
      <path d="M60 104c-4-46 20-62 40-62s44 16 40 62l4 42c-12 6-20 0-22-8H78c-2 8-10 14-22 8z" fill="#120d0c"/>
      <path d="M85 148v34q15 10 30 0v-34z" fill="#d6b392"/>
      ${shoulders(P.red2)}
      <path d="M58 192l42 24 42-24" stroke="${P.brass}" stroke-width="2" fill="none"/>
      <g fill="${P.brass}"><circle cx="70" cy="214" r="1.6"/><circle cx="84" cy="222" r="1.6"/><circle cx="116" cy="222" r="1.6"/><circle cx="130" cy="214" r="1.6"/><circle cx="100" cy="232" r="1.6"/></g>
      <ellipse cx="100" cy="104" rx="30" ry="37" fill="#e7c7a6"/>
      <path d="M66 98c-2-36 70-36 68 0-10-12-24-16-36-14-12 1-24 6-32 14z" fill="#120d0c"/>
      <path d="M68 82q32-16 64 0" stroke="${P.brass}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M126 78c6-26 20-46 34-58-4 22-14 42-30 60z" fill="${P.paper2}"/><path d="M129 77c9-22 19-40 29-54" stroke="${P.brass2}" stroke-width="1" fill="none"/>
      <path d="M82 96q8-5 15 0M103 96q7-5 15 0" stroke="#120d0c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M84 104q6-5 12 0-6 4-12 0zM104 104q6-5 12 0-6 4-12 0z" fill="#120d0c"/>
      <path d="M100 108q-4 10 0 13h3" stroke="#b88a68" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <circle cx="82" cy="118" r="7" fill="${P.red}" opacity=".14"/><circle cx="118" cy="118" r="7" fill="${P.red}" opacity=".14"/>
      <path d="M91 128q9-6 18 0-9 7-18 0z" fill="${P.red}"/>`, 0.45);
  }

  function boris() {
    return frame(200, 240, `
      <rect width="200" height="240" fill="#26100f"/><circle cx="100" cy="100" r="80" fill="#3a1a1c"/>
      <clipPath id="cpBoris"><path d="M2 240C8 184 50 162 100 162s92 22 98 78z"/></clipPath>
      <g clip-path="url(#cpBoris)"><rect width="200" height="240" fill="${P.red}"/><rect y="188" width="200" height="11" fill="${P.paper}"/><rect y="211" width="200" height="11" fill="${P.paper}"/><rect y="234" width="200" height="11" fill="${P.paper}"/></g>
      <path d="M74 128l-2 44q28 14 56 0l-2-44z" fill="#c69a78"/>
      <path d="M72 168q28 12 56 0" stroke="#a87c5c" stroke-width="2" fill="none"/>
      <ellipse cx="64" cy="100" rx="6" ry="10" fill="#c69a78"/><ellipse cx="136" cy="100" rx="6" ry="10" fill="#c69a78"/>
      <ellipse cx="100" cy="96" rx="36" ry="42" fill="#d4a885"/>
      <ellipse cx="88" cy="68" rx="13" ry="6" fill="#fff" opacity=".16"/>
      <path d="M78 89h16M106 89h16" stroke="#2a1a12" stroke-width="5" stroke-linecap="round"/>
      <path d="M81 99h11M108 99h11" stroke="#15100e" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M98 100q-7 12-2 16 4 2 8 0" stroke="#a87c5c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M72 120c8-8 20-6 28-2 8-4 20-6 28 2 6 4 12-4 12-8-2 12-12 18-22 14-8-2-14-2-18 0-4-2-10-2-18 0-10 4-20-2-22-14 0 4 6 12 12 8z" fill="#1d120c"/>
      <path d="M94 132q6 3 12 0" stroke="#8a5a48" stroke-width="1.6" fill="none"/>`, 0.45);
  }

  function stern() {
    return frame(200, 240, `
      <rect width="200" height="240" fill="#1f1a16"/><circle cx="100" cy="102" r="80" fill="#33291f"/>
      <rect x="88" y="136" width="24" height="42" fill="#d0b090"/>
      ${shoulders("#1a1922", 8)}
      <g transform="translate(0 -22)"><path d="M82 174l18 40 18-40z" fill="${P.paper}"/>
      <path d="M82 174l18 40-28-16zM118 174l-18 40 28-16z" fill="#2a2933"/>
      <path d="M86 180l14 6 14-6v14l-14-6-14 6z" fill="${P.red}"/><rect x="97" y="184" width="6" height="5" fill="${P.red2}"/></g>
      <ellipse cx="100" cy="94" rx="31" ry="39" fill="#dcbfa0"/>
      <path d="M69 100c-3-30 7-44 17-48-8 14-10 32-10 52zM131 100c3-30-7-44-17-48 8 14 10 32 10 52z" fill="#9a958c"/>
      <path d="M88 60q12-6 26 0" stroke="#9a958c" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M86 74h28M88 80h24" stroke="#c4a888" stroke-width="1" />
      <path d="M80 88q8-3 15 0M105 88q8-3 15 0" stroke="#8a857c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <g stroke="#15100e" stroke-width="2" fill="#fff" fill-opacity=".1"><circle cx="88" cy="98" r="9"/><circle cx="112" cy="98" r="9"/></g>
      <path d="M97 97q3-2 6 0M79 97l-9-2M121 97l9-2" stroke="#15100e" stroke-width="2" fill="none"/>
      <circle cx="88" cy="99" r="1.8" fill="#15100e"/><circle cx="112" cy="99" r="1.8" fill="#15100e"/>
      <path d="M100 103q-4 9 0 12h4" stroke="#b08a6c" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M90 121q10-6 20 0-10 4-20 0z" fill="#9a958c"/>
      <path d="M93 128q7 3 14 0" stroke="#8a5a48" stroke-width="1.6" fill="none"/>
      <path d="M78 112q2 6 6 8M122 112q-2 6-6 8" stroke="#c4a888" stroke-width="1"/>`, 0.45);
  }

  function toto() {
    let ruff = "", pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI * 2, rr = i % 2 ? 40 : 52;
      pts.push(`${r(100 + Math.cos(a) * rr)},${r(154 + Math.sin(a) * rr * 0.3)}`);
    }
    ruff = `<polygon points="${pts.join(" ")}" fill="${P.paper}"/><polygon points="${pts.join(" ")}" fill="none" stroke="${P.paper2}" stroke-width="1"/>`;
    const puffs = [[-34, -18, 13], [-38, 0, 14], [-32, 16, 12], [-24, -30, 10]];
    let wig = "";
    puffs.forEach(([dx, dy, rr]) => (wig += `<circle cx="${100 + dx}" cy="${96 + dy}" r="${rr}" fill="#c2452f"/><circle cx="${100 - dx}" cy="${96 + dy}" r="${rr}" fill="#c2452f"/>`));
    let dots = "";
    [[40, 214], [70, 230], [130, 230], [160, 214], [100, 222], [52, 236], [148, 236]].forEach(([x, y]) => (dots += `<circle cx="${x}" cy="${y}" r="5" fill="${P.ink}"/>`));
    return frame(200, 240, `
      <rect width="200" height="240" fill="#172629"/><circle cx="100" cy="102" r="80" fill="#213a3e"/>
      ${shoulders(P.brass, 6)}${dots}
      <rect x="90" y="140" width="20" height="36" fill="#e6dccb"/>
      ${ruff}${wig}
      <ellipse cx="100" cy="100" rx="30" ry="37" fill="#f2ece0"/>
      <g transform="rotate(-12 100 64)"><ellipse cx="100" cy="67" rx="21" ry="3.6" fill="${P.ink}"/><path d="M87 67c0-17 26-17 26 0z" fill="${P.ink}"/><rect x="87.5" y="62" width="25" height="3" fill="${P.red}"/></g>
      <path d="M80 82q8-9 16 0M104 82q8-9 16 0" stroke="${P.ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M88 88l4 10-4 10-4-10zM112 88l4 10-4 10-4-10z" fill="#1d2f33"/>
      <circle cx="88" cy="98" r="1.7" fill="${P.paper}"/><circle cx="112" cy="98" r="1.7" fill="${P.paper}"/>
      <path d="M116 108q2.5 4 0 7-2.5-3 0-7z" fill="#5a8a95"/>
      <path d="M78 122q22 20 44 0-22 12-44 0z" fill="${P.red}"/>
      <path d="M92 129q8-4 16 0" stroke="${P.ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="112" r="8.5" fill="${P.red}"/><circle cx="97" cy="109" r="2.2" fill="#fff" opacity=".55"/>`, 0.45);
  }

  function marrPortrait() {
    return frame(390, 260, `
      <rect width="390" height="260" fill="#120d12"/>
      ${stripes(195, -80, 260, 13, 60, "#24131a", "#1a0e13")}
      <polygon points="180,-10 210,-10 300,260 90,260" fill="url(#spot)"/>
      <g transform="translate(95 20)">
        <rect x="88" y="130" width="24" height="26" fill="#d8b896"/>
        <g transform="translate(0 -18)">
        <path d="M0 240C10 190 50 168 100 168s90 22 100 72z" fill="#0b0808"/>
        <path d="M58 172l16-34 18 36zM142 172l-16-34-18 36z" fill="${P.red2}"/>
        <path d="M84 170l16 36 16-36z" fill="${P.paper}"/><path d="M90 176l10 5 10-5v10l-10-5-10 5z" fill="${P.ink}"/>
        </g>
        <ellipse cx="100" cy="100" rx="29" ry="37" fill="#e2c3a2"/>
        <path d="M71 98c-2-28 14-40 29-40s31 12 29 40c-4-16-16-22-29-22s-25 6-29 22z" fill="${P.ink}"/>
        <ellipse cx="100" cy="64" rx="42" ry="6" fill="#0a0707"/><rect x="74" y="12" width="52" height="52" fill="#0f0a0a"/>
        <ellipse cx="100" cy="12" rx="26" ry="4" fill="#241a17"/><rect x="74" y="51" width="52" height="7" fill="${P.red}"/>
        <path d="M81 90q8-6 16-1M103 89q8-5 16 1" stroke="${P.ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M84 99q6-4 12 0M104 99q6-4 12 0" stroke="${P.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M100 103q-4 10 0 13h4" stroke="#b08a6c" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M86 123q14-7 28 0" stroke="${P.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M95 130l5 12 5-12z" fill="${P.ink}"/>
      </g>`);
  }

  /* ---------------- ЗАСТАВКИ ---------------- */

  function sabreClose() {
    return frame(390, 260, `
      <rect width="390" height="260" fill="#120b0b"/>
      <circle cx="230" cy="110" r="170" fill="url(#glow)"/>
      <path d="M0 260L230 0h60L60 260z" fill="${P.paper}" opacity=".04"/>
      <path d="M62 232L332 36c4-2 8 2 6 6L74 244z" fill="${P.steel}"/>
      <path d="M70 236L333 40" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
      <path d="M90 226L300 70" stroke="#9a9b94" stroke-width="1.4"/>
      <path d="M46 214l42 36" stroke="${P.brass}" stroke-width="8" stroke-linecap="round"/>
      <path d="M64 236L34 262" stroke="#3b2414" stroke-width="12" stroke-linecap="round"/>
      <circle cx="30" cy="264" r="8" fill="${P.brass}"/>
      <path d="M84 250v-10" stroke="${P.brass2}" stroke-width="1.2"/>
      <g transform="rotate(-8 92 258)"><rect x="74" y="238" width="30" height="22" fill="${P.paper}"/><text x="89" y="255" font-family="Playfair Display, Georgia, serif" font-weight="700" font-size="15" fill="${P.red}" text-anchor="middle">5</text></g>
      <g fill="#fff"><path d="M322 46l3-12 3 12 12 3-12 3-3 12-3-12-12-3z" opacity=".85"/><circle cx="250" cy="96" r="1.5" opacity=".6"/></g>`);
  }

  function dawn() {
    return frame(390, 260, `
      <rect width="390" height="260" fill="url(#dawn)"/>
      <g fill="${P.paper}" opacity=".7"><circle cx="40" cy="30" r="1"/><circle cx="120" cy="18" r="1"/><circle cx="210" cy="40" r="1"/><circle cx="330" cy="22" r="1"/><circle cx="270" cy="60" r=".8"/></g>
      <circle cx="306" cy="214" r="34" fill="#e9a35a" opacity=".85"/>
      <path d="M86 214L195 84l109 130z" fill="#0d0908"/>
      <path d="M195 84l-40 130M195 84l40 130" stroke="#1c1210" stroke-width="10"/>
      <path d="M195 84V60" stroke="#0d0908" stroke-width="2"/><path d="M195 60l18 6-18 6z" fill="${P.red}"/>
      <path d="M26 214l48-56 48 56zM268 214l42-46 42 46z" fill="#120c0b"/>
      <path d="M74 158v-14M310 168v-12" stroke="#120c0b" stroke-width="2"/>
      <rect y="210" width="390" height="50" fill="#0a0706"/>
      <circle cx="356" cy="214" r="12" fill="#e0473b" opacity=".35"/><circle cx="372" cy="214" r="12" fill="#4a7ad0" opacity=".35"/>
      <circle cx="356" cy="214" r="2.5" fill="#ff8070"/><circle cx="372" cy="214" r="2.5" fill="#9cc0ff"/>`);
  }

  function poster() {
    return frame(390, 780, `
      <rect width="390" height="780" fill="#100a0a"/>
      ${stripes(195, -120, 560, 17, 64, "#3d1b1c", "#241011")}
      ${lights(40, 22, 12, 390)}${lights(110, 26, 10, 390)}
      <polygon points="176,-10 214,-10 330,470 60,470" fill="url(#spot)"/>
      <rect y="470" width="390" height="310" fill="#100a0a"/>
      <ellipse cx="195" cy="500" rx="330" ry="96" fill="#3b2418"/>
      <ellipse cx="195" cy="500" rx="330" ry="96" fill="url(#dots)" opacity=".6"/>
      <ellipse cx="195" cy="494" rx="280" ry="70" fill="none" stroke="${P.red2}" stroke-width="16"/>
      <ellipse cx="195" cy="490" rx="280" ry="70" fill="none" stroke="${P.red}" stroke-width="3"/>
      <ellipse cx="200" cy="466" rx="140" ry="30" fill="#f3e3bf" opacity=".13"/>
      <g transform="translate(-118 128) scale(1.6)">${box()}</g>
      <g fill="#f7dfa4"><circle cx="70" cy="300" r="1.2"/><circle cx="320" cy="260" r="1.4"/><circle cx="290" cy="380" r="1"/><circle cx="96" cy="420" r="1"/></g>`, 0.55);
  }

  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  window.ART = {
    arena, marr, common, props, office,
    lina, boris, stern, toto,
    victim: marrPortrait, sabre: sabreClose, dawn, poster,
  };
})();
