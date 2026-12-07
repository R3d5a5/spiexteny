(function () {
  "use strict";
  const CASES = window.CASES, PORTRAIT = window.PORTRAIT;
  const KEY = "obp-feed-v1";

  const ICON = {
    up: "M6 15l6-6 6 6",
    back: "M15 6l-6 6 6 6",
    check: "M5 12.5l4.2 4.2L19 7",
    cross: "M6.5 6.5l11 11M17.5 6.5l-11 11",
    share: "M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V19a1.5 1.5 0 001.5 1.5h11A1.5 1.5 0 0019 19v-6.5",
  };
  const ico = (n, cls = "") => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const byId = (id) => CASES.find((c) => c.id === id);

  // ---------- состояние ----------
  let S = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.answers) return s; } catch (e) {}
    return { answers: {} };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function result(c) {
    const a = S.answers[c.id];
    if (!a) return null;
    if (c.type === "reverse") {
      const ok = a.pick === c.culprit;
      return { ok, pts: ok ? 200 : 0, right: ok ? 1 : 0, total: 1 };
    }
    const v = a.verdict === c.guilty, k = a.crime === c.crime;
    return { v, k, pts: (v ? 100 : 0) + (k ? 100 : 0), right: v + k, total: 2 };
  }
  const total = () => CASES.reduce((s, c) => s + ((result(c) || {}).pts || 0), 0);

  // ---------- слова ----------
  const G = (c) => c.female
    ? { he: "она", him: "её", did: "натворила", gui: "Виновна", inn: "Невиновна" }
    : { he: "он", him: "его", did: "натворил", gui: "Виновен", inn: "Невиновен" };

  function rng(seed) { return () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); }
  function jag(seed) { // рваные края газетной вырезки
    const r = rng(seed), pts = [];
    for (let x = 0; x <= 100; x += 5) pts.push(`${x}% ${(r() * 5).toFixed(1)}px`);
    for (let x = 100; x >= 0; x -= 5) pts.push(`${x}% calc(100% - ${(r() * 5).toFixed(1)}px)`);
    return `polygon(${pts.join(",")})`;
  }

  function fingerprint() {
    const r = rng(11);
    let s = "";
    for (let i = 0; i < 24; i++) {
      const rx = 10 + i * 7.2, ry = 14 + i * 9;
      s += `<ellipse cx="0" cy="${(i * 1.4).toFixed(1)}" rx="${rx}" ry="${ry}" stroke-dasharray="${(30 + r() * 120).toFixed(0)} ${(5 + r() * 14).toFixed(0)}" stroke-dashoffset="${(r() * 200).toFixed(0)}"/>`;
    }
    s += `<path d="M-8 6 C-8 -14 8 -14 8 6 V30 M-18 10 C-18 -26 18 -26 18 10 V40"/>`;
    return `<svg class="fp" viewBox="-200 -240 400 480" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" transform="rotate(-16)">${s}</g></svg>`;
  }

  // ---------- карточки ----------
  function coverCard() {
    return `<section class="card cover" data-kind="cover">
      <div class="cover-art">${fingerprint()}</div>
      <div class="cover-body">
        <div class="cover-stamp mono">Архив · дела</div>
        <h1>Одно безумное<br>преступление</h1>
        <p class="lead">Портрет, досье и одно решение: виновен человек или нет. А потом — что было на самом деле.</p>
        <ol class="steps mono">
          <li><b>01</b>Изучи досье</li><li><b>02</b>Вынеси вердикт</li><li><b>03</b>Угадай преступление</li><li><b>04</b>Узнай правду</li>
        </ol>
      </div>
      <div class="swipe">${ico("up")}<span>Свайп вверх — первое дело</span></div>
      <p class="fine mono">Прототип: дела и лица вымышлены</p>
    </section>`;
  }

  function classicFront(c) {
    const g = G(c);
    const facts = c.facts.map((f, i) => `<div class="fact" style="--d:${i}"><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join("");
    const quotes = c.quotes.map((q, i) => `<blockquote class="fact quote" style="--d:${c.facts.length + i}">«${esc(q[0])}»<cite>${esc(q[1])}</cite></blockquote>`).join("");
    const opts = c.options.map((o, i) => `<button class="opt" data-a="crime" data-v="${o.id}"><span class="mono">${"АБВГД"[i]}</span>${esc(o.t)}</button>`).join("");
    return `<div class="face front">
      <div class="portrait"><div class="kb">${PORTRAIT(c.face)}</div>
        <div class="pmeta">
          <div class="caseno mono">Дело № ${c.no}</div>
          <h2>${esc(c.name)}</h2>
          <div class="sub mono">${esc(c.age)} · ${esc(c.role)}</div>
        </div>
      </div>
      <div class="dossier"><dl>${facts}</dl>${quotes}</div>
      <div class="actions">
        <button class="btn inn" data-a="verdict" data-v="0">${g.inn}</button>
        <button class="btn gui" data-a="verdict" data-v="1">${g.gui}</button>
      </div>
      <div class="crimes">
        <button class="vchip mono" data-a="unverdict">${ico("back")}<span>Вердикт: <b class="vword"></b></span></button>
        <h3 class="qtitle"></h3>
        <div class="opts">${opts}</div>
      </div>
    </div>`;
  }

  function reverseFront(c) {
    const sus = c.suspects.map((s) => `<button class="sus" data-a="pick" data-v="${s.id}">
        <div class="sus-ph">${PORTRAIT(s.face, "sus")}</div>
        <b>${esc(s.name)}</b><span class="mono">${esc(s.role)}</span><small>${esc(s.note)}</small>
      </button>`).join("");
    return `<div class="face front rv">
      <div class="rv-in">
        <div class="mode mono"><span>Режим «Наоборот»</span><span>Дело № ${c.no}</span></div>
        <h2>${esc(c.title)}</h2>
        <div class="when mono">${esc(c.when)}</div>
        <p class="desc fact" style="--d:0">${esc(c.desc)}</p>
        <ul class="clues mono">${c.clues.map((k, i) => `<li class="fact" style="--d:${i + 1}">${esc(k)}</li>`).join("")}</ul>
        <h3 class="who">Кто из троих?</h3>
        <div class="trio">${sus}</div>
      </div>
      <div class="actions one"><button class="btn gui" data-a="accuse" disabled>Выбери подозреваемого</button></div>
    </div>`;
  }

  function caseCard(c) {
    return `<section class="card case ${c.type}" data-kind="case" data-id="${c.id}">
      <div class="flip">${c.type === "reverse" ? reverseFront(c) : classicFront(c)}<div class="face back"></div></div>
    </section>`;
  }

  function endCard() { return `<section class="card end" data-kind="end"><div class="end-in"></div></section>`; }

  // ---------- развязка ----------
  function chk(ok, label, mine, real) {
    return `<div class="chk ${ok ? "ok" : "no"}">${ico(ok ? "check" : "cross")}
      <div><span class="mono">${label}</span><b>Ты: ${esc(mine)}</b>${ok ? "" : `<i>На деле — ${esc(real)}</i>`}</div></div>`;
  }

  function backHTML(c) {
    const a = S.answers[c.id], r = result(c);
    let head, checks, crowd, thumb, name, stamp;
    if (c.type === "reverse") {
      const cul = c.suspects.find((s) => s.id === c.culprit), mine = c.suspects.find((s) => s.id === a.pick);
      thumb = PORTRAIT(cul.face, "thumb"); name = cul.name; stamp = { t: cul.female ? "Виновна" : "Виновен", cls: "gui" };
      checks = chk(r.ok, "Подозреваемый", mine.name, cul.name);
      crowd = `<div class="crowd"><div class="mono cap">Как голосовали другие</div>${c.suspects.map((s) => `
        <div class="crow ${s.id === c.culprit ? "is" : ""} ${s.id === a.pick ? "me" : ""}"><span>${esc(s.name)}</span><div class="cbar"><i style="width:${c.crowd[s.id]}%"></i></div><b class="mono">${c.crowd[s.id]}%</b></div>`).join("")}
        <p>${r.ok ? `Ты — в <b>${c.crowd[c.culprit]}%</b> тех, кто угадал` : `Угадали только <b>${c.crowd[c.culprit]}%</b> игроков`}</p></div>`;
    } else {
      const g = G(c), opt = (id) => c.options.find((o) => o.id === id).t;
      thumb = PORTRAIT(c.face, "thumb"); name = c.name; stamp = c.guilty ? { t: g.gui, cls: "gui" } : { t: g.inn, cls: "inn" };
      checks = chk(r.v, "Вердикт", a.verdict ? g.gui : g.inn, c.guilty ? g.gui : g.inn) +
        chk(r.k, c.guilty ? "Преступление" : "Обвинение", opt(a.crime), opt(c.crime));
      const gv = c.crowd.guilty;
      crowd = `<div class="crowd"><div class="mono cap">Как голосовали другие</div>
        <div class="vbar"><i class="g" style="width:${gv}%"></i><i class="n" style="width:${100 - gv}%"></i></div>
        <div class="legend mono"><span>${g.gui} · ${gv}%</span><span>${g.inn} · ${100 - gv}%</span></div>
        <p>${r.v && r.k ? `Ты — в <b>${c.crowd.both}%</b> тех, кто угадал оба ответа` : `Оба ответа угадали только <b>${c.crowd.both}%</b> игроков`}</p></div>`;
    }
    head = `<div class="rhead"><div class="thumb">${thumb}</div>
      <div class="rh-t"><div class="mono dim">Дело № ${c.no} · развязка</div><div class="rname">${esc(name)}</div></div>
      <div class="stamp ${stamp.cls}">${stamp.t}</div></div>`;
    const good = c.type === "reverse" ? r.ok : r.v;
    return `<div class="back-in">
      ${head}
      <h3 class="headline">${esc(c.headline)}</h3>
      <div class="clip" style="clip-path:${jag(c.no * 7)}"><p>${esc(c.story)}</p><div class="verdictline mono">${esc(c.outcome)}</div></div>
      <div class="checks">${checks}</div>
      <div class="score"><b class="mono ${r.pts ? "" : "zero"}">+${r.pts}</b><p>${esc(good ? c.hit : c.miss)}</p></div>
      ${crowd}
      <div class="foot">
        <button class="btn ghost" data-a="share">${ico("share")}<span>Поделиться делом</span></button>
        <div class="swipe">${ico("up")}<span>Свайп вверх — следующее дело</span></div>
      </div>
    </div>`;
  }

  function renderEnd() {
    const el = document.querySelector(".end .end-in");
    if (!el) return;
    const done = CASES.filter((c) => S.answers[c.id]);
    const right = CASES.reduce((s, c) => s + ((result(c) || {}).right || 0), 0);
    const all = CASES.reduce((s, c) => s + (c.type === "reverse" ? 1 : 2), 0);
    el.innerHTML = `
      <div class="cover-stamp mono">Конец ленты прототипа</div>
      <h2>Архив на сегодня закрыт</h2>
      <div class="total"><b class="mono">${total()}</b><span class="mono">очков · верных ответов ${right} из ${all}</span></div>
      <ul class="sum">${CASES.map((c) => {
        const r = result(c), nm = c.type === "reverse" ? c.title : c.name;
        return `<li><span class="mono">№ ${c.no}</span><b>${esc(nm)}</b>${r ? `<em class="mono ${r.pts ? "" : "zero"}">+${r.pts}</em>` : `<em class="mono dim">не решено</em>`}</li>`;
      }).join("")}</ul>
      ${done.length < CASES.length ? `<p class="fine">Нерешённые дела ждут выше — листай назад.</p>` : ""}
      <button class="btn gui" data-a="restart">Листать заново</button>`;
  }

  // ---------- сборка ----------
  const feed = document.getElementById("feed");
  const top = document.getElementById("top");
  let observer;

  function build() {
    feed.innerHTML = coverCard() + CASES.map(caseCard).join("") + endCard();
    feed.querySelectorAll(".card.case").forEach((card) => {
      const c = byId(card.dataset.id);
      if (S.answers[c.id]) {
        card.querySelector(".back").innerHTML = backHTML(c);
        card.classList.add("flipped", "instant", "seen");
      }
    });
    renderEnd();
    observe();
    updateTop(null);
  }

  function observe() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.6) activate(e.target);
        else e.target.classList.remove("active");
      });
    }, { root: feed, threshold: [0, 0.6] });
    feed.querySelectorAll(".card").forEach((c) => observer.observe(c));
  }

  function activate(card) {
    card.classList.add("active", "seen");
    if (card.dataset.kind === "end") renderEnd();
    updateTop(card);
  }

  function updateTop(card) {
    const kind = card ? card.dataset.kind : "cover";
    top.classList.toggle("hide", kind !== "case");
    if (kind === "case") {
      const i = CASES.findIndex((c) => c.id === card.dataset.id);
      top.querySelector(".tb-case").textContent = `Дело ${i + 1} из ${CASES.length}`;
    }
    top.querySelector(".tb-score b").textContent = total();
  }

  // ---------- действия ----------
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  function flip(card, c) {
    save();
    card.querySelector(".back").innerHTML = backHTML(c);
    card.querySelector(".back").scrollTop = 0;
    card.classList.remove("asking", "instant");
    requestAnimationFrame(() => card.classList.add("flipped"));
    buzz([18, 60, 30]);
    updateTop(card);
  }

  const act = {
    verdict(card, v) {
      const c = byId(card.dataset.id), g = G(c), guilty = v === "1";
      card.dataset.verdict = v;
      card.querySelector(".vword").textContent = guilty ? g.gui : g.inn;
      card.querySelector(".vchip").className = "vchip mono " + (guilty ? "gui" : "inn");
      card.querySelector(".qtitle").textContent = guilty ? `Что ${g.he} ${g.did}?` : `В чём ${g.him} обвиняли?`;
      card.classList.add("asking");
      buzz(12);
    },
    unverdict(card) { card.classList.remove("asking"); },
    crime(card, v) {
      const c = byId(card.dataset.id);
      if (S.answers[c.id]) return;
      S.answers[c.id] = { verdict: card.dataset.verdict === "1", crime: v };
      flip(card, c);
    },
    pick(card, v) {
      const c = byId(card.dataset.id);
      card.dataset.pick = v;
      card.querySelectorAll(".sus").forEach((b) => b.classList.toggle("sel", b.dataset.v === v));
      const btn = card.querySelector("[data-a=accuse]");
      btn.disabled = false;
      btn.textContent = "Обвинить: " + c.suspects.find((s) => s.id === v).name;
      buzz(8);
    },
    accuse(card) {
      const c = byId(card.dataset.id);
      if (!card.dataset.pick || S.answers[c.id]) return;
      S.answers[c.id] = { pick: card.dataset.pick };
      flip(card, c);
    },
    share(card) {
      const c = byId(card.dataset.id);
      const who = c.type === "reverse" ? `${c.title}: кто из троих виновен?` : `${c.name}, ${c.age}, ${c.role}. Виновен или нет?`;
      const text = `«Одно безумное преступление» — дело № ${c.no}. ${who} Попробуй угадать.`;
      const url = /^https?:/.test(location.href) ? location.href.split("#")[0] : undefined;
      if (navigator.share) navigator.share({ title: "Одно безумное преступление", text, url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text + (url ? " " + url : "")).then(() => toast("Текст дела скопирован"), () => toast("Не удалось скопировать"));
      else toast("Поделиться здесь нельзя");
    },
    restart() {
      S = { answers: {} };
      save();
      build();
      feed.scrollTo({ top: 0 });
    },
  };

  feed.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b || b.disabled) return;
    const card = b.closest(".card");
    const fn = act[b.dataset.a];
    if (fn) fn(card, b.dataset.v);
  });

  let tt;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove("show"), 2200);
  }

  build();

  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
