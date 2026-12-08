/* =========================================================
   RED LINE : logique de l'interface
   - Accueil : hero (slides), suggestions paginées, grilles
   - Détail : playlist ou artiste (#/playlist/id, #/artist/id)
   - Lecteur : lecture simulée (pas encore de fichiers audio)
   Les données viennent des fichiers JSON (voir js/data.js).
   ========================================================= */

/* Si les JSON ne se chargent pas (site ouvert en double-clic, fichier
   manquant ou erreur de syntaxe), on l'affiche au lieu d'une page vide. */
function showLoadError(err) {
  console.error(err);
  document.body.classList.add("load-failed");
  const box = document.createElement("p");
  box.className = "load-error";
  box.textContent = `Impossible de charger les données (${err.message}). ` +
    "Ouvre le site avec le serveur local (static-server.ps1), pas en double-cliquant sur index.html.";
  document.body.prepend(box);
}

loadData().then(() => {
  const $ = (sel) => document.querySelector(sel);
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const reduceMotion = () => motionQuery.matches;

  const artistById = Object.fromEntries(ARTISTS.map((a) => [a.id, a]));
  const playlistById = Object.fromEntries(PLAYLISTS.map((p) => [p.id, p]));

  const toSec = (d) => { const [m, s] = d.split(":").map(Number); return m * 60 + s; };
  const badges = (t) => (t.explicit ? ' <abbr class="badge" title="Paroles explicites">E</abbr>' : "") +
    (t.favorite ? ' <span class="fav" title="Coup de cœur">♥</span>' : "");
  const toTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  const pad = (n) => String(n).padStart(2, "0");
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* Chaque morceau connaît sa playlist, pour l'afficher et reconstruire la file */
  const ALL_TRACKS = PLAYLISTS.flatMap((p) =>
    p.tracks.map((t) => ({ ...t, playlist: p.id, mood: p.mood, tags: [...p.tags, ...t.tags], secs: toSec(t.duration) }))
  );
  const trackKey = (t) => String(t.id);

  /* Suggestions : coups de cœur d'abord, puis les plus écoutés */
  const bySuggestion = (a, b) => (b.favorite - a.favorite) || (b.plays - a.plays);

  /* Pseudo-aléatoire stable, pour que les pochettes restent les mêmes */
  const seeded = (str) => {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000;
  };

  /* ================= TITRES AJUSTÉS ================= */
  /* La taille CSS (clamp) sert de maximum ; si la ligne la plus longue
     dépasse le conteneur, on réduit la police juste ce qu'il faut. */
  function fitTitle(h1) {
    if (!h1 || !h1.offsetParent) return;
    h1.style.fontSize = "";
    const max = parseFloat(getComputedStyle(h1).fontSize);
    const widest = Math.max(...[...h1.children].map((s) => s.scrollWidth));
    const avail = h1.clientWidth;
    if (widest > avail) h1.style.fontSize = `${Math.floor(max * avail / widest)}px`;
  }
  const fitAll = () => document.querySelectorAll(".big-title").forEach(fitTitle);

  new ResizeObserver(fitAll).observe(document.body);
  document.fonts.ready.then(fitAll);

  /* ================= HERO ================= */
  let slideIndex = 0;
  let slideTimer;

  /* Fondu croisé : l'ancienne slide s'efface par-dessus (200 ms) pendant que la
     nouvelle entre, au lieu de disparaître d'un coup. */
  function renderSlide(i) {
    slideIndex = i;
    const s = HERO_SLIDES[i];
    const box = $("#hero-slides");
    box.querySelectorAll(".slide.is-leaving").forEach((n) => n.remove());
    const old = box.querySelector(".slide");
    if (old) {
      old.classList.add("is-leaving");
      old.setAttribute("aria-hidden", "true");
      setTimeout(() => old.remove(), 220);
    }
    box.insertAdjacentHTML("beforeend", `
      <div class="slide">
        <h1 class="big-title">${s.lines.map((l) => `<span>${esc(l)}</span>`).join("")}</h1>
        <p class="slide__sub">${esc(s.sub)}</p>
        ${s.playlist ? `<a class="slide__cta" href="#/playlist/${s.playlist}">▶ Écouter</a>` : ""}
      </div>`);
    document.querySelectorAll("#hero-dots button").forEach((b, j) =>
      b.setAttribute("aria-selected", String(j === i)));
    fitTitle(box.querySelector(".slide:not(.is-leaving) .big-title"));
  }

  /* Défilement auto toutes les 6 s, en pause quand on survole ou qu'on navigue
     au clavier dans le haut de page, et quand l'onglet est caché (WCAG 2.2.2). */
  const hero = $(".hero");
  const autoplayPaused = () => document.hidden || hero.matches(":hover, :focus-within");

  function startSlides() {
    clearInterval(slideTimer);
    if (reduceMotion()) return;
    slideTimer = setInterval(() => {
      if (!autoplayPaused()) renderSlide((slideIndex + 1) % HERO_SLIDES.length);
    }, 6000);
  }
  /* Si le réglage « réduire les animations » change pendant la visite */
  motionQuery.addEventListener("change", () => { if (!$("#view-home").hidden) startSlides(); });

  $("#hero-dots").innerHTML = HERO_SLIDES.map((_, i) =>
    `<button role="tab" aria-label="Diapositive ${i + 1}" data-i="${i}"></button>`).join("");
  $("#hero-dots").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    renderSlide(Number(b.dataset.i));
    startSlides();
  });

  /* ================= SUGGESTIONS ================= */
  const PER_PAGE = 4;
  let suggPage = 0;
  let suggTracks = [...ALL_TRACKS].sort(bySuggestion);

  function renderSuggestions() {
    const pages = Math.max(1, Math.ceil(suggTracks.length / PER_PAGE));
    suggPage = Math.min(suggPage, pages - 1);
    const slice = suggTracks.slice(suggPage * PER_PAGE, suggPage * PER_PAGE + PER_PAGE);

    $("#sugg-list").innerHTML = slice.map((t, i) => `
      <li data-key="${esc(trackKey(t))}">
        <button type="button">
          <span class="num">${pad(suggPage * PER_PAGE + i + 1)}</span>
          <span class="name">${esc(t.title)}${badges(t)}</span>
          <span class="mood">${esc(t.mood)}</span>
        </button>
        <span class="dur">${t.duration}</span>
      </li>`).join("");

    $("#sugg-empty").hidden = suggTracks.length > 0;
    $("#sugg-pager").innerHTML = suggTracks.length > PER_PAGE
      ? Array.from({ length: pages }, (_, i) =>
          `<button aria-label="Page ${i + 1}" data-p="${i}" ${i === suggPage ? 'aria-current="true"' : ""}></button>`).join("")
      : "";
    markPlaying();
  }

  $("#sugg-pager").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    suggPage = Number(b.dataset.p);
    renderSuggestions();
  });

  $("#sugg-list").addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    const i = suggTracks.findIndex((t) => trackKey(t) === li.dataset.key);
    player.load(suggTracks, i);
  });

  /* ================= GRILLES ================= */
  const hues = ["#ff2a40", "#ff7a6b", "#c4122b", "#ff4d5e", "#8f0f22", "#ff9a7a"];

  function barsHtml(seed, n = 12) {
    const r = seeded(seed);
    return Array.from({ length: n }, () => `<i style="height:${20 + r() * 80}%"></i>`).join("");
  }

  function renderGrids(list = PLAYLISTS) {
    $("#playlist-grid").innerHTML = list.map((p, i) => {
      const r = seeded(p.id);
      return `
      <li style="--i:${i}"><a class="card" href="#/playlist/${p.id}"
             style="--c1:${hues[i % hues.length]};--gx:${Math.round(r() * 100)}%;--gy:${Math.round(r() * 60)}%">
        <span class="card__bars" aria-hidden="true">${barsHtml(p.id)}</span>
        <span class="card__title">${esc(p.title.slice(0, 2).join(" "))}</span>
        <span class="card__meta">${esc(p.mood)}</span>
      </a></li>`;
    }).join("") || `<li class="empty">Aucune playlist.</li>`;

    $("#artist-grid").innerHTML = ARTISTS.map((a, i) => `
      <li style="--i:${i}"><a class="card card--artist" href="#/artist/${a.id}" style="--c1:${hues[(i + 3) % hues.length]};--gx:80%;--gy:90%">
        <span class="card__initials" aria-hidden="true">${a.name.split(" ").map((w) => w[0]).join("")}</span>
        <span class="card__title">${esc(a.name)}</span>
        <span class="card__meta">${esc(a.genre)}</span>
      </a></li>`).join("");
  }

  /* ================= RECHERCHE MOOD ================= */
  $(".search").addEventListener("submit", (e) => e.preventDefault());

  /* Lien d'évitement : le # de l'URL sert au routeur, on déplace donc le focus en JS */
  $(".skip-link").addEventListener("click", (e) => {
    e.preventDefault();
    const target = $("#view-home").hidden ? $("#detail-title") : $("#t-sugg");
    target.setAttribute("tabindex", "-1");
    target.focus();
  });
  $("#search-input").addEventListener("input", (e) => {
    const q = norm(e.target.value.trim());
    const match = (t) => !q || [t.title, t.mood, artistById[t.artist].name, ...t.tags].some((s) => norm(s).includes(q));
    suggTracks = ALL_TRACKS.filter(match).sort(bySuggestion);
    suggPage = 0;
    renderSuggestions();
    renderGrids(PLAYLISTS.filter((p) => !q || [p.mood, ...p.title, ...p.tags].some((s) => norm(s).includes(q))));
  });

  /* ================= VUE DÉTAIL ================= */
  const EQ_BARS = 48;
  let eqBars = [];
  let detailTracks = [];

  function buildEq(seed) {
    const r = seeded(seed);
    $("#detail-eq").innerHTML = Array.from({ length: EQ_BARS }, () => "<i></i>").join("");
    eqBars = [...$("#detail-eq").children].map((el) => {
      const base = 28 + r() * 62;
      el.style.transform = `scaleY(${base / 100})`;
      return { el, base, cur: base, phase: r() * Math.PI * 2, speed: 1.5 + r() * 3 };
    });
  }

  function showDetail(kind, id) {
    let title, desc, tracks, label;
    if (kind === "playlist" && playlistById[id]) {
      const p = playlistById[id];
      title = p.title; desc = p.desc; label = `MOOD : ${p.mood.toUpperCase()}`;
      tracks = ALL_TRACKS.filter((t) => t.playlist === id);
    } else if (kind === "artist" && artistById[id]) {
      const a = artistById[id];
      title = a.name.toUpperCase().split(" "); label = "PLAYED ON REPEAT";
      tracks = ALL_TRACKS.filter((t) => t.artist === id);
      desc = `${a.genre}. ${tracks.length} morceaux répartis dans ${new Set(tracks.map((t) => t.mood)).size} humeurs différentes.`;
    } else {
      location.hash = "#/";
      return;
    }

    detailTracks = tracks;
    $("#detail-title").innerHTML = title.map((l) => `<span>${esc(l)}</span>`).join("");
    $("#detail-desc").textContent = desc;
    fitTitle($("#detail-title"));
    $("#detail-label").textContent = label;
    $("#detail-tracks").innerHTML = tracks.map((t, i) => `
      <li data-key="${esc(trackKey(t))}"><button type="button">
        <span class="num">${pad(i + 1)}</span>
        <span>${esc(t.title)}${badges(t)}${kind === "playlist" ? `<span class="artist">${esc(artistById[t.artist].name)}</span>` : `<span class="artist">${esc(t.mood)}</span>`}</span>
        <span class="dur">${t.duration}</span>
      </button></li>`).join("");
    buildEq(id);
    document.title = `${title.join(" ")} | Red Line`;
    markPlaying();
  }

  $("#detail-tracks").addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    player.load(detailTracks, detailTracks.findIndex((t) => trackKey(t) === li.dataset.key));
  });

  /* Égaliseur : bouge quand ça joue, reste figé sinon (et avec « réduire les animations »).
     On anime scaleY (GPU) et on lisse vers la cible pour éviter le scintillement. */
  function animateEq(now) {
    if (player.playing && !reduceMotion() && !$("#view-detail").hidden) {
      const t = now / 1000;
      for (const b of eqBars) {
        const target = Math.min(100, b.base * (0.55 + 0.45 * Math.abs(Math.sin(t * b.speed + b.phase))) + Math.random() * 8);
        b.cur += (target - b.cur) * 0.25;
        b.el.style.transform = `scaleY(${(b.cur / 100).toFixed(3)})`;
      }
    }
    requestAnimationFrame(animateEq);
  }

  /* ================= ROUTEUR ================= */
  function route() {
    const [, kind, id] = location.hash.match(/^#\/(playlist|artist)\/([\w-]+)/) || [];
    const detail = Boolean(kind);
    $("#view-home").hidden = detail;
    $("#view-detail").hidden = !detail;
    if (detail) {
      clearInterval(slideTimer);
      showDetail(kind, id);
    } else {
      document.title = "Red Line | Playlists par humeur";
      startSlides();
    }
    scrollTo({ top: 0, behavior: "instant" });
  }

  /* ================= LECTEUR ================= */
  const el = {
    root: $("#player"), title: $("#player-title"), play: $("#btn-play"),
    fill: $("#progress-fill"), knob: $("#progress-knob"), bar: $("#progress"),
    cur: $("#time-cur"), tot: $("#time-tot")
  };

  /* Largeur de la barre gardée en mémoire : on ne la mesure pas à chaque image */
  let barWidth = 0;
  new ResizeObserver(([entry]) => {
    barWidth = entry.contentRect.width;
    if (player.track) player.renderTime();
  }).observe(el.bar);

  /* Vrai son : un seul élément <audio> pour tout le site.
     Si un morceau n'a pas de fichier, on garde la lecture simulée en secours. */
  const audio = new Audio();
  audio.preload = "metadata";

  const player = {
    queue: [], index: 0, pos: 0, playing: false, last: 0,

    get track() { return this.queue[this.index]; },
    /* Durée réelle du fichier une fois connue, sinon celle du JSON */
    get duration() {
      return this.track.audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : this.track.secs;
    },

    load(queue, index) {
      if (index < 0 || !queue.length) return;
      this.queue = queue.slice();
      this.index = index;
      el.root.hidden = false;
      document.body.classList.add("has-player");
      this.cue();
      this.play();
    },
    /* Prépare le morceau courant (plusieurs titres partagent un fichier : on repart de 0) */
    cue() {
      const t = this.track;
      this.pos = 0;
      if (t.audio) {
        const src = new URL(t.audio, location.href).href;
        if (audio.src !== src) audio.src = src;
        audio.currentTime = 0;
      } else {
        audio.removeAttribute("src");
        audio.load();
      }
      this.render();
    },
    play() {
      this.playing = true;
      this.last = performance.now();
      if (this.track.audio) {
        audio.play().catch(() => { this.playing = false; this.render(); });
      }
      this.render();
    },
    pause() { this.playing = false; audio.pause(); this.render(); },
    toggle() { this.playing ? this.pause() : this.play(); },
    next() {
      this.index = (this.index + 1) % this.queue.length;
      this.cue();
      if (this.playing) this.play();
    },
    prev() {
      if (this.pos <= 3) this.index = (this.index - 1 + this.queue.length) % this.queue.length;
      this.cue();
      if (this.playing) this.play();
    },
    seek(ratio) {
      this.pos = Math.max(0, Math.min(1, ratio)) * this.duration;
      if (this.track.audio) audio.currentTime = this.pos;
      this.renderTime();
    },

    tick(now) {
      if (this.playing && this.track) {
        if (this.track.audio) {
          this.pos = audio.currentTime;
        } else {
          this.pos += (now - this.last) / 1000;
          if (this.pos >= this.track.secs) this.next();
        }
        this.renderTime();
      }
      this.last = now;
    },

    render() {
      const t = this.track;
      if (!t) return;
      el.title.textContent = `${t.title} - ${artistById[t.artist].name}`;
      el.root.title = t.credit ? `Musique : « ${t.credit.title} », ${t.credit.author} (incompetech.com), CC BY 4.0` : "";
      el.tot.textContent = toTime(this.duration);
      el.root.classList.toggle("is-paused", !this.playing);
      el.play.setAttribute("aria-label", this.playing ? "Pause" : "Lecture");
      this.renderTime();
      markPlaying();
    },
    renderTime() {
      const ratio = Math.min(1, this.pos / this.duration);
      if (!barWidth) barWidth = el.bar.clientWidth; // lecteur tout juste affiché
      el.fill.style.transform = `translateY(-50%) scaleX(${ratio.toFixed(4)})`;
      el.knob.style.translate = `${(ratio * barWidth).toFixed(1)}px 0`;
      el.cur.textContent = toTime(this.pos);
      el.bar.setAttribute("aria-valuenow", Math.round(ratio * 100));
    }
  };

  /* Événements du fichier audio */
  audio.addEventListener("loadedmetadata", () => { if (player.track) player.render(); });
  /* timeupdate continue même quand l'onglet est en arrière-plan (la boucle d'animation, elle, s'arrête) */
  audio.addEventListener("timeupdate", () => {
    if (player.track && player.track.audio) { player.pos = audio.currentTime; player.renderTime(); }
  });
  audio.addEventListener("ended", () => player.next());
  audio.addEventListener("error", () => {
    if (!player.track || !player.track.audio) return;
    console.warn(`Fichier audio introuvable : ${player.track.audio}`);
    player.playing = false;
    player.render();
  });

  function markPlaying() {
    const key = player.track && trackKey(player.track);
    document.querySelectorAll("[data-key]").forEach((li) =>
      li.classList.toggle("is-playing", li.dataset.key === key));
  }

  (function loop(now) { player.tick(now); requestAnimationFrame(loop); })(performance.now());

  el.play.addEventListener("click", () => player.toggle());
  $("#btn-next").addEventListener("click", () => player.next());
  $("#btn-prev").addEventListener("click", () => player.prev());

  /* Barre de progression : clic, glisser, clavier */
  const ratioAt = (e) => { const r = el.bar.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  el.bar.addEventListener("pointerdown", (e) => {
    el.bar.setPointerCapture(e.pointerId);
    player.seek(ratioAt(e));
    const move = (ev) => player.seek(ratioAt(ev));
    el.bar.addEventListener("pointermove", move);
    el.bar.addEventListener("pointerup", () => el.bar.removeEventListener("pointermove", move), { once: true });
  });
  el.bar.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 5, ArrowLeft: -5 }[e.key];
    if (step) { e.preventDefault(); player.seek((player.pos + step) / player.track.secs); }
  });

  /* Espace = lecture / pause (hors champ de saisie) */
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && player.track && !e.target.closest("input, button, [role=slider]")) {
      e.preventDefault();
      player.toggle();
    }
  });

  /* ================= CRÉDITS MUSIQUE (licence CC BY 4.0) ================= */
  const credits = [...new Map(ALL_TRACKS.filter((t) => t.credit).map((t) => [t.credit.title, t.credit])).values()];
  $("#credits").innerHTML = credits.length
    ? `Musique : ${credits.map((c) => `« ${esc(c.title)} »`).join(", ")}, par ${esc(credits[0].author)} ` +
      `(<a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>), sous licence ` +
      `<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Creative Commons Attribution 4.0</a>. ` +
      `Les titres et artistes affichés sur le site sont fictifs.`
    : "";

  /* ================= INIT ================= */
  renderSlide(0);
  renderSuggestions();
  renderGrids();
  /* Cascade d'entrée des cartes au premier affichage seulement (pas à chaque recherche) */
  const grids = document.querySelectorAll(".grid");
  grids.forEach((g) => g.classList.add("is-entering"));
  setTimeout(() => grids.forEach((g) => g.classList.remove("is-entering")), 800);
  document.querySelectorAll("[aria-busy]").forEach((n) => n.setAttribute("aria-busy", "false"));
  window.addEventListener("hashchange", route);
  route();
  requestAnimationFrame(animateEq);
}).catch(showLoadError);
