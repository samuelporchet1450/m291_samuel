/* =========================================================
   RED LINE : logique de l'interface
   - Accueil : haut de page, humeurs, sélection paginée, playlists, artistes
   - Détail : playlist ou artiste (#/playlist/id, #/artist/id)
   - Recherche + filtre par humeur, formulaire « Propose un morceau »
   - Lecteur : vraie musique (dossier audio/), lecture simulée en secours
   Les données viennent des fichiers JSON (voir js/data.js).
   ========================================================= */

/* Si les JSON ne se chargent pas (réseau coupé dans le train, fichier
   manquant), on le dit clairement au lieu d'une page vide. */
function showLoadError(err) {
  console.warn("Red Line : données non chargées.", err);
  document.body.classList.add("load-failed");
  const box = document.createElement("div");
  box.className = "load-error";
  box.setAttribute("role", "alert");
  box.innerHTML = '<i class="ico ic-warning" aria-hidden="true"></i>' +
    "<p>Impossible de charger les playlists. Vérifie ta connexion, puis réessaie.</p>" +
    '<button class="btn btn--primary" type="button">Réessayer</button>';
  box.querySelector("button").addEventListener("click", () => location.reload());
  document.querySelector("main").prepend(box);
}

loadData().then(() => {
  const $ = (sel) => document.querySelector(sel);
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const reduceMotion = () => motionQuery.matches;

  const artistById = Object.fromEntries(ARTISTS.map((a) => [a.id, a]));
  const playlistById = Object.fromEntries(PLAYLISTS.map((p) => [p.id, p]));

  const toSec = (d) => { const [m, s] = d.split(":").map(Number); return m * 60 + s; };
  const toTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* ["RED", "LINE", "SESSION"] -> "Red Line Session" */
  const nice = (lines) => lines.join(" ").toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  const badges = (t) => (t.explicit ? '<abbr class="badge" title="Paroles explicites">E</abbr>' : "") +
    (t.favorite ? '<i class="ico ic-heart fav" title="Coup de cœur" role="img" aria-label="Coup de cœur"></i>' : "");
  const minutes = (tracks) => Math.round(tracks.reduce((s, t) => s + t.secs, 0) / 60);

  /* Chaque morceau connaît sa playlist, pour l'afficher et reconstruire la file */
  const ALL_TRACKS = PLAYLISTS.flatMap((p) =>
    p.tracks.map((t) => ({ ...t, playlist: p.id, mood: p.mood, tags: [...p.tags, ...t.tags], secs: toSec(t.duration) }))
  );
  const trackKey = (t) => String(t.id);

  /* Sélection : coups de cœur d'abord, puis les plus écoutés */
  const bySuggestion = (a, b) => (b.favorite - a.favorite) || (b.plays - a.plays);

  /* Pseudo-aléatoire stable (égaliseur) */
  const seeded = (str) => {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000;
  };

  /* Ligne de morceau réutilisée par la sélection et la page détail */
  const trackRow = (t, num, sub) => `
    <li data-key="${esc(trackKey(t))}">
      <button type="button" class="track">
        <span class="track__num">${pad(num)}</span>
        <span class="track__main">
          <span class="track__title">${esc(t.title)}${badges(t)}</span>
          <span class="track__artist">${esc(sub)}</span>
        </span>
        <span class="track__mood">${esc(t.mood)}</span>
        <span class="track__dur">${t.duration}</span>
      </button>
    </li>`;

  /* ================= HAUT DE PAGE ================= */
  const featured = PLAYLISTS.find((p) => p.featured) || PLAYLISTS[0];
  $("#hero-cover").src = featured.image;
  $("#hero-caption").textContent = `${nice(featured.title)}, ${featured.mood.toLowerCase()}`;
  $("#hero-cta").href = $("#hero-media").href = `#/playlist/${featured.id}`;
  /* ================= SÉLECTEUR D'ÉMOTION ================= */
  /* Une carte par humeur (icône définie dans playlists.json). Un clic choisit
     l'émotion et filtre « Pour toi », un 2e clic sur la même carte la retire. */
  let activeMood = "";

  $("#mood-list").innerHTML = PLAYLISTS.map((p) => `
    <button type="button" class="mood" data-mood="${esc(p.mood)}" data-icon="${esc(p.icon)}" aria-pressed="false">
      <i class="ico ic-${esc(p.icon)} mood__icon" aria-hidden="true"></i>
      <span class="mood__name">${esc(p.mood)}</span>
      <span class="mood__meta">${esc(nice(p.title))}</span>
    </button>`).join("");

  function setMood(mood) {
    activeMood = mood;
    document.querySelectorAll("#mood-list .mood").forEach((b) => {
      const on = b.dataset.mood === mood;
      b.setAttribute("aria-pressed", String(on));
      b.querySelector(".mood__icon").className = `ico ic-${b.dataset.icon}${on ? "-fill" : ""} mood__icon`;
    });
    const p = PLAYLISTS.find((x) => x.mood === mood);
    $("#mood-chip-icon").className = p ? `ico ic-${p.icon}-fill` : "ico ic-smiley";
    $("#mood-chip-label").textContent = p ? p.mood : "Ton humeur";
    $("#mood-chip").classList.toggle("is-set", Boolean(p));
    $("#mood-chip").setAttribute("aria-label", p ? `Humeur choisie : ${p.mood}. Changer d'humeur` : "Choisir ton humeur");
    $("#mood-reset").hidden = !p;
    suggPage = 0;
    renderSuggestions();
  }

  $("#mood-list").addEventListener("click", (e) => {
    const b = e.target.closest(".mood");
    if (b) setMood(b.dataset.mood === activeMood ? "" : b.dataset.mood);
  });
  $("#mood-reset").addEventListener("click", () => setMood(""));

  /* Pastille du haut et bouton « Choisir une humeur » : mènent au sélecteur */
  function goToMoods() {
    const show = () => {
      $("#moods").scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
      $("#t-moods").focus({ preventScroll: true });
    };
    if ($("#view-home").hidden) {
      /* On attend que le routeur ait réaffiché l'accueil (il remonte en haut de page) */
      window.addEventListener("hashchange", () => setTimeout(show, 0), { once: true });
      location.hash = "#/";
    } else show();
  }
  $("#mood-chip").addEventListener("click", goToMoods);
  $("#hero-moods").addEventListener("click", goToMoods);

  /* ================= SÉLECTION « POUR TOI » ================= */
  const PER_PAGE = 5;
  let suggPage = 0;
  let suggTracks = [];

  let query = "";

  /* Recherche sans tenir compte des majuscules, des accents ni des espaces en trop :
     « COLERE  » trouve « Colère froide ». */
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const matchTrack = (t) => {
    if (activeMood && t.mood !== activeMood) return false;
    if (!query) return true;
    const haystack = norm([t.title, artistById[t.artist].name, t.mood, ...t.tags].join(" "));
    return query.split(/\s+/).every((word) => haystack.includes(word));
  };

  $("#search").addEventListener("input", (e) => {
    query = norm(e.target.value);
    suggPage = 0;
    renderSuggestions();
  });
  /* Entrée dans le champ : pas de rechargement de page */
  $("#search-form").addEventListener("submit", (e) => e.preventDefault());

  /* Mots proposés quand rien n'est trouvé : on retire l'humeur et on cherche le mot */
  $("#sugg-empty").addEventListener("click", (e) => {
    const b = e.target.closest("[data-try]");
    if (!b) return;
    $("#search").value = b.dataset.try;
    query = norm(b.dataset.try);
    setMood("");
  });

  function renderSuggestions() {
    suggTracks = ALL_TRACKS.filter(matchTrack).sort(bySuggestion);
    const pages = Math.max(1, Math.ceil(suggTracks.length / PER_PAGE));
    suggPage = Math.min(suggPage, pages - 1);
    const start = suggPage * PER_PAGE;

    $("#sugg-list").innerHTML = suggTracks.slice(start, start + PER_PAGE)
      .map((t, i) => trackRow(t, start + i + 1, artistById[t.artist].name)).join("");
    $("#sugg-empty").hidden = suggTracks.length > 0;
    /* Humeur choisie : affichée une seule fois en haut, retirée des lignes */
    $("#sugg-list").classList.toggle("is-one-mood", Boolean(activeMood));
    $("#sugg-count").textContent = !suggTracks.length ? ""
      : activeMood ? `${activeMood}, ${suggTracks.length} morceaux` : `${suggTracks.length} morceaux`;
    $("#sugg-pager").innerHTML = pages > 1 ? `
      <button type="button" data-step="-1" aria-label="Page précédente" ${suggPage === 0 ? "disabled" : ""}><i class="ico ic-caret-left" aria-hidden="true"></i></button>
      <span class="pager__label">${suggPage + 1} sur ${pages}</span>
      <button type="button" data-step="1" aria-label="Page suivante" ${suggPage === pages - 1 ? "disabled" : ""}><i class="ico ic-caret-right" aria-hidden="true"></i></button>` : "";
    markPlaying();
  }

  $("#sugg-pager").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-step]");
    if (!b || b.disabled) return;
    suggPage += Number(b.dataset.step);
    renderSuggestions();
  });

  function bindList(list, getTracks) {
    list.addEventListener("click", (e) => {
      const li = e.target.closest("li[data-key]");
      if (!li) return;
      const tracks = getTracks();
      player.load(tracks, tracks.findIndex((t) => trackKey(t) === li.dataset.key));
    });
  }
  bindList($("#sugg-list"), () => suggTracks);

  /* ================= PLAYLISTS ET ARTISTES ================= */
  /* La playlist mise en avant est déjà en haut de page : dans la grille,
     elle passe en dernier pour que la grande case montre une autre humeur. */
  const gridOrder = [...PLAYLISTS.filter((p) => p !== featured), featured];

  function renderGrids(list = gridOrder) {
    $("#playlist-grid").innerHTML = list.map((p) => `
      <li><a class="tile" href="#/playlist/${p.id}">
        <span class="cover"><img src="${p.image}" alt="" loading="lazy" width="900" height="1100"></span>
        <span>
          <span class="tile__title">${esc(nice(p.title))}</span>
          <span class="tile__meta">${esc(p.mood)}, ${p.tracks.length} titres</span>
        </span>
      </a></li>`).join("") || `<li class="empty">Aucune playlist ne correspond.</li>`;

    $("#artist-grid").innerHTML = ARTISTS.map((a) => `
      <li><a class="person" href="#/artist/${a.id}">
        <span class="cover"><img src="${a.image}" alt="" loading="lazy" width="500" height="500"></span>
        <span>
          <span class="person__name">${esc(a.name)}</span>
          <span class="person__genre">${esc(a.genre)}</span>
        </span>
      </a></li>`).join("");
  }

  /* Lien d'évitement : le # de l'URL sert au routeur, on déplace donc le focus en JS */
  $(".skip-link").addEventListener("click", (e) => {
    e.preventDefault();
    ($("#view-home").hidden ? $("#detail-title") : $("#t-sugg")).focus();
  });

  /* ================= VUE DÉTAIL ================= */
  const EQ_BARS = 14;
  let eqBars = [];
  let detailTracks = [];

  function buildEq(seed) {
    const r = seeded(seed);
    $("#player-eq").innerHTML = Array.from({ length: EQ_BARS }, () => "<i></i>").join("");
    eqBars = [...$("#player-eq").children].map((el) => {
      const base = 28 + r() * 62;
      el.style.transform = `scaleY(${base / 100})`;
      return { el, base, cur: base, phase: r() * Math.PI * 2, speed: 1.5 + r() * 3 };
    });
  }

  function showDetail(kind, id) {
    let title, desc, tracks, label, image;
    if (kind === "playlist" && playlistById[id]) {
      const p = playlistById[id];
      title = nice(p.title).split(" "); desc = p.desc; label = p.mood; image = p.image;
      tracks = ALL_TRACKS.filter((t) => t.playlist === id);
    } else if (kind === "artist" && artistById[id]) {
      const a = artistById[id];
      title = a.name.split(" "); label = a.genre; image = a.image;
      tracks = ALL_TRACKS.filter((t) => t.artist === id);
      const moods = [...new Set(tracks.map((t) => t.mood.toLowerCase()))];
      desc = `Présent dans ${moods.length} humeurs : ${moods.join(", ")}.`;
    } else {
      location.hash = "#/";
      return;
    }

    detailTracks = tracks;
    $("#detail-cover").src = image;
    $("#detail-label").textContent = label;
    $("#detail-title").textContent = title.join(" ");
    $("#detail-desc").textContent = desc;
    $("#detail-meta").textContent = `${tracks.length} titres, ${minutes(tracks)} min`;
    $("#detail-tracks").classList.toggle("is-one-mood", kind === "playlist");
    $("#detail-tracks").innerHTML = tracks.map((t, i) =>
      trackRow(t, i + 1, kind === "playlist" ? artistById[t.artist].name : t.mood)).join("");
    document.title = `${title.join(" ")} | Red Line`;
    markPlaying();
  }

  bindList($("#detail-tracks"), () => detailTracks);
  $("#detail-play").addEventListener("click", () => player.load(detailTracks, 0));

  /* Égaliseur du lecteur : bouge quand ça joue, reste figé sinon (et avec « réduire les animations »).
     On anime scaleY (GPU) et on lisse vers la cible pour éviter le scintillement. */
  function animateEq(now) {
    if (player.playing && !reduceMotion() && eqBars.length) {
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
    if (detail) showDetail(kind, id);
    else document.title = "Red Line | Playlists par humeur";
    scrollTo({ top: 0, behavior: "instant" });
  }

  /* ================= LECTEUR ================= */
  const el = {
    root: $("#player"), title: $("#player-title"), artist: $("#player-artist"), cover: $("#player-cover"),
    play: $("#btn-play"), fill: $("#progress-fill"), knob: $("#progress-knob"), bar: $("#progress"),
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
      buildEq(String(t.id)); /* chaque morceau a sa propre silhouette d'égaliseur */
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
      el.title.textContent = t.title;
      el.artist.textContent = `${artistById[t.artist].name}, ${t.mood.toLowerCase()}`;
      el.root.title = t.credit ? `Musique : « ${t.credit.title} », ${t.credit.author} (incompetech.com), CC BY 4.0` : "";
      el.cover.src = playlistById[t.playlist].image;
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
      el.bar.setAttribute("aria-valuetext", `${toTime(this.pos)} sur ${toTime(this.duration)}`);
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
    document.querySelectorAll("li[data-key]").forEach((li) =>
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

  /* Espace = lecture / pause (hors champ de saisie et boutons) */
  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && player.track && !e.target.closest("input, button, a, [role=slider]")) {
      e.preventDefault();
      player.toggle();
    }
  });

  /* ================= RÉVÉLATION AU DÉFILEMENT ================= */
  const revealer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealer.unobserve(entry.target);
      }
    }
  }, { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll("[data-reveal]").forEach((s) => revealer.observe(s));

  /* ================= CRÉDITS MUSIQUE (licence CC BY 4.0) ================= */
  const credits = [...new Map(ALL_TRACKS.filter((t) => t.credit).map((t) => [t.credit.title, t.credit])).values()];
  $("#credits").innerHTML = credits.length
    ? `Musique : ${credits.map((c) => `« ${esc(c.title)} »`).join(", ")}, par ${esc(credits[0].author)} ` +
      `(<a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>), sous licence ` +
      `<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Creative Commons Attribution 4.0</a>. ` +
      `Les titres et artistes affichés sur le site sont fictifs.`
    : "";

  /* ================= FORMULAIRE « PROPOSE UN MORCEAU » ================= */
  /* Validé en JavaScript : les erreurs s'écrivent dans #erreurs (jamais d'alert),
     le champ fautif est encadré ET nommé dans le message (pas la couleur seule). */
  const form = $("#propose-form");
  const fields = { titre: $("#f-titre"), artiste: $("#f-artiste"), humeur: $("#f-humeur") };
  PLAYLISTS.forEach((p) => fields.humeur.add(new Option(p.mood, p.mood)));

  function validate() {
    const errors = [];
    const titre = fields.titre.value.trim();
    if (!titre) errors.push(["titre", "Écris le titre du morceau."]);
    else if (titre.length < 2) errors.push(["titre", "Le titre doit faire au moins 2 caractères."]);
    else if (titre.length > 60) errors.push(["titre", "Le titre doit faire 60 caractères au plus."]);
    if (!fields.artiste.value.trim()) errors.push(["artiste", "Écris le nom de l’artiste."]);
    if (!fields.humeur.value) errors.push(["humeur", "Choisis une humeur dans la liste."]);
    return errors;
  }

  /* Petite boîte de message (erreur ou confirmation), construite sans innerHTML
     pour que le texte tapé par la personne reste du texte. */
  function message(kind, icon, content) {
    const box = document.createElement("div");
    box.className = `form-msg form-msg--${kind}`;
    const i = document.createElement("i");
    i.className = `ico ${icon}`;
    i.setAttribute("aria-hidden", "true");
    box.append(i, content);
    return box;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const errors = validate();
    const bad = new Set(errors.map(([name]) => name));
    Object.entries(fields).forEach(([name, input]) => input.setAttribute("aria-invalid", String(bad.has(name))));
    $("#erreurs").replaceChildren();
    $("#confirmation").replaceChildren();

    if (errors.length) {
      const list = document.createElement("ul");
      errors.forEach(([, text]) => { const li = document.createElement("li"); li.textContent = text; list.append(li); });
      $("#erreurs").append(message("error", "ic-warning", list));
      fields[errors[0][0]].focus();
      return;
    }

    const p = document.createElement("p");
    p.style.margin = "0";
    const strong = document.createElement("strong");
    strong.textContent = "Proposition envoyée. ";
    p.append(strong, `Merci ! « ${fields.titre.value.trim()} » de ${fields.artiste.value.trim()} est proposé pour l’humeur ${fields.humeur.value}.`);
    $("#confirmation").append(message("ok", "ic-check", p));
    form.reset();
    /* Test croisé (Mathias) : il ne voyait pas la confirmation et renvoyait.
       On fait défiler jusqu'au message pour qu'il soit toujours à l'écran. */
    $("#confirmation").scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });

    /* Pas de double envoi : le bouton dit que c'est fait et se bloque 4 secondes */
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Proposition envoyée";
    setTimeout(() => {
      submit.disabled = false;
      submit.textContent = "Envoyer la proposition";
    }, 4000);
  });

  /* Dès qu'un champ fautif est corrigé, il perd son cadre d'erreur */
  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") e.target.setAttribute("aria-invalid", "false");
  });

  /* ================= INIT ================= */
  renderSuggestions();
  renderGrids();
  document.querySelectorAll("[aria-busy]").forEach((n) => n.setAttribute("aria-busy", "false"));
  window.addEventListener("hashchange", route);
  route();
  requestAnimationFrame(animateEq);
}).catch(showLoadError);
