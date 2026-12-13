"use strict";
/* ================= Routeur ================= */
async function route(){
  const h = location.hash.replace(/^#\/?/, '');
  const [p='', a, b] = h.split('/');
  const pub = ['', 'connexion', 'decouvrir', 'confidentialite'];
  if (!pub.includes(p) && !S.user) { location.hash = '#/connexion'; return; }
  if (S.user && !S.org && !['rejoindre','profil','decouvrir','confidentialite'].includes(p)) { location.hash = '#/rejoindre'; return; }
  if (p==='connexion' && S.user) { location.hash = S.org ? '#/' : '#/rejoindre'; return; }
  if (CUR.rt && p!=='echanges') { try { sb.removeChannel(CUR.rt); } catch {} CUR.rt = null; }
  if (S.user && S.org) await refreshUnread();
  renderShell(p);
  const app = $('#app');
  app.innerHTML = '<div class="loading"><span class="dots">Chargement</span></div>';
  let html;
  try {
    const pages = {
      '': () => (S.user && S.org) ? pageHome() : pageLanding(),
      decouvrir: pageLanding, connexion: pageAuth, rejoindre: pageJoin,
      idees: () => a==='nouvelle' ? pageIdeaForm(null) : a ? pageIdea(a) : pageIdeas(),
      'idee-modifier': () => pageIdeaForm(a),
      experiences: () => a==='nouvelle' ? pageExpForm(null, b) : a ? pageExp(a) : pageExps(),
      'experience-modifier': () => pageExpForm(a),
      outils: () => pageToolbox(a || 'prompts'),
      prompt: () => pagePrompt(a), 'prompt-nouveau': () => pagePromptForm(null), 'prompt-modifier': () => pagePromptForm(a),
      'outil-nouveau': () => pageToolForm(null), 'outil-modifier': () => pageToolForm(a),
      echanges: () => pageChat(a || 'general'),
      documents: pageDocs, assistant: pageAssistant, fds: () => a ? pageFdsDetail(a) : pageFds(),
      recherche: () => pageSearch(decodeURIComponent(a || '')), reseau: () => pageNetGroup(a), confidentialite: pagePrivacy,
      communaute: pageCommunity, tableau: pageDashboard, admin: pageAdmin, profil: pageProfile
    };
    html = await (pages[p] || (() => `<div class="wrap page">${empty('Page introuvable.', '<a class="btn btn-ghost" href="#/">Retour à l\'accueil</a>')}</div>`))();
  } catch (e) {
    console.error(e);
    html = `<div class="wrap page"><div class="card">${empty('Impossible de charger cette page : ' + esc(errMsg(e)), '<a class="btn btn-ghost" href="#/">Retour à l\'accueil</a>')}</div></div>`;
  }
  app.innerHTML = html;
  if (CUR.after) { const f = CUR.after; CUR.after = null; f(); }
  window.scrollTo(0,0);
}
const go = h => { if (location.hash === h) route(); else location.hash = h; };
