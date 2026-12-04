#!/usr/bin/env node
'use strict';

/*
 * Extraction des images et illustrations de services Yallah Services.
 *
 * Usage :
 *   node outils/extraire-images-services.js
 *
 * Produit :
 *   extractions/images-services/          dossier classé par service
 *   extractions/images-services/index.html galerie locale navigable
 *   extractions/images-services/manifest.json
 *   extractions/images-services/inventaire.csv
 *   extractions/images-services.zip        archive prête à transmettre
 *
 * Les images sont copiées, jamais modifiées. Les variantes responsives
 * (-480, -768, etc.) sont regroupées avec leur visuel source.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const RACINE = path.resolve(__dirname, '..');
const SORTIE = path.join(RACINE, 'extractions', 'images-services');
const ARCHIVE = path.join(RACINE, 'extractions', 'images-services.zip');

const groupes = [
  {
    id: '01-aide-domicile-menage',
    titre: 'Aide à domicile & ménage',
    description: 'Visuels des formules de ménage et de la page Aide à domicile.',
    visuels: [
      { id: 'menage-simple-villa', titre: 'Ménage simple dans villa', source: 'assets/img/pack-menage.jpg' },
      { id: 'menage-simple-mini-villa', titre: 'Ménage simple dans mini villa', source: 'assets/img/pack-menage-villa.jpg' },
      { id: 'menage-appartement', titre: 'Ménage dans appartement', source: 'assets/img/pack-nonlogee-menage.jpg' },
      { id: 'partage-menage', titre: 'Image de partage — ménage', source: 'assets/img/og-pack-menage-1200x630.jpg' },
      { id: 'partage-menage-non-logee', titre: 'Image de partage — ménage non logée', source: 'assets/img/og-pack-nonlogee-menage-1200x630.jpg' }
    ]
  },
  {
    id: '02-nounou-garde-enfants',
    titre: 'Nounou & garde d’enfants',
    description: 'Visuels des formules nounou, avec ou sans ménage.',
    visuels: [
      { id: 'nounou-un-enfant', titre: 'Nounou d’un enfant', source: 'assets/img/pack-nounou.jpg' },
      { id: 'nounou-un-enfant-menage', titre: 'Nounou d’un enfant + ménage', source: 'assets/img/pack-menage-nounou.jpg' },
      { id: 'nounou-deux-enfants-menage', titre: 'Nounou de 2 enfants avec ménage', source: 'assets/img/pack-nonlogee-nounou.jpg' },
      { id: 'nounou-trois-enfants', titre: 'Nounou de 3 enfants', source: 'assets/img/pack-nounou-multi.jpg' },
      { id: 'nounou-trois-enfants-menage', titre: 'Nounou de 3 enfants + ménage', source: 'assets/img/pack-nouvelle-fille.jpg' },
      { id: 'partage-nounou', titre: 'Image de partage — nounou', source: 'assets/img/og-pack-nounou-1200x630.jpg' },
      { id: 'partage-nounou-non-logee', titre: 'Image de partage — nounou non logée', source: 'assets/img/og-pack-nonlogee-nounou-1200x630.jpg' }
    ]
  },
  {
    id: '03-cuisine',
    titre: 'Cuisine',
    description: 'Visuels des formules cuisine, aide cuisine et combinaisons avec ménage.',
    visuels: [
      { id: 'cuisine-simple', titre: 'Cuisine simple', source: 'assets/img/pack-cuisine-simple.jpg' },
      { id: 'cuisine-menage', titre: 'Cuisine / ménage', source: 'assets/img/pack-cuisine.jpg' },
      { id: 'aide-cuisine', titre: 'Aide cuisine', source: 'assets/img/pack-aide-cuisine.jpg' },
      { id: 'aide-cuisine-menage', titre: 'Aide cuisine / ménage', source: 'assets/img/pack-menage-cuisine.jpg' },
      { id: 'menage-cuisine-non-logee', titre: 'Ménage + cuisine non logée', source: 'assets/img/pack-nonlogee-cuisine.jpg' },
      { id: 'partage-cuisine', titre: 'Image de partage — cuisine', source: 'assets/img/og-pack-cuisine-1200x630.jpg' }
    ]
  },
  {
    id: '04-garde-malade',
    titre: 'Garde-malade',
    description: 'Visuels des formules garde-malade, avec ou sans ménage.',
    visuels: [
      { id: 'garde-malade-simple', titre: 'Garde-malade simple', source: 'assets/img/garde-malade.jpg' },
      { id: 'garde-malade-menage', titre: 'Garde-malade + ménage', source: 'assets/img/garde-malade-menage.jpg' },
      { id: 'partage-garde-malade', titre: 'Image de partage — garde-malade', source: 'assets/img/og-pack-nouvelle-fille-1200x630.jpg' }
    ]
  },
  {
    id: '05-froid-climatisation',
    titre: 'Froid & climatisation',
    description: 'Illustrations des prestations de climatisation et d’électroménager.',
    visuels: [
      { id: 'hero-climatisation', titre: 'Vue principale — climatisation', source: 'assets/img/univers/froid-hero.jpg' },
      { id: 'diagnostic', titre: 'Diagnostic à domicile', source: 'assets/img/univers/froid-diagnostic.jpg' },
      { id: 'nettoyage-split', titre: 'Nettoyage complet split', source: 'assets/img/univers/froid-nettoyage.jpg' },
      { id: 'nettoyage-condenseur', titre: 'Nettoyage du condenseur', source: 'assets/img/univers/froid-condenseur.jpg' },
      { id: 'reparation-fuite', titre: 'Recherche et réparation de fuite', source: 'assets/img/univers/froid-depannage.jpg' },
      { id: 'recharge-gaz', titre: 'Recharge de gaz', source: 'assets/img/univers/froid-recharge.jpg' },
      { id: 'contrat-entretien', titre: 'Contrat d’entretien annuel', source: 'assets/img/univers/froid-contrat.jpg' },
      { id: 'refrigerateur-congelateur', titre: 'Réparation réfrigérateur ou congélateur', source: 'assets/img/univers/froid-refrigerateur.jpg' },
      { id: 'thermostat', titre: 'Remplacement du thermostat', source: 'assets/img/univers/froid-thermostat.jpg' },
      { id: 'compresseur', titre: 'Remplacement du compresseur', source: 'assets/img/univers/froid-compresseur.jpg' },
      { id: 'installation-depose', titre: 'Installation ou dépose-repose', source: 'assets/img/univers/froid-installation.jpg' },
      { id: 'depannage-urgence', titre: 'Dépannage d’urgence', source: 'assets/img/univers/froid-urgence.jpg' },
      { id: 'machine-a-laver', titre: 'Machine à laver', source: 'assets/img/univers/froid-machine-laver.jpg' },
      { id: 'chauffe-eau', titre: 'Chauffe-eau', source: 'assets/img/univers/froid-chauffe-eau.jpg' },
      { id: 'partage-froid-climatisation', titre: 'Image de partage — froid & climatisation', source: 'assets/img/yallah-services-partage-v2-1200x630.jpg' }
    ]
  },
  {
    id: '06-esthetique-bien-etre',
    titre: 'Esthétique & bien-être',
    description: 'Illustrations des soins esthétiques et des massages.',
    visuels: [
      { id: 'hero-esthetique', titre: 'Vue principale — esthétique & bien-être', source: 'assets/img/univers/esthetique-hero-v2.jpg' },
      { id: 'soin-visage', titre: 'Soin du visage', source: 'assets/img/univers/esthetique-soin-visage.jpg' },
      { id: 'maquillage', titre: 'Maquillage', source: 'assets/img/univers/esthetique-maquillage.jpg' },
      { id: 'manucure', titre: 'Manucure', source: 'assets/img/univers/esthetique-manucure.jpg' },
      { id: 'pedicure', titre: 'Pédicure', source: 'assets/img/univers/esthetique-pedicure.jpg' },
      { id: 'epilation', titre: 'Épilation', source: 'assets/img/univers/esthetique-epilation.jpg' },
      { id: 'massage', titre: 'Massage', source: 'assets/img/univers/esthetique-massage.jpg' },
      { id: 'preparation-beaute', titre: 'Préparation beauté', source: 'assets/img/univers/esthetique-preparation.jpg' },
      { id: 'massage-ayurvedique', titre: 'Massage ayurvédique', source: 'assets/img/univers/massage-ayurvedique.jpg' },
      { id: 'massage-berbere', titre: 'Massage berbère', source: 'assets/img/univers/massage-berbere.jpg' },
      { id: 'massage-dos-epaules', titre: 'Massage du dos et des épaules', source: 'assets/img/univers/massage-dos-epaules.jpg' },
      { id: 'massage-facial-tete', titre: 'Massage facial et de la tête', source: 'assets/img/univers/massage-facial-tete.jpg' },
      { id: 'massage-medical', titre: 'Massage médical', source: 'assets/img/univers/massage-medical.jpg' },
      { id: 'massage-oriental-chaud', titre: 'Massage oriental chaud', source: 'assets/img/univers/massage-oriental-chaud.jpg' },
      { id: 'massage-suedois', titre: 'Massage suédois', source: 'assets/img/univers/massage-suedois.jpg' },
      { id: 'reflexologie', titre: 'Réflexologie', source: 'assets/img/univers/reflexologie.jpg' },
      { id: 'partage-esthetique', titre: 'Image de partage — esthétique & bien-être', source: 'assets/img/yallah-services-partage-v2-1200x630.jpg' }
    ]
  },
  {
    id: '07-chauffeur',
    titre: 'Chauffeur',
    description: 'Visuel utilisé par la page Chauffeur à Casablanca.',
    visuels: [
      { id: 'hero-chauffeur', titre: 'Vue principale — chauffeur', source: 'assets/img/hero-services-branded.jpg' },
      { id: 'partage-chauffeur', titre: 'Image de partage — chauffeur', source: 'assets/img/og-hero-services-branded-1200x630.jpg' }
    ]
  },
  {
    id: '08-vigile',
    titre: 'Vigile / gardiennage',
    description: 'Visuel utilisé par la page Vigile à Casablanca.',
    visuels: [
      { id: 'hero-vigile', titre: 'Vue principale — vigile', source: 'assets/img/hero-services-branded.jpg' },
      { id: 'partage-vigile', titre: 'Image de partage — vigile', source: 'assets/img/og-hero-services-branded-1200x630.jpg' }
    ]
  },
  {
    id: '09-services-entreprises',
    titre: 'Services aux entreprises',
    description: 'Visuels B2B, dont le master PNG du visuel principal.',
    visuels: [
      { id: 'hero-entreprises', titre: 'Vue principale — entreprises', source: 'assets/img/hero-services-branded.jpg' },
      { id: 'master-hero-entreprises', titre: 'Master PNG sans perte — visuel principal', source: 'contenu/sources/hero-services-branded.png' },
      { id: 'partage-entreprises', titre: 'Image de partage — entreprises', source: 'assets/img/og-hero-services-branded-1200x630.jpg' }
    ]
  },
  {
    id: '10-services-par-ville',
    titre: 'Services par ville',
    description: 'Visuel du hub des services à domicile par ville.',
    visuels: [
      { id: 'hero-services-par-ville', titre: 'Vue principale — services par ville', source: 'assets/img/hero-services-branded.jpg' },
      { id: 'partage-services-par-ville', titre: 'Image de partage — services par ville', source: 'assets/img/og-hero-services-branded-1200x630.jpg' }
    ]
  },
  {
    id: '11-vignettes-videos',
    titre: 'Vignettes des vidéos de services',
    description: 'Images d’aperçu des quatre vidéos présentes sur le site.',
    visuels: [
      { id: 'video-besoin-aide-domicile', titre: 'Vidéo — Besoin d’aide à domicile', source: 'assets/img/videos/besoin-d-aide-a-domicile.jpg' },
      { id: 'video-yallah-service', titre: 'Vidéo — Yallah Service', source: 'assets/img/videos/yallah-service.jpg' },
      { id: 'video-services-domicile', titre: 'Vidéo — Les services à domicile', source: 'assets/img/videos/2026-08-28-151819708.jpg' },
      { id: 'video-prospection-b2b', titre: 'Vidéo — Prospection B2B', source: 'assets/img/videos/prospection-b2b.jpg' }
    ]
  },
  {
    id: '12-grille-tarifaire',
    titre: 'Grille tarifaire',
    description: 'Illustration de la grille des services et tarifs.',
    visuels: [
      { id: 'grille-tarifaire', titre: 'Grille tarifaire des services', source: 'assets/img/grille-tarifaire.jpg' }
    ]
  },
  {
    id: '13-visuels-generaux-partage',
    titre: 'Visuels généraux & partage',
    description: 'Déclinaisons générales du visuel de partage Yallah Services.',
    visuels: [
      { id: 'partage-general-v2', titre: 'Partage général — version 2', source: 'assets/img/yallah-services-partage-v2-1200x630.jpg' },
      { id: 'partage-general-v1', titre: 'Partage général — version 1', source: 'assets/img/yallah-services-partage-1200x630.jpg' },
      { id: 'partage-general-original', titre: 'Partage général — original PNG', source: 'assets/img/yallah-services-partage-original.png' }
    ]
  }
];

const pictogrammes = [
  ['🏡', 'Ménage simple dans villa'],
  ['🏘️', 'Ménage simple dans mini villa'],
  ['🏢', 'Ménage dans appartement'],
  ['👶', 'Nounou d’un enfant'],
  ['🧺', 'Nounou d’un enfant + ménage'],
  ['👨‍👩‍👧', 'Nounou de 2 enfants avec ménage'],
  ['👨‍👩‍👧‍👦', 'Nounou de 3 enfants'],
  ['🏠', 'Nounou de 3 enfants + ménage'],
  ['🍲', 'Cuisine simple'],
  ['🥘', 'Cuisine / ménage'],
  ['🔪', 'Aide cuisine'],
  ['🍽️', 'Aide cuisine / ménage'],
  ['🩺', 'Garde-malade simple'],
  ['🤝', 'Garde-malade et ménage']
];

function echapperHtml(valeur) {
  return String(valeur)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function echapperCsv(valeur) {
  const texte = String(valeur ?? '');
  return /[",\n]/.test(texte) ? '"' + texte.replace(/"/g, '""') + '"' : texte;
}

function decoderEntites(valeur) {
  return String(valeur || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function attribut(balise, nom) {
  const regex = new RegExp('\\b' + nom + '\\s*=\\s*["\']([^"\']*)["\']', 'i');
  const resultat = balise.match(regex);
  return resultat ? decoderEntites(resultat[1]) : '';
}

function lirePages() {
  const pages = new Map();
  const alts = new Map();
  const fichiers = fs.readdirSync(RACINE).filter((f) => f.endsWith('.html')).sort();

  for (const fichier of fichiers) {
    const html = fs.readFileSync(path.join(RACINE, fichier), 'utf8');
    const references = new Set();

    for (const balise of html.match(/<img\b[^>]*>/gi) || []) {
      const src = attribut(balise, 'src');
      const alt = attribut(balise, 'alt');
      if (src.startsWith('assets/img/')) {
        references.add(src);
        if (alt) alts.set(src, alt);
      }
      const srcset = attribut(balise, 'srcset');
      for (const candidat of srcset.split(',')) {
        const chemin = candidat.trim().split(/\s+/)[0];
        if (chemin.startsWith('assets/img/')) references.add(chemin);
      }
    }

    for (const regex of [
      /\bposter\s*=\s*["']([^"']+)["']/gi,
      /\bcontent\s*=\s*["'](https?:\/\/[^"']+\/assets\/img\/[^"']+)["']/gi
    ]) {
      let match;
      while ((match = regex.exec(html))) {
        const chemin = match[1].replace(/^https?:\/\/[^/]+\//, '');
        if (chemin.startsWith('assets/img/')) references.add(chemin);
      }
    }

    for (const reference of references) {
      if (!pages.has(reference)) pages.set(reference, new Set());
      pages.get(reference).add(fichier);
    }
  }

  return { pages, alts };
}

function variantes(source) {
  const absolue = path.join(RACINE, source);
  if (!fs.existsSync(absolue)) {
    throw new Error('Image source introuvable : ' + source);
  }

  const dossier = path.dirname(absolue);
  const nom = path.basename(absolue);
  const suffixe = path.extname(nom);
  const base = nom.slice(0, -suffixe.length);
  const echappee = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp('^' + echappee + '(?:-\\d{3,4})?\\.(?:jpe?g|png|webp|avif)$', 'i');

  return fs.readdirSync(dossier)
    .filter((f) => regex.test(f))
    .sort((a, b) => {
      if (a === nom) return -1;
      if (b === nom) return 1;
      return a.localeCompare(b, 'fr', { numeric: true });
    })
    .map((f) => path.relative(RACINE, path.join(dossier, f)).replace(/\\/g, '/'));
}

function formatDepuisChemin(chemin) {
  return path.extname(chemin).slice(1).toUpperCase();
}

function apercu(fichiers) {
  return fichiers.find((f) => /\.jpe?g$/i.test(f)) || fichiers[0];
}

function tailleLisible(octets) {
  if (octets < 1024) return octets + ' o';
  if (octets < 1024 * 1024) return (octets / 1024).toFixed(1) + ' Ko';
  return (octets / (1024 * 1024)).toFixed(1) + ' Mo';
}

function genererHtml(manifest) {
  const navigation = manifest.groupes.map((g) =>
    `<a href="#${echapperHtml(g.id)}">${echapperHtml(g.titre)} <span>${g.visuels.length}</span></a>`
  ).join('\n');

  const sections = manifest.groupes.map((groupe) => {
    const cartes = groupe.visuels.map((visuel) => {
      const liens = visuel.fichiers.map((f) =>
        `<a href="${echapperHtml(f.destination)}" download>Télécharger ${echapperHtml(formatDepuisChemin(f.source))}</a>`
      ).join('');
      const pages = visuel.pages.length
        ? visuel.pages.map((p) => `<code>${echapperHtml(p)}</code>`).join(' ')
        : '<span class="sans pages">Source master non publiée directement</span>';

      return `
        <article class="carte">
          <a class="apercu" href="${echapperHtml(visuel.apercu)}" target="_blank" rel="noopener">
            <img src="${echapperHtml(visuel.apercu)}" alt="${echapperHtml(visuel.alt || visuel.titre)}" loading="lazy">
          </a>
          <div class="contenu">
            <h3>${echapperHtml(visuel.titre)}</h3>
            <p class="source">Source : <code>${echapperHtml(visuel.source)}</code></p>
            ${visuel.alt ? `<p class="alt"><strong>Texte alternatif :</strong> ${echapperHtml(visuel.alt)}</p>` : ''}
            <p class="pages"><strong>Utilisé dans :</strong> ${pages}</p>
            <div class="fichiers">
              ${visuel.fichiers.map((f) => `<span>${echapperHtml(formatDepuisChemin(f.source))} · ${tailleLisible(f.octets)}</span>`).join('')}
            </div>
            <div class="liens">${liens}</div>
          </div>
        </article>`;
    }).join('\n');

    return `
      <section id="${echapperHtml(groupe.id)}">
        <div class="entete">
          <h2>${echapperHtml(groupe.titre)}</h2>
          <p>${echapperHtml(groupe.description)}</p>
        </div>
        <div class="grille">${cartes}</div>
      </section>`;
  }).join('\n');

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Images & illustrations des services — Yallah Services</title>
  <style>
    :root { --marine:#08233c; --or:#c49a4a; --fond:#f5f2eb; --texte:#172636; --bord:#ddd6c8; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,"Segoe UI",sans-serif; background:var(--fond); color:var(--texte); line-height:1.5; }
    header { background:var(--marine); color:#fff; padding:48px max(24px,calc((100vw - 1280px)/2)); }
    header h1 { margin:0 0 10px; font-size:clamp(28px,4vw,48px); }
    header p { margin:0; max-width:900px; color:#dce6ef; }
    .stats { display:flex; flex-wrap:wrap; gap:12px; margin-top:24px; }
    .stat { background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.16); border-radius:12px; padding:10px 16px; }
    .stat strong { display:block; font-size:22px; color:#f3d58f; }
    nav { position:sticky; top:0; z-index:5; display:flex; gap:8px; overflow:auto; padding:12px max(24px,calc((100vw - 1280px)/2)); background:#fff; border-bottom:1px solid var(--bord); }
    nav a { flex:0 0 auto; text-decoration:none; color:var(--marine); font-size:13px; font-weight:650; padding:8px 12px; border:1px solid var(--bord); border-radius:999px; }
    nav a:hover { border-color:var(--or); background:#fbf6e9; }
    nav span { color:#8a6a2f; margin-left:4px; }
    main { max-width:1328px; margin:auto; padding:32px 24px 64px; }
    section { scroll-margin-top:80px; margin-bottom:56px; }
    .entete { border-left:5px solid var(--or); padding-left:16px; margin-bottom:20px; }
    .entete h2 { margin:0 0 4px; color:var(--marine); font-size:28px; }
    .entete p { margin:0; color:#5b6772; }
    .grille { display:grid; grid-template-columns:repeat(auto-fill,minmax(340px,1fr)); gap:20px; }
    .carte { background:#fff; border:1px solid var(--bord); border-radius:16px; overflow:hidden; box-shadow:0 8px 24px rgba(8,35,60,.05); }
    .apercu { display:block; aspect-ratio:16/9; background:#e8e4dc; overflow:hidden; }
    .apercu img { width:100%; height:100%; object-fit:cover; transition:transform .25s ease; }
    .apercu:hover img { transform:scale(1.03); }
    .contenu { padding:18px; }
    h3 { margin:0 0 8px; color:var(--marine); font-size:19px; }
    code { font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:12px; overflow-wrap:anywhere; }
    .source,.alt,.pages { margin:6px 0; font-size:13px; color:#596775; }
    .sans.pages { font-style:italic; }
    .fichiers { display:flex; flex-wrap:wrap; gap:6px; margin:14px 0; }
    .fichiers span { font-size:11px; background:#f3f0e9; border-radius:6px; padding:4px 7px; color:#5d5a52; }
    .liens { display:flex; flex-wrap:wrap; gap:8px; }
    .liens a { color:var(--marine); font-size:12px; font-weight:700; text-decoration:none; border:1px solid var(--bord); border-radius:7px; padding:6px 9px; }
    .liens a:hover { border-color:var(--or); background:#fbf6e9; }
    footer { padding:24px; text-align:center; color:#64717d; font-size:13px; }
    @media (max-width:600px) { .grille { grid-template-columns:1fr; } main { padding:24px 14px; } header { padding:36px 20px; } }
  </style>
</head>
<body>
  <header>
    <h1>Images & illustrations des services</h1>
    <p>Extraction complète des visuels de services de Yallah Services, classés par univers. Les fichiers sont des copies conformes aux sources du dépôt.</p>
    <div class="stats">
      <div class="stat"><strong>${manifest.totalVisuels}</strong>visuels</div>
      <div class="stat"><strong>${manifest.totalFichiers}</strong>fichiers</div>
      <div class="stat"><strong>${manifest.totalGroupes}</strong>catégories</div>
      <div class="stat"><strong>${tailleLisible(manifest.totalOctets)}</strong>au total</div>
    </div>
  </header>
  <nav aria-label="Catégories de services">${navigation}</nav>
  <main>${sections}</main>
  <footer>Extraction générée depuis le dépôt Yallah Services · Les logos, favicons et icônes d’interface ne sont pas inclus.</footer>
</body>
</html>`;
}

function genererReadme(manifest) {
  const lignes = manifest.groupes.map((g) => {
    const nbFichiers = g.visuels.reduce((n, v) => n + v.fichiers.length, 0);
    return `| ${g.titre} | ${g.visuels.length} | ${nbFichiers} | \`${g.id}/\` |`;
  }).join('\n');

  return `# Images & illustrations des services — Yallah Services

Extraction générée automatiquement depuis les pages et les assets du dépôt.

## Contenu

- **${manifest.totalVisuels} visuels** répartis en **${manifest.totalGroupes} catégories** ;
- **${manifest.totalFichiers} fichiers** (JPEG, WebP, AVIF et PNG), soit **${tailleLisible(manifest.totalOctets)}** ;
- les originaux et toutes les variantes responsives sont conservés ;
- les images de partage Open Graph et les vignettes vidéo sont incluses ;
- le master PNG du visuel principal est inclus ;
- les fichiers ne sont ni redimensionnés ni recompressés.

## Arborescence

\`\`\`text
images-services/
├── index.html          Galerie locale avec aperçu et liens de téléchargement
├── manifest.json       Détail machine lisible (sources, pages, fichiers)
├── inventaire.csv      Inventaire ouvrable dans un tableur
├── pictogrammes.txt    Pictogrammes Unicode utilisés dans la grille tarifaire
${manifest.groupes.map((g) => `├── ${g.id}/`).join('\n')}
└── README.md
\`\`\`

## Inventaire par service

| Service / catégorie | Visuels | Fichiers | Dossier |
|---|---:|---:|---|
${lignes}
| **Total** | **${manifest.totalVisuels}** | **${manifest.totalFichiers}** | |

## utilisation

Ouvrez \`index.html\` dans un navigateur pour parcourir les visuels et télécharger chaque format.
Les chemins de destination sont relatifs à ce dossier. Les chemins source indiqués pointent vers le dépôt d’origine.

## Périmètre

Sont exclus : logos, favicons, icônes sociales et autres éléments d’interface, car ils ne sont pas propres à un service.
Les pictogrammes de la grille tarifaire sont des emojis Unicode : ils sont listés dans \`pictogrammes.txt\` et ne possèdent pas de fichier image séparé.

## Régénération

\`\`\`bash
node outils/extraire-images-services.js
\`\`\`
`;
}

function extraire() {
  const { pages, alts } = lirePages();
  fs.rmSync(SORTIE, { recursive: true, force: true });
  fs.mkdirSync(SORTIE, { recursive: true });

  const manifest = {
    genereLe: new Date().toISOString(),
    source: 'Dépôt Yallah Services',
    totalGroupes: groupes.length,
    totalVisuels: 0,
    totalFichiers: 0,
    totalOctets: 0,
    groupes: []
  };

  for (const groupe of groupes) {
    const groupeSortie = {
      id: groupe.id,
      titre: groupe.titre,
      description: groupe.description,
      visuels: []
    };

    for (const visuel of groupe.visuels) {
      const sources = variantes(visuel.source);
      const destinationDossier = path.join(SORTIE, groupe.id, visuel.id);
      fs.mkdirSync(destinationDossier, { recursive: true });

      const fichiers = sources.map((source) => {
        const destination = path.join(destinationDossier, path.basename(source));
        fs.copyFileSync(path.join(RACINE, source), destination);
        const octets = fs.statSync(destination).size;
        manifest.totalFichiers += 1;
        manifest.totalOctets += octets;
        return {
          source,
          destination: path.relative(SORTIE, destination).replace(/\\/g, '/'),
          format: formatDepuisChemin(source),
          octets
        };
      });

      const pagesVisuel = Array.from(pages.get(visuel.source) || []).sort();
      const alt = alts.get(visuel.source) || '';
      const apercuRelatif = path.relative(SORTIE, path.join(destinationDossier, path.basename(apercu(sources)))).replace(/\\/g, '/');

      groupeSortie.visuels.push({
        id: visuel.id,
        titre: visuel.titre,
        source: visuel.source,
        alt,
        pages: pagesVisuel,
        apercu: apercuRelatif,
        fichiers
      });
      manifest.totalVisuels += 1;
    }

    manifest.groupes.push(groupeSortie);
  }

  fs.writeFileSync(path.join(SORTIE, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  fs.writeFileSync(path.join(SORTIE, 'index.html'), genererHtml(manifest));
  fs.writeFileSync(path.join(SORTIE, 'README.md'), genererReadme(manifest));
  fs.writeFileSync(path.join(SORTIE, 'pictogrammes.txt'),
    'Pictogrammes Unicode de la grille tarifaire\n\n' +
    pictogrammes.map(([emoji, titre]) => `${emoji}\t${titre}`).join('\n') + '\n');

  const entetes = ['Service', 'Visuel', 'Source', 'Texte alternatif', 'Pages', 'Aperçu', 'Formats', 'Fichiers'];
  const lignes = [entetes.join(',')];
  for (const groupe of manifest.groupes) {
    for (const visuel of groupe.visuels) {
      lignes.push([
        groupe.titre,
        visuel.titre,
        visuel.source,
        visuel.alt,
        visuel.pages.join(' | '),
        visuel.apercu,
        Array.from(new Set(visuel.fichiers.map((f) => f.format))).join(' | '),
        visuel.fichiers.length
      ].map(echapperCsv).join(','));
    }
  }
  fs.writeFileSync(path.join(SORTIE, 'inventaire.csv'), '\uFEFF' + lignes.join('\n') + '\n');

  fs.mkdirSync(path.dirname(ARCHIVE), { recursive: true });
  fs.rmSync(ARCHIVE, { force: true });
  const zip = spawnSync('zip', ['-q', '-r', ARCHIVE, '.'], { cwd: SORTIE, encoding: 'utf8' });
  if (zip.status !== 0) {
    throw new Error('Création du ZIP impossible : ' + (zip.stderr || zip.error || 'erreur inconnue'));
  }

  console.log('Extraction terminée.');
  console.log('- Dossier : ' + path.relative(RACINE, SORTIE));
  console.log('- Galerie : ' + path.relative(RACINE, path.join(SORTIE, 'index.html')));
  console.log('- Archive : ' + path.relative(RACINE, ARCHIVE));
  console.log('- ' + manifest.totalVisuels + ' visuels, ' + manifest.totalFichiers + ' fichiers, ' + tailleLisible(manifest.totalOctets));
}

extraire();
