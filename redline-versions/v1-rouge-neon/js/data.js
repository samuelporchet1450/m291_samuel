/* =========================================================
   RED LINE : chargement des données
   Le contenu vit dans les fichiers JSON du dossier data/ :
   - data/data.json      : les 30 morceaux
   - data/playlists.json : les 6 playlists (une par humeur)
   - data/artistes.json  : les 6 artistes
   loadData() les lit et les convertit au format utilisé par app.js.
   ========================================================= */

let ARTISTS = [];
let PLAYLISTS = [];

/* Slides du hero (les points en bas à droite) : texte d'interface, pas du contenu */
const HERO_SLIDES = [
  { lines: ["RED", "LINE"], sub: "Les playlists qui te correspondent à 100%" },
  { lines: ["PICK", "A MOOD"], sub: "Tape une émotion dans MOOD, on s'occupe du reste" },
  { lines: ["PLAY", "ON LOOP"], sub: "Red Line Session, la playlist la plus écoutée cette semaine", playlist: "red-line" }
];

async function loadData() {
  const get = async (file) => {
    const res = await fetch(file);
    if (!res.ok) throw new Error(`${file} : erreur ${res.status}`);
    return res.json();
  };

  const [morceaux, playlists, artistes] = await Promise.all([
    get("data/data.json"),
    get("data/playlists.json"),
    get("data/artistes.json")
  ]);

  const toTime = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  ARTISTS = artistes.map((a) => ({ id: a.id, name: a.nom, genre: a.genre }));

  PLAYLISTS = playlists
    .sort((a, b) => a.ordre - b.ordre)
    .map((p) => ({
      id: p.id,
      title: p.titre,
      mood: p.humeur,
      tags: p.tags,
      desc: p.description,
      tracks: morceaux
        .filter((m) => m.playlistId === p.id)
        .map((m) => ({
          id: m.id,
          title: m.titre,
          artist: m.artisteId,
          duration: toTime(m.dureeSecondes),
          bpm: m.bpm,
          explicit: m.explicite,
          favorite: m.coupDeCoeur,
          plays: m.ecoutes,
          tags: m.tags,
          audio: m.audio && m.audio.disponible ? m.audio.fichier : null,
          credit: m.audio && m.audio.titreOriginal ? { title: m.audio.titreOriginal, author: m.audio.auteur } : null
        }))
    }));
}
