(() => {
  const G = window.GAME, A = window.ART, I = window.ICON;
  const KEY = "obp-save-v2";
  const screen = document.getElementById("screen");
  const layer = document.getElementById("layer");
  const toastEl = document.getElementById("toast");

  /* ---------------- состояние ---------------- */
  const fresh = () => ({
    v: 2, screen: "title", introStep: 0, tab: "places", fileTab: "clues", loc: null, sus: null,
    time: G.startMin, clues: [], seen: [], looked: {}, asked: {}, log: {},
    acc: { step: 0, who: null, how: null, when: null, why: null },
    ending: null, dawn: false, settings: { haptics: true },
  });
  let S = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 2) return Object.assign(fresh(), s, { screen: "title" });
    } catch (e) {}
    return fresh();
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  /* ---------------- утилиты ---------------- */
  const pad = (n) => String(n).padStart(2, "0");
  const fmt = (m) => { m %= 1440; return `${pad((m / 60) | 0)}:${pad(m % 60)}`; };
  const hm = (m) => `${(m / 60) | 0}:${pad(m % 60)}`;
  const left = () => G.endMin - S.time;
  const has = (id) => S.clues.includes(id);
  const unlocked = (req) => !req || (req.startsWith("q:") ? !!S.asked[req.slice(2)] : has(req));
  const locById = (id) => G.locations.find((l) => l.id === id);
  const susById = (id) => G.suspects.find((s) => s.id === id);
  const icon = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ""}</svg>`;
  const clueNo = (id) => pad(S.clues.indexOf(id) + 1);
  const freshQ = (s) => s.qs.filter((q) => unlocked(q.req) && !S.asked[s.id + "." + q.id]).length;
  const inProgress = () => !S.ending && (S.clues.length > 0 || S.time > G.startMin);
  const buzz = (p) => { if (S.settings.haptics && navigator.vibrate) navigator.vibrate(p); };

  let toastT;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  function addClue(id) {
    if (!id || has(id)) return false;
    S.clues.push(id);
    buzz([12, 40, 18]);
    return true;
  }

  let dawnPending = false;
  function spend(m) {
    S.time = Math.min(G.endMin, S.time + m);
    if (S.time >= G.endMin && !S.dawn) { S.dawn = true; dawnPending = true; }
  }
  function blockedByDawn() {
    if (!S.dawn) return false;
    toast(`${icon("alert")} Рассвело. Время вышло, пора предъявить обвинение.`);
    return true;
  }

  /* ---------------- рендер ---------------- */
  let lastView = "";
  const viewKey = () => [S.screen, S.tab, S.loc, S.sus, S.fileTab, S.acc.step, S.introStep].join("|");

  function render() {
    const key = viewKey();
    const same = key === lastView;
    const sc = document.getElementById("scroll");
    const keep = same && sc ? sc.scrollTop : 0;
    const html = { title: vTitle, intro: vIntro, game: vGame, ending: vEnding }[S.screen](!same);
    screen.innerHTML = html;
    const sc2 = document.getElementById("scroll");
    if (sc2) sc2.scrollTop = keep;
    lastView = key;
  }

  /* --- титул --- */
  function vTitle() {
    const cont = inProgress();
    return `<section class="title">
      <div class="title-art">${A.poster()}</div>
      <div class="title-body">
        <div class="kicker">Дело №${G.caseNo} · Цирк «Луна»</div>
        <h1 class="title-h">Одно безумное<br>преступление</h1>
        <p class="title-sub">${G.caseTitle}</p>
        ${cont
          ? `<button class="btn" data-a="continue">Продолжить</button><button class="btn sec" data-a="newgame">Новая игра</button>`
          : `<button class="btn" data-a="newgame">Начать расследование</button>`}
        <button class="link" data-a="settings">${icon("gear")} Настройки</button>
      </div>
    </section>`;
  }

  /* --- пролог --- */
  function vIntro() {
    const st = G.intro[S.introStep], last = S.introStep === G.intro.length - 1;
    return `<section class="intro" data-a="introNext">
      <div class="intro-art fade" key="${S.introStep}">${A[st.art]()}</div>
      <div class="intro-body">
        <div class="dots">${G.intro.map((_, i) => `<i class="${i <= S.introStep ? "on" : ""}"></i>`).join("")}</div>
        <p class="intro-text rise">${st.text}</p>
        <div class="intro-foot">
          <button class="link" data-a="skipIntro">Пропустить</button>
          <button class="btn small" data-a="introNext">${last ? "К делу" : "Дальше"}</button>
        </div>
      </div>
    </section>`;
  }

  /* --- игра --- */
  function vGame(anim) {
    let kicker, title, body;
    if (S.loc) { const l = locById(S.loc); kicker = "Место"; title = l.n; body = vLoc(l); }
    else if (S.sus) { const s = susById(S.sus); kicker = "Допрос"; title = s.n; body = vSus(s); }
    else {
      const t = {
        places:  ["Дело №" + G.caseNo, "Места", vPlaces],
        people:  ["Дело №" + G.caseNo, "Подозреваемые", vPeople],
        file:    ["Дело №" + G.caseNo, "Материалы", vFile],
        accuse:  ["Дело №" + G.caseNo, "Обвинение", vAccuse],
      }[S.tab];
      [kicker, title] = t; body = t[2]();
    }
    const sub = S.loc || S.sus;
    const pct = Math.min(100, ((S.time - G.startMin) / (G.endMin - G.startMin)) * 100);
    return `<section class="game">
      <header class="hdr">
        ${sub ? `<button class="iconbtn" data-a="back" aria-label="Назад">${icon("back")}</button>` : ""}
        <div class="hdr-t"><div class="kicker">${kicker}</div><h1 class="${title.length > 11 ? "long" : ""}">${title}</h1></div>
        <div class="clock ${left() <= 60 ? "late" : ""}"><b>${fmt(S.time)}</b><small>${S.dawn ? "рассвет" : "до рассвета " + hm(left())}</small></div>
      </header>
      <div class="night"><i style="width:${pct}%"></i></div>
      <div class="scroll" id="scroll"><div class="pad ${anim ? "rise" : ""}">${body}</div></div>
      ${vTabs()}
    </section>`;
  }

  function vTabs() {
    const newPeople = G.suspects.some((s) => freshQ(s) > 0);
    const newFile = S.clues.some((c) => !S.seen.includes(c));
    const tabs = [["places", "map", "Места", false], ["people", "people", "Допросы", newPeople], ["file", "folder", "Улики", newFile], ["accuse", "scales", "Обвинить", false]];
    return `<nav class="tabs">${tabs.map(([id, ic, n, dot]) =>
      `<button class="${S.tab === id ? "on" : ""}" data-a="tab" data-v="${id}">${icon(ic)}<span>${n}</span>${dot ? '<i class="dot"></i>' : ""}</button>`).join("")}</nav>`;
  }

  function vPlaces() {
    return `<p class="lead">Осмотр отнимает ${G.costLook} минут, вопрос — ${G.costAsk}. Полиция приедет в 06:00.</p>` +
      G.locations.map((l, i) => {
        const spots = l.spots.filter((s) => unlocked(s.req));
        const done = spots.filter((s) => S.looked[l.id + "." + s.id]).length;
        return `<button class="loc" data-a="openLoc" data-v="${l.id}">
          ${A[l.id]()}
          <div class="loc-cap">
            <div><div class="kicker">${pad(i + 1)}</div><h3>${l.n}</h3></div>
            <div class="pips" aria-label="Осмотрено ${done} из ${spots.length}">${spots.map((s) => `<i class="${S.looked[l.id + "." + s.id] ? "on" : ""}"></i>`).join("")}</div>
          </div>
        </button>`;
      }).join("");
  }

  function vLoc(l) {
    const spots = l.spots.filter((s) => unlocked(s.req));
    return `<div class="stage">${A[l.id]()}
        ${spots.map((s, i) => `<button class="hs ${S.looked[l.id + "." + s.id] ? "done" : ""}" style="left:${(s.x / 390) * 100}%;top:${(s.y / 260) * 100}%" data-a="look" data-v="${l.id}.${s.id}" aria-label="${s.n}"><span>${i + 1}</span></button>`).join("")}
      </div>
      <p class="desc">${l.d}</p>
      <div class="label">Что осмотреть</div>
      <div class="rows">${spots.map((s, i) => {
        const seen = S.looked[l.id + "." + s.id];
        const right = seen ? (s.clue ? `<span class="tag red">${icon(G.clues[s.clue].icon)}улика</span>` : `<span class="tag">пусто</span>`) : `<span class="tag">${G.costLook} мин</span>`;
        return `<button class="row ${seen ? "seen" : ""}" data-a="look" data-v="${l.id}.${s.id}"><span class="num">${pad(i + 1)}</span><span class="row-t">${s.n}</span>${right}</button>`;
      }).join("")}</div>`;
  }

  function vPeople() {
    return `<p class="lead">Новые вопросы появляются, когда вы находите улики.</p><div class="people">` +
      G.suspects.map((s) => {
        const n = freshQ(s);
        return `<button class="person" data-a="openSus" data-v="${s.id}">
          <div class="person-art">${A[s.id]()}</div>
          <div class="person-cap"><h3>${s.n}</h3><p>${s.r}</p></div>
          ${n ? `<span class="count">${n}</span>` : ""}
        </button>`;
      }).join("") + `</div>`;
  }

  let justAsked = null;
  function vSus(s) {
    const log = S.log[s.id] || [];
    const qs = s.qs.filter((q) => unlocked(q.req));
    const qa = (qid) => {
      const q = s.qs.find((x) => x.id === qid);
      const lie = q.lie && has(q.lie.by);
      return `<div class="qa ${qid === justAsked ? "rise" : ""}" id="qa-${qid}">
        <div class="qa-q">${q.q}</div>
        <div class="qa-a ${lie ? "lied" : ""}">${q.a}</div>
        ${lie ? `<div class="qa-lie">${icon("alert")}<span>${q.lie.note}</span></div>` : ""}
      </div>`;
    };
    return `<div class="sus-head">
        <div class="sus-art">${A[s.id]()}</div>
        <div class="sus-info"><div class="kicker">${s.r}</div><p>${s.bio}</p></div>
      </div>
      <div class="label">Протокол</div>
      ${log.length ? `<div class="transcript">${log.map(qa).join("")}</div>` : `<p class="empty">Допрос ещё не начат.</p>`}
      <div class="label">Вопросы</div>
      <div class="rows">${qs.map((q) => {
        const asked = S.asked[s.id + "." + q.id];
        const lead = q.req && !q.req.startsWith("q:") ? icon(G.clues[q.req].icon, "lead-ic") : `<span class="lead-dot"></span>`;
        return `<button class="row q ${asked ? "seen" : ""}" data-a="ask" data-v="${s.id}.${q.id}">${lead}<span class="row-t">${q.q}</span><span class="tag">${asked ? "задан" : G.costAsk + " мин"}</span></button>`;
      }).join("")}</div>`;
  }

  function vFile() {
    const total = Object.keys(G.clues).length;
    const seg = `<div class="seg">
      <button class="${S.fileTab === "clues" ? "on" : ""}" data-a="fileTab" data-v="clues">Улики · ${S.clues.length}</button>
      <button class="${S.fileTab === "timeline" ? "on" : ""}" data-a="fileTab" data-v="timeline">Хронология</button>
    </div>`;
    if (S.fileTab === "timeline") {
      const ev = G.timeline.filter((e) => unlocked(e.req));
      const hidden = G.timeline.length - ev.length;
      return seg + `<ol class="tl">${ev.map((e) => `<li><time>${e.t}</time><p>${e.text}</p></li>`).join("")}</ol>` +
        (hidden ? `<p class="foot">Ещё ${hidden} ${plural(hidden, "событие", "события", "событий")} вечера неизвестны. Ищите улики и задавайте вопросы.</p>` : "");
    }
    if (!S.clues.length) return seg + `<p class="empty">Пока пусто. Начните с осмотра манежа.</p>`;
    return seg + `<div class="cards">${S.clues.map((id) => {
        const c = G.clues[id];
        return `<button class="card" data-a="openClue" data-v="${id}">
          <div class="card-top"><span>№${clueNo(id)}</span>${S.seen.includes(id) ? "" : `<span class="new">новая</span>`}</div>
          ${icon(c.icon, "card-ic")}
          <h3>${c.n}</h3>
          <div class="card-cat">${G.cats[c.cat]}</div>
        </button>`;
      }).join("")}</div><p class="foot">Найдено ${S.clues.length} из ${total}</p>`;
  }

  const ASK = {
    how:  ["Как?", "Выберите улику, которая доказывает способ убийства."],
    when: ["Когда?", "Выберите улику, которая доказывает, что у обвиняемого была возможность."],
    why:  ["Зачем?", "Выберите улику, которая раскрывает мотив."],
  };
  const STEPS = ["who", "how", "when", "why", "sign"];

  function vAccuse() {
    const a = S.acc, step = STEPS[a.step];
    const banner = S.dawn ? `<div class="banner">${icon("alert")}<span>Рассвело. Полиция уже здесь и ждёт ваше заключение.</span></div>` : "";
    const head = (t, sub) => `${banner}<div class="kicker step">${a.step < 4 ? `Шаг ${a.step + 1} из 4` : "Проверьте перед подписью"}</div><h2 class="h2">${t}</h2>${sub ? `<p class="lead">${sub}</p>` : ""}`;
    const navBtns = (ok) => `<div class="pair">${a.step ? `<button class="btn sec" data-a="accBack">Назад</button>` : ""}<button class="btn" data-a="accNext" ${ok ? "" : "disabled"}>Далее</button></div>`;

    if (step === "who") {
      return head("Кто убийца?", "Обвинение предъявляется один раз. Сначала соберите доказательства.") +
        `<div class="people">${G.suspects.map((s) => `<button class="person ${a.who === s.id ? "picked" : ""}" data-a="accWho" data-v="${s.id}">
          <div class="person-art">${A[s.id]()}</div><div class="person-cap"><h3>${s.n}</h3><p>${s.r}</p></div>
          ${a.who === s.id ? `<span class="check">${icon("check")}</span>` : ""}</button>`).join("")}</div>` + navBtns(!!a.who);
    }
    if (step === "sign") {
      const name = (id) => (id && id !== "none" ? G.clues[id].n : "—");
      return head("Обвинительное заключение") + `<div class="doc">
          <div class="doc-k">Дело №${G.caseNo} · ${G.caseTitle}</div>
          <div class="doc-row"><span>Обвиняемый</span><b>${susById(a.who).n}</b></div>
          <div class="doc-row"><span>Способ</span><b>${name(a.how)}</b></div>
          <div class="doc-row"><span>Возможность</span><b>${name(a.when)}</b></div>
          <div class="doc-row"><span>Мотив</span><b>${name(a.why)}</b></div>
          <div class="doc-sign"><span>Детектив</span><i></i><span>${fmt(S.time)}</span></div>
        </div>
        <p class="lead small">После подписи изменить решение нельзя.</p>
        <div class="pair"><button class="btn sec" data-a="accBack">Изменить</button><button class="btn" data-a="accSign">Подписать</button></div>`;
    }
    const [t, sub] = ASK[step];
    const opts = S.clues.map((id) => {
      const c = G.clues[id];
      return `<button class="row pick ${a[step] === id ? "on" : ""}" data-a="accPick" data-v="${id}">${icon(c.icon, "lead-ic")}<span class="row-t">${c.n}</span><span class="radio"></span></button>`;
    }).join("");
    return head(t, sub) + `<div class="rows">${opts}
        <button class="row pick ${a[step] === "none" ? "on" : ""}" data-a="accPick" data-v="none"><span class="lead-dot"></span><span class="row-t muted">Нечего предъявить</span><span class="radio"></span></button>
      </div>` + navBtns(!!a[step]);
  }

  /* --- финал --- */
  function vEnding() {
    const e = S.ending;
    const stamp = e.stars === 3 ? "Раскрыто" : e.right ? "Не доказано" : "Ошибка";
    return `<section class="ending"><div class="scroll" id="scroll"><div class="pad rise">
      <div class="doc final">
        <div class="doc-k">Дело №${G.caseNo} · ${G.caseTitle}</div>
        <div class="stamp ${e.stars === 3 ? "" : "bad"}">${stamp}</div>
        <h2>${e.title}</h2>
        <div class="stars">${[0, 1, 2].map((i) => icon(i < e.stars ? "starf" : "star")).join("")}</div>
        <p>${e.text}</p>
        <div class="doc-row"><span>Улик найдено</span><b>${e.found} из ${Object.keys(G.clues).length}</b></div>
        <div class="doc-row"><span>Вопросов задано</span><b>${e.asked}</b></div>
        <div class="doc-row"><span>Время</span><b>${fmt(e.time)}</b></div>
      </div>
      <div class="label">Как всё было</div>
      <p class="solution">${G.solution}</p>
      <button class="btn" data-a="restart">Сыграть ещё раз</button>
      <button class="btn sec" data-a="toTitle">В меню</button>
    </div></div></section>`;
  }

  /* ---------------- шторка ---------------- */
  let sheetOpen = false, afterSheet = null;
  function openSheet(html, cls = "") {
    layer.innerHTML = `<div class="scrim" data-a="closeSheet"></div><div class="sheet ${cls}" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    layer.classList.add("open");
    requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add("show")));
    sheetOpen = true;
    bindSwipe(layer.querySelector(".sheet"));
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    layer.classList.remove("show");
    setTimeout(() => {
      if (!sheetOpen) { layer.classList.remove("open"); layer.innerHTML = ""; }
      const f = afterSheet; afterSheet = null; if (f) f();
    }, 280);
  }
  function bindSwipe(el) {
    let y0 = null, dy = 0;
    el.addEventListener("touchstart", (e) => { if (el.scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; el.style.transition = "none"; } }, { passive: true });
    el.addEventListener("touchmove", (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); el.style.transform = `translateY(${dy}px)`; }, { passive: true });
    el.addEventListener("touchend", () => { if (y0 === null) return; el.style.transition = ""; el.style.transform = ""; if (dy > 90) closeSheet(); y0 = null; });
  }

  function evidence(id, isNew) {
    const c = G.clues[id];
    return `<div class="evi ${isNew ? "fresh" : ""}">
      <div class="evi-top"><span>Улика №${clueNo(id)}</span><span>${G.cats[c.cat]}</span></div>
      <div class="evi-body">${icon(c.icon, "evi-ic")}<div><h3>${c.n}</h3><p>${c.t}</p></div></div>
      ${isNew ? `<div class="evi-stamp">Приобщено к делу</div>` : ""}
    </div>`;
  }

  function spotSheet(l, s, isNew) {
    openSheet(`<div class="kicker">${l.n}</div><h2 class="sheet-h">${s.n}</h2><p class="sheet-p">${s.t}</p>
      ${s.clue ? evidence(s.clue, isNew) : `<p class="sheet-note">Ничего важного.</p>`}
      <button class="btn sec" data-a="closeSheet">Продолжить</button>`);
  }

  function clueSheet(id) {
    if (!S.seen.includes(id)) { S.seen.push(id); save(); render(); }
    const who = G.suspects.filter((s) => s.qs.some((q) => q.req === id));
    openSheet(evidence(id, false) +
      (who.length ? `<div class="label">Предъявить</div><div class="rows">${who.map((s) =>
        `<button class="row" data-a="present" data-v="${s.id}"><span class="mini">${A[s.id]()}</span><span class="row-t">${s.n}</span>${icon("chev", "chev")}</button>`).join("")}</div>` : "") +
      `<button class="btn sec" data-a="closeSheet">Закрыть</button>`, "paperish");
  }

  function confirmSheet(title, text, ok, fn) {
    openSheet(`<h2 class="sheet-h">${title}</h2><p class="sheet-p">${text}</p>
      <div class="pair"><button class="btn sec" data-a="closeSheet">Отмена</button><button class="btn" data-a="confirmOk">${ok}</button></div>`);
    confirmFn = fn;
  }
  let confirmFn = null;

  function settingsSheet() {
    openSheet(`<h2 class="sheet-h">Настройки</h2>
      <div class="rows">
        <button class="row" data-a="toggleHaptics"><span class="row-t">Вибрация</span><span class="switch ${S.settings.haptics ? "on" : ""}"><i></i></span></button>
        <button class="row" data-a="resetAll"><span class="row-t danger">Сбросить прогресс</span></button>
      </div>
      <p class="sheet-note">Одно безумное преступление · v0.2</p>
      <button class="btn sec" data-a="closeSheet">Готово</button>`);
  }

  function dawnSheet() {
    openSheet(`<div class="kicker">06:00</div><h2 class="sheet-h">Рассвет</h2>
      <p class="sheet-p">У ворот цирка мигают синие огни. Времени на поиски больше нет: назовите убийцу и предъявите то, что успели найти.</p>
      <button class="btn" data-a="closeSheet">К обвинению</button>`);
    S.tab = "accuse"; S.loc = S.sus = null; save();
  }

  /* ---------------- действия ---------------- */
  const act = {
    newgame() {
      if (inProgress()) confirmSheet("Новая игра?", "Текущее расследование будет потеряно.", "Начать заново", () => act.restart());
      else act.restart();
    },
    restart() { const st = S.settings; S = fresh(); S.settings = st; S.screen = "intro"; save(); render(); },
    continue() { S.screen = "game"; save(); render(); },
    toTitle() { S.screen = "title"; save(); render(); },
    settings: settingsSheet,
    toggleHaptics() { S.settings.haptics = !S.settings.haptics; save(); layer.querySelector(".switch").classList.toggle("on", S.settings.haptics); buzz(15); },
    resetAll() { closeSheet(); afterSheet = () => confirmSheet("Сбросить прогресс?", "Все найденные улики и ответы будут удалены.", "Сбросить", () => { localStorage.removeItem(KEY); S = fresh(); render(); }); },
    confirmOk() { const f = confirmFn; confirmFn = null; closeSheet(); if (f) f(); },
    introNext() {
      if (S.introStep < G.intro.length - 1) S.introStep++;
      else S.screen = "game";
      save(); render();
    },
    skipIntro() { S.screen = "game"; save(); render(); },
    tab(v) { S.tab = v; S.loc = S.sus = null; save(); render(); },
    back: goBack,
    openLoc(v) { S.loc = v; save(); render(); },
    openSus(v) { S.sus = v; justAsked = null; save(); render(); },
    look(v) {
      const [lid, sid] = v.split(".");
      const l = locById(lid), s = l.spots.find((x) => x.id === sid), k = v;
      let isNew = false;
      if (!S.looked[k]) {
        if (blockedByDawn()) return;
        S.looked[k] = true;
        isNew = addClue(s.clue);
        spend(G.costLook);
        if (s.clue && isNew) S.seen.push(s.clue);
        save(); render();
      }
      spotSheet(l, s, isNew);
      if (dawnPending) { dawnPending = false; afterSheet = dawnSheet; }
    },
    ask(v) {
      const [sid, qid] = v.split(".");
      const s = susById(sid), q = s.qs.find((x) => x.id === qid);
      if (!S.asked[v]) {
        if (blockedByDawn()) return;
        S.asked[v] = true;
        spend(G.costAsk);
        if (addClue(q.gives)) toast(`${icon(G.clues[q.gives].icon)} Новая улика: ${G.clues[q.gives].n}`);
      }
      S.log[sid] = (S.log[sid] || []).filter((x) => x !== qid).concat(qid);
      justAsked = qid;
      save(); render();
      const el = document.getElementById("qa-" + qid);
      if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
      if (dawnPending) { dawnPending = false; setTimeout(dawnSheet, 900); }
    },
    fileTab(v) { S.fileTab = v; save(); render(); },
    openClue: clueSheet,
    present(v) { closeSheet(); S.tab = "people"; S.loc = null; S.sus = v; justAsked = null; save(); render(); },
    closeSheet,
    accWho(v) { S.acc.who = v; save(); render(); },
    accPick(v) { S.acc[STEPS[S.acc.step]] = v; save(); render(); },
    accNext() { S.acc.step = Math.min(4, S.acc.step + 1); save(); render(); },
    accBack() { S.acc.step = Math.max(0, S.acc.step - 1); save(); render(); },
    accSign() { confirmSheet("Подписать?", `Вы обвиняете: ${susById(S.acc.who).n}.`, "Подписать", finish); },
  };

  function finish() {
    const a = S.acc, p = G.proof;
    const right = a.who === G.culprit;
    const got = { how: p.how.includes(a.how), when: p.when.includes(a.when), why: p.why.includes(a.why) };
    const n = Object.values(got).filter(Boolean).length;
    const miss = Object.entries(got).filter(([, v]) => !v).map(([k]) => ({ how: "способ", when: "возможность", why: "мотив" })[k]);
    let title, text;
    if (!right) { title = "Не тот человек"; text = `Вы обвинили: ${susById(a.who).n}. ${G.endings.wrong}`; }
    else if (n === 3) { title = "Дело раскрыто"; text = G.endings.win; }
    else { title = "Верно, но не доказано"; text = `${G.endings.partial} Не хватило доказательств: ${miss.join(", ")}.`; }
    S.ending = { right, stars: right ? n : 0, title, text, found: S.clues.length, asked: Object.keys(S.asked).length, time: S.time };
    S.screen = "ending";
    buzz(right && n === 3 ? [20, 60, 20, 60, 40] : 80);
    save(); render();
  }

  function goBack() {
    if (sheetOpen) { closeSheet(); return true; }
    if (S.screen === "intro") { S.screen = "title"; }
    else if (S.screen === "ending") { S.screen = "title"; }
    else if (S.screen === "game") {
      if (S.loc || S.sus) { S.loc = S.sus = null; }
      else if (S.tab === "accuse" && S.acc.step > 0) { S.acc.step--; }
      else if (S.tab !== "places") { S.tab = "places"; }
      else { S.screen = "title"; }
    } else return false;
    save(); render();
    return true;
  }

  function plural(n, a, b, c) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return a;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return b;
    return c;
  }

  /* ---------------- события ---------------- */
  document.getElementById("app").addEventListener("click", (e) => {
    const el = e.target.closest("[data-a]");
    if (!el || el.disabled) return;
    const f = act[el.dataset.a];
    if (f) { e.stopPropagation(); f(el.dataset.v, el); }
  });

  // системная кнопка «назад» на Android
  history.pushState({ g: 1 }, "");
  window.addEventListener("popstate", () => {
    if (goBack()) history.pushState({ g: 1 }, "");
  });

  // режим разработчика: #dev={"screen":"game",...}
  if (location.hash.startsWith("#dev=")) {
    try {
      const d = JSON.parse(decodeURIComponent(location.hash.slice(5)));
      S = Object.assign(fresh(), d);
      render();
      if (d.sheetClue) clueSheet(d.sheetClue);
      if (d.sheetSpot) { const [l, s] = d.sheetSpot.split("."); const L = locById(l); spotSheet(L, L.spots.find((x) => x.id === s), true); }
    } catch (err) { console.error(err); render(); }
  } else render();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
