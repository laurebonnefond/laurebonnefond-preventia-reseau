"use strict";
/* ================= Coquille (barre, navigation) ================= */
const PAGES = { '':['home','Accueil'], idees:['idea','Idées'], experiences:['flask','Expérimentations'], outils:['tools','Boîte à outils'],
  echanges:['chat','Échanges & équipes'], documents:['folder','Base documentaire'], assistant:['bot','Assistant IA'], communaute:['users','Communauté'], tableau:['chart','Tableau de bord du SPSTI'], admin:['shield','Administration'], profil:['user','Mon profil'],
  fds:['drop','Base FDS'], recherche:['search','Recherche'], reseau:['users','Groupes du réseau'], confidentialite:['lock','Confidentialité'] };
const PAGE_ALIAS = { reseau:'communaute', 'idee-modifier':'idees', 'experience-modifier':'experiences', prompt:'outils', 'prompt-nouveau':'outils', 'prompt-modifier':'outils', 'outil-nouveau':'outils', 'outil-modifier':'outils' };
function renderShell(page){
  const logged = !!(S.user && S.org);
  document.body.classList.toggle('shell', logged);
  document.body.classList.remove('side-open');
  const cur = PAGE_ALIAS[page] ?? page;
  const navA = (h) => { const [i,l] = PAGES[h]; return `<a class="nav" href="#/${h}" ${cur===h?'aria-current="page"':''}>${ic(i)}<span>${l}</span>${h==='echanges' && CUR.unread ? `<span class="pill" title="Messages privés non lus">${CUR.unread}</span>` : ''}</a>`; };
  $('#side').innerHTML = logged ? `
    <a href="#/" class="brand" aria-label="PréventIA Réseau, accueil">${logo(32)}<span>PréventIA <b>Réseau</b></span></a>
    ${navA('')}
    <div class="side-grp">Innover</div>${navA('idees')}${navA('experiences')}${navA('outils')}
    <div class="side-grp">Collaborer</div>${navA('echanges')}${navA('documents')}${navA('fds')}${navA('communaute')}${navA('assistant')}
    <div class="side-grp">Piloter</div>${navA('tableau')}${isAdmin()||S.netAdmin ? navA('admin') : ''}
    <div class="side-user"><a class="avatar" href="#/profil" aria-label="Mon profil">${esc(initials(S.profile?.full_name))}</a>
      <div><b>${esc((S.profile?.full_name||'Mon profil').split(' ')[0])}</b><span>${esc(orgName(S.org))}</span></div>
      <button data-act="logout" title="Se déconnecter" aria-label="Se déconnecter">${ic('logout')}</button></div>` : '';
  const links = [['','Accueil'], ['connexion','Se connecter']];
  const [pi, pl] = PAGES[cur] || ['home',''];
  $('#bar').innerHTML = logged ? `
    <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="side" data-act="burger">☰</button>
    <span class="crumb">${ic(pi)}${esc(pl)}</span>
    <form class="bar-search" data-form="gsearch" role="search">${ic('search')}<input type="search" name="q" placeholder="Idées, tests, prompts, documents…" aria-label="Rechercher partout"></form>
    <div class="bar-right" style="margin-left:auto">
      <a class="btn btn-accent sm" href="#/idees/nouvelle">${ic('idea')}<span class="btn-label">Proposer une idée</span></a>
      <a class="avatar" href="#/profil" title="Mon profil" aria-label="Mon profil">${esc(initials(S.profile?.full_name))}</a>
    </div>` : `
    <a href="#/" class="brand" aria-label="PréventIA Réseau, accueil">${logo()}<span>PréventIA <b>Réseau</b></span></a>
    <nav id="nav" aria-label="Navigation principale">${links.map(([h,l]) => `<a href="#/${h}" ${page===h?'aria-current="page"':''}>${l}</a>`).join('')}</nav>
    <div class="bar-right"><button class="burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="nav" data-act="burger">☰</button></div>`;
  $('#banner').innerHTML = S.demo ? `<div class="demo-banner">Mode démonstration — données fictives, rien n'est enregistré. <button data-act="exitDemo">Quitter la démo</button></div>` : '';
}
