"use strict";
/* ================= Pages : accueil public ================= */
function pillars(){
  const P = [
    ['Partager','Chacun exprime ses problématiques et ses idées, sans vocabulaire technique.','partager','var(--navy-2)','#/idees'],
    ['Expérimenter','Des volontaires testent outils, prompts et prototypes sur des cas concrets.','experimenter','var(--orange)','#/experiences'],
    ['Mutualiser','Les SPSTI partagent leurs bilans et réutilisent les solutions validées.','mutualiser','var(--teal)','#/outils']
  ];
  return `<div class="grid g3">${P.map(([t,d,i,c,h]) => `<a class="card item pillar" href="${h}"><div class="ic tuile" style="--c:${c}">${ic(i)}</div><h3>${t}</h3><p style="-webkit-line-clamp:4">${d}</p><span class="more">Découvrir →</span></a>`).join('')}</div>`;
}
function feuTricolore(){
  return `<div class="grid g3">
    <div class="card feu v"><h3><span class="tuile" style="--c:var(--green)">${ic('autorise')}</span>Autorisé</h3><p class="muted small">Utilisable dans la plateforme et les tests.</p><ul><li>Données fictives ou synthétiques</li><li>Documents publics (INRS, Code du travail)</li><li>Modèles vierges, procédures non confidentielles</li></ul></div>
    <div class="card feu o"><h3><span class="tuile" style="--c:var(--orange)">${ic('precaution')}</span>Avec précaution</h3><p class="muted small">Interne au SPSTI, jamais vers un outil IA externe non validé.</p><ul><li>Organisation interne, statistiques agrégées</li><li>Retours d'expérience sans nom</li><li>Documents de travail non nominatifs</li></ul></div>
    <div class="card feu r"><h3><span class="tuile" style="--c:var(--red)">${ic('interdit')}</span>Interdit</h3><p class="muted small">Jamais dans la plateforme ni dans un outil IA non autorisé.</p><ul><li>Données de santé, dossiers médicaux (DMST)</li><li>Noms, matricules, coordonnées de salariés</li><li>Documents confidentiels d'adhérents</li></ul></div>
  </div>`;
}
function cardFoot(it, right=''){
  const n = who(it);
  return `<div class="ft"><span class="avatar">${esc(initials(n))}</span><span>${esc(n)}</span><span class="stat">${right || fmtDate(it.created_at)}</span></div>`;
}
function expCard(e){
  const st = EXP_ST[e.status] || EXP_ST.a_etudier;
  const job = S.profiles?.[e.author_id]?.job || e.audience;
  return `<a class="card item cov" href="#/experiences/${e.id}">
    <div class="cv" style="${coverStyle(job)}"><div class="badges">${badge(st[0], st[1])}${demoBadge(e)}${fromOther(e)}</div></div>
    <div class="cb"><h3>${esc(e.name)}</h3><p>${esc(e.problem)}</p>
    <div class="meta">${ic('users')} ${esc(e.audience || 'Public à préciser')}</div>
    ${cardFoot(e, e.time_measured_min!=null ? `${ic('clock')} ${e.time_measured_min} min/sem.` : '')}</div></a>`;
}
function ideaCard(i, extra=''){
  const st = IDEA_ST[i.status] || IDEA_ST.nouvelle;
  const c = CUR.ideaStats?.[i.id];
  return `<a class="card item cov" href="#/idees/${i.id}">
    <div class="cv" style="${coverStyle(i.job)}"><div class="badges">${badge(st[0], st[1])}${i.data_level==='orange'?badge('🟠','b-orange'):''}${demoBadge(i)}${fromOther(i)}</div></div>
    <div class="cb"><h3>${esc(i.title)}</h3><p>${esc(i.problem)}</p>
    <div class="meta">${esc(i.job || 'Tous métiers')}${extra}</div>
    ${cardFoot(i, c ? `<span>${ic('heart')} ${c.likes}</span><span>${ic('comment')} ${c.coms}</span>` : '')}</div></a>`;
}
async function pageLanding(){
  if (!D) seedDemo();
  CUR.after = startHeroFx;
  const exps = D.experiments, ch = D.challenges[0];
  return `
  <section class="hero" aria-label="Présentation">
    <div class="hero-bg" aria-hidden="true"><div class="hero-bg-img" style="background-image:url('${HERO_IMG}')"></div></div>
    <canvas class="hero-fx" aria-hidden="true"></canvas>
    <div class="hero-veil" aria-hidden="true"></div>
    <div class="wrap"><div class="hero-text">
      <span class="eyebrow">Laboratoire collaboratif des SPSTI</span>
      <h1>Et si nous faisions de l'IA<br><em>un projet collectif</em> ?</h1>
      <p class="lead">Des idées du terrain aux solutions concrètes : expérimentons ensemble l'intelligence artificielle pour améliorer nos pratiques en santé au travail.</p>
      <div class="cta">
        <a class="btn btn-accent" href="${S.user?'#/idees/nouvelle':'#/connexion'}">💡 Partager une idée</a>
        <button class="btn btn-ghost" data-act="scrollExps">Découvrir les expérimentations</button>
        ${!S.user ? `<button class="btn btn-soft" data-act="startDemo">Explorer la démo</button>` : ''}
      </div>
      <div class="trust"><span>🛡️ Hébergement UE</span><span>🔒 Données isolées par SPSTI</span><span>🧑‍⚕️ Décision toujours humaine</span></div>
    </div></div>
  </section>

  <section class="band" style="padding-top:20px"><div class="wrap">
    <span class="eyebrow">Trois piliers</span><h2>Partager, expérimenter, mutualiser</h2>
    <p class="muted" style="max-width:640px">L'IA est un moyen d'améliorer nos pratiques, jamais une fin en soi. On part toujours d'un besoin du terrain.</p>
    ${pillars()}
  </div></section>

  <section class="band" style="background:var(--card);border-block:1px solid var(--line)"><div class="wrap">
    <span class="eyebrow">Comment ça marche</span><h2>Le cycle d'une idée, en 5 étapes visibles</h2>
    <p class="muted" style="max-width:680px">Chaque idée suit le même chemin. Une idée populaire n'est pas automatiquement validée : on teste, on mesure, puis on décide.</p>
    <div style="margin-top:30px">${cycle(2, true, true)}</div>
  </div></section>

  <section class="band"><div class="wrap">
    <span class="eyebrow">Règle n° 1</span><h2>Le feu tricolore des données</h2>
    <p class="muted" style="max-width:680px">Chaque idée, prompt et outil affiche son niveau de données. En cas de doute : on considère que c'est rouge.</p>
    ${feuTricolore()}
  </div></section>

  <section class="band" id="experimentations" style="padding-top:0"><div class="wrap">
    <div class="page-head"><div><span class="eyebrow">Expérimentations à découvrir</span><h2 style="margin:0">Exemples de projets</h2></div>${badge('Exemples fictifs, aucun résultat réel','b-line')}</div>
    <div class="grid g3">${exps.map(e => `<div class="card item"><div class="badges">${badge(EXP_ST[e.status][0],EXP_ST[e.status][1])}${badge('Exemple fictif','b-line')}</div><h3>${esc(e.name)}</h3><p><b>Problème :</b> ${esc(e.problem)}</p><div class="meta">👥 ${esc(e.audience)}</div></div>`).join('')}
      <div class="card item" style="background:var(--navy);color:#fff;border:0"><h3 style="color:#fff">🎯 ${esc(ch.title)}</h3><p style="color:oklch(1 0 0 / .85);-webkit-line-clamp:6">${esc(ch.question)}</p><a class="btn btn-accent sm" style="margin-top:auto;align-self:flex-start" href="${S.user?'#/idees/nouvelle':'#/connexion'}">Proposer une solution</a></div>
      <div class="card item"><h3>Pour qui ?</h3><p style="-webkit-line-clamp:8">Médecins du travail, infirmiers, IPRP, ergonomes, psychologues, assistants, équipes administratives et informatiques. Aucune compétence technique requise.</p><a class="btn btn-ghost sm" style="margin-top:auto;align-self:flex-start" href="#/connexion">Rejoindre le pilote</a></div>
    </div>
  </div></section>`;
}


