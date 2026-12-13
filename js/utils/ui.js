"use strict";
/* Image du hero : déposer le fichier dans le dossier assets/ du dépôt GitHub */
const HERO_IMG = 'assets/hero.webp';

/* Photos du portail : déposer les fichiers dans assets/ (sinon un dégradé de secours s'affiche) */
const IMG = {
  accueil:'assets/bandeau-accueil.jpg', idees:'assets/bandeau-idees.jpg', experiences:'assets/bandeau-experiences.jpg',
  outils:'assets/bandeau-outils.jpg', echanges:'assets/bandeau-echanges.jpg', communaute:'assets/bandeau-communaute.jpg',
  tableau:'assets/bandeau-tableau.jpg', admin:'assets/bandeau-admin.jpg', documents:'assets/bandeau-admin.jpg', assistant:'assets/bandeau-outils.jpg'
};
/* Couvertures de cartes par famille de métier */
const COVER = {
  medical:'assets/cover-medical.jpg', soin:'assets/cover-soin.jpg', terrain:'assets/cover-terrain.jpg',
  ergo:'assets/cover-ergonomie.jpg', admin:'assets/cover-administratif.jpg', numerique:'assets/cover-numerique.jpg'
};
const JOB_COVER = { 'Médecin du travail':'medical', 'Infirmier·e en santé au travail':'soin', 'IPRP / préventeur':'terrain', 'Ergonome':'ergo', 'Psychologue du travail':'soin',
  'Assistant·e en santé au travail':'admin', 'Secrétariat / accueil':'admin', 'Fonctions administratives':'admin', 'Informatique':'numerique', 'Direction':'admin', 'Tous métiers':'numerique' };
const COVER_GRAD = { medical:'oklch(0.42 0.1 255),oklch(0.63 0.1 190)', soin:'oklch(0.55 0.12 190),oklch(0.75 0.1 160)', terrain:'oklch(0.52 0.14 50),oklch(0.72 0.15 70)',
  ergo:'oklch(0.48 0.12 150),oklch(0.68 0.12 130)', admin:'oklch(0.36 0.08 255),oklch(0.55 0.15 295)', numerique:'oklch(0.32 0.08 255),oklch(0.5 0.14 230)' };
/* Fond = photo par-dessus un dégradé : si la photo manque, le dégradé reste visible */
function coverStyle(job){ const k = JOB_COVER[job] || 'numerique'; return `background-image:url('${COVER[k]}'),linear-gradient(135deg,${COVER_GRAD[k]})`; }
const bannerStyle = k => `background-image:url('${IMG[k]}'),url('${HERO_IMG}'),linear-gradient(120deg,oklch(0.32 0.08 255),oklch(0.45 0.09 200))`;

/* Icônes (traits) */
const ICONS = {
  /* Icônes de l'accueil (piliers et feu tricolore), tracé fin */
  partager:'<path d="M14 9a2 2 0 0 1-2 2H6l-3 3V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2z"/><path d="M18 9h1a2 2 0 0 1 2 2v9l-3-3h-6a2 2 0 0 1-2-2v-1"/>',
  experimenter:'<path d="M9 3h6"/><path d="M10 3v5.5L4.7 18a2 2 0 0 0 1.8 3h11a2 2 0 0 0 1.8-3L14 8.5V3"/><path d="M6.6 15h10.8"/>',
  mutualiser:'<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2l-4.5 8.6M13.2 7.2l4.5 8.6M7.5 18h9"/>',
  autorise:'<circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.4 2.3 4.6-4.8"/>',
  precaution:'<path d="M10.3 4.2L2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17h.01"/>',
  interdit:'<circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  idea:'<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  flask:'<path d="M9 3h6"/><path d="M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/>',
  tools:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a6 6 0 0 1 3.5 6"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  prompt:'<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l3 3-3 3"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  hand:'<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5"/><path d="M10 10V3.5a1.5 1.5 0 0 1 3 0V10"/><path d="M13 10V5a1.5 1.5 0 0 1 3 0v6"/><path d="M16 11V8a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3 15a1.5 1.5 0 0 1 2.3-2L7 15"/>',
  send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z"/>',
  comment:'<path d="M4 5h16v11H8l-4 4z"/>',
  check:'<path d="M20 6L9 17l-5-5"/>',
  hash:'<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="12" cy="3" r="1"/><path d="M9 13h.01M15 13h.01"/><path d="M9.5 16.5h5"/>',
  upload:'<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  download:'<path d="M12 4v12"/><path d="M7 11l5 5 5-5"/><path d="M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  star:'<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'
};
const ic = (n, cls='') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
function pbanner(k, eyebrow, title, sub, actions='', deco=''){
  return `<section class="pbanner" style="${bannerStyle(k)}"><div>${eyebrow?`<span class="eyebrow">${eyebrow}</span>`:''}<h1>${title}</h1>${sub?`<p>${sub}</p>`:''}${actions?`<div class="cta">${actions}</div>`:''}</div>${deco?`<div class="deco">${deco}</div>`:''}</section>`;
}
const kcard = (icon, label, value, sub='', tone='') => `<div class="kcard ${tone}"><div class="kic">${ic(icon)}</div><div class="kl">${label}</div><div class="kv">${value}</div>${sub?`<div class="ks">${sub}</div>`:''}</div>`;
const sh = (title, right='') => `<div class="sh"><h2>${title}</h2>${right}</div>`;
const TEAM_COLORS = ['teal','navy','orange','green','rose','violet'];