/* ================= Hero animé : particules reliées + parallaxe ================= */
function startHeroFx(){
  const hero = document.querySelector('.hero'), cv = hero?.querySelector('.hero-fx');
  if (!cv) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
  const COLORS = ['31,58,104', '40,163,160', '56,140,220'];   // marine, turquoise, bleu
  let W = 0, H = 0, pts = [];
  const resize = () => {
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    const n = Math.round(Math.min(70, W * H / 16000));
    pts = Array.from({ length:n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: 1.5 + Math.random() * 2.8, c: COLORS[Math.random() * 3 | 0], ph: Math.random() * 6.28
    }));
  };
  resize(); addEventListener('resize', resize);
  const draw = t => {
    if (!cv.isConnected) { removeEventListener('resize', resize); return; }
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      if (!still) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    const fade = p => { const dx = (p.x - W/2) / (W * .3), dy = (p.y - H/2) / (H * .45); return Math.min(1, dx*dx + dy*dy); }; // 0 au centre, 1 sur les côtés
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 140) { ctx.strokeStyle = `rgba(56,140,220,${(1 - d / 140) * .35 * Math.min(fade(a), fade(b))})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (const p of pts) {
      const glow = .55 + .45 * Math.sin(t / 900 + p.ph), f = fade(p);
      ctx.fillStyle = `rgba(${p.c},${.25 * glow * f})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.28); ctx.fill();
      ctx.fillStyle = `rgba(${p.c},${.9 * f})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
    }
    if (!still) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  if (!still) hero.addEventListener('mousemove', e => {           // parallaxe douce au survol
    const r = hero.getBoundingClientRect(), bg = hero.querySelector('.hero-bg');
    bg.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * -24 + 'px');
    bg.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * -16 + 'px');
  });
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  scrollExps(){ document.getElementById('experimentations')?.scrollIntoView({ behavior:'smooth' }); },
});