/* ---------------- Référentiels ---------------- */
const JOBS = ['Médecin du travail','Infirmier·e en santé au travail','IPRP / préventeur','Ergonome','Psychologue du travail','Assistant·e en santé au travail','Secrétariat / accueil','Fonctions administratives','Informatique','Direction','Tous métiers'];
const ROLES = { collaborateur:'Collaborateur', experimentateur:'Expérimentateur', animateur:'Animateur pilote', admin_spsti:'Administrateur SPSTI' };
const IDEA_ST = { nouvelle:['Nouvelle','b-gray'], a_etudier:['À étudier',''], retenue:['Retenue','b-teal'], en_test:['En test','b-orange'], validee:['Solution validée','b-green'], partagee:['Solution partagée','b-green'], non_retenue:['Non retenue','b-line'] };
const EXP_ST = { a_etudier:['Idée à étudier','b-gray'], selectionnee:['Sélectionnée',''], en_test:['En cours de test','b-orange'], en_evaluation:['En évaluation','b-teal'], validee:['Validée pour un usage défini','b-green'], partagee:['Partagée avec le réseau','b-green'], suspendue:['Suspendue / abandonnée','b-line'] };
const IDEA_STEP = { nouvelle:1, a_etudier:1, retenue:2, en_test:2, validee:3, partagee:4, non_retenue:1 };
const EXP_STEP = { a_etudier:1, selectionnee:2, en_test:2, en_evaluation:3, validee:3, partagee:4, suspendue:2 };
const FREQ = { quotidien:'Tous les jours', hebdo:'Chaque semaine', mensuel:'Chaque mois', ponctuel:'Ponctuellement' };
const IMPACT = { faible:'Faible', moyen:'Moyen', fort:'Fort' };
const DATA = { vert:['🟢','Fictif ou public','b-green'], orange:['🟠','Interne non nominatif','b-orange'] };
const VIS = { prive:['🔒','Privé'], spsti:['🏢','Mon SPSTI'], reseau:['🌐','Réseau'] };
const MATURITY = {
  reference:['Outil externe référencé','Non évalué par le SPSTI : usage personnel sous conditions','b-gray'],
  prototype:['Prototype expérimental','Réservé aux tests encadrés','b-orange'],
  evalue:['Évalué dans un contexte précis','Résultats documentés, conditions limitées','b-teal'],
  autorise:['Autorisé pour un usage défini','Validé par la gouvernance (DPO, DSI, direction)','b-green']
};
const LOG_K = { observation:['Observation',''], resultat:['Résultat','b-teal'], risque:['Risque / limite','b-red'], decision:['Décision','b-green'] };
const INSPIRE = [
  ['Rédiger plus vite les comptes rendus', "Après chaque action en entreprise, je passe beaucoup de temps à mettre en forme le compte rendu à partir de mes notes."],
  ['Adapter un support à plusieurs publics', "Je dois réécrire le même message de prévention pour des salariés, des managers et des dirigeants."],
  ['Retrouver une procédure interne', "Je perds du temps à chercher la bonne version d'une procédure ou d'un modèle de document."],
  ['Préparer une action de sensibilisation', "Construire un quiz ou un support d'animation sur un risque prend plusieurs heures."],
  ['Répondre aux questions fréquentes des adhérents', "Nous répondons souvent aux mêmes questions administratives par téléphone et par e-mail."],
  ['Faire une veille réglementaire', "Suivre les nouveaux textes et les publications INRS demande du temps à chacun de nous."]
];

/* Groupes thématiques inter-SPSTI (clé stockée en base) */
const GROUPS = { prevention:['🛡️','IA et prévention des risques'], sante:['🩺','IA et santé au travail'], ergonomie:['🪑','IA et ergonomie'],
  organisation:['👥','IA et organisation des équipes'], administratif:['🗂️','IA et fonctions administratives'], automatisation:['⚙️','Automatisation et outils métiers'] };
