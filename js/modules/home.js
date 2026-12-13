"use strict";
/* ================= Accueil connecté (tableau de bord personnel) ================= */
const safe = p => p.catch(() => []);   // table absente (migration non appliquée) => liste vide
async function ideaStats(){
  const [ints, coms] = await Promise.all([safe(api.list('idea_interests',{order:null})), safe(api.list('idea_comments',{order:null}))]);
  const st = {};
  for (const x of ints) (st[x.idea_id] ??= {likes:0,coms:0,testers:0}).likes++, x.wants_to_test && st[x.idea_id].testers++;
  for (const c of coms) (st[c.idea_id] ??= {likes:0,coms:0,testers:0}).coms++;
  CUR.ideaStats = st; return st;
}
/* Données personnelles : tout ce que la personne a produit ou suivi */
async function myData(){
  const uid = S.user.id;
  const [ideas, com, ints, mems, prs, exps, logs, msgs, tms] = await Promise.all([
    api.list('ideas',{eq:{author_id:uid}}), api.list('idea_comments',{eq:{author_id:uid},order:null}),
    api.list('idea_interests',{eq:{user_id:uid},order:null}), api.list('experiment_members',{eq:{user_id:uid},order:null}),
    api.list('prompts',{eq:{author_id:uid}}), api.list('experiments',{eq:{author_id:uid}}),
    safe(api.list('experiment_logs',{eq:{author_id:uid},order:null})), safe(api.list('messages',{eq:{author_id:uid},order:null})),
    safe(api.list('team_members',{eq:{user_id:uid},order:null}))
  ]);
  return { ideas, com, ints, mems, prs, exps, logs, msgs, tms };
}
/* Parcours IA : 5 niveaux, simple indicateur de progression (non cliquable) */
function journeyLevels(m){
  return [
    ['🌱','Curieux·se', true],
    ['💡','Contributeur·rice', m.ideas.length>0 || m.prs.length>0 || m.com.length>=3],
    ['🧪','Testeur·se', m.mems.length>0 || m.ints.some(i=>i.wants_to_test)],
    ['📊','Référent·e', m.exps.some(e=>['en_evaluation','validee','partagee'].includes(e.status))],
    ['🌐','Passeur·se', [...m.ideas,...m.prs,...m.exps].some(x=>x.network_status==='approuve')]
  ];
}
function journey(m){
  const L = journeyLevels(m); let n = 0; while (n < L.length && L[n][2]) n++;
  const pct = Math.max(0, n-1) / (L.length-1) * 80;
  return `<ol class="journey" aria-label="Parcours IA : niveau ${n} sur ${L.length}"><span class="jfill" style="width:${pct}%"></span>${L.map(([i,l],k) =>
    `<li class="${k<n-1?'got':k===n-1?'now':''}"><i>${i}</i>${l}</li>`).join('')}</ol>`;
}
function weekly(m){
  const all = [...m.ideas, ...m.com, ...m.prs, ...m.exps, ...m.logs, ...m.msgs].map(x => new Date(x.created_at).getTime());
  const W = 7*864e5, now = Date.now();
  const b = Array.from({length:8}, (_,k) => all.filter(t => t > now-(8-k)*W && t <= now-(7-k)*W).length);
  const max = Math.max(1, ...b);
  return `<div class="spark" role="img" aria-label="Contributions des 8 dernières semaines : ${b.join(', ')}">${b.map((v,k) =>
    `<div title="${v} contribution(s)"><span class="${v?'':'z'}" style="height:${Math.max(4, v/max*100)}%"></span><small>${k===7?'auj.':'S-'+(7-k)}</small></div>`).join('')}</div>`;
}
async function pageHome(){
  const [ideas, exps, chs, logs, m, stats, teams, msgs] = await Promise.all([
    api.list('ideas'), api.list('experiments'), api.list('challenges',{eq:{org_id:S.org,active:true},limit:1}),
    api.list('experiment_logs',{limit:4}), myData(), ideaStats(), safe(api.list('teams',{eq:{org_id:S.org}})), safe(api.list('messages',{limit:60}))
  ]);
  const ch = chs[0];
  const first = (S.profile?.full_name||'').split(' ')[0];
  const expMap = Object.fromEntries(exps.map(e=>[e.id,e]));
  const myIdeaIds = new Set(m.ideas.map(i=>i.id));
  const likes = Object.entries(stats).filter(([k])=>myIdeaIds.has(k)).reduce((a,[,v])=>({l:a.l+v.likes,t:a.t+v.testers,c:a.c+v.coms}),{l:0,t:0,c:0});
  const followed = new Set([...m.mems.map(x=>x.experiment_id), ...m.exps.map(e=>e.id)]);
  const myExps = exps.filter(e => followed.has(e.id));
  const gainEst = myExps.reduce((a,e)=>a+(e.time_est_min||0),0), gainMes = myExps.filter(e=>e.time_measured_min!=null);
  const advanced = m.ideas.filter(i=>['retenue','en_test','validee','partagee'].includes(i.status)).length;
  const myTeamIds = new Set(m.tms.map(t=>t.team_id));
  const myTeams = teams.filter(t => myTeamIds.has(t.id));
  const lastMsg = tid => msgs.filter(x => (x.team_id||null)===tid).sort((a,b)=>a.created_at<b.created_at?1:-1)[0];
  const L = journeyLevels(m); let lvl = 0; while (lvl < L.length && L[lvl][2]) lvl++;
  const tip = [null,'Proposez une idée ou partagez un prompt pour devenir Contributeur·rice.','Cliquez « Je veux tester » sur une idée pour devenir Testeur·se.','Portez une expérimentation jusqu\'au bilan pour devenir Référent·e.','Faites partager une contribution au réseau pour devenir Passeur·se.'][lvl];
  return `<div class="wrap page">
    <section class="pbanner dark" style="${bannerStyle('accueil')};min-height:300px">
      <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:28px;align-items:end" class="welcome-g">
        <div><span class="eyebrow">${esc(orgName(S.org))} · ${esc(ROLES[S.role])}</span>
          <h1>Bonjour ${esc(first)} 👋</h1>
          <p>Quelle tâche vous a fait perdre du temps cette semaine ?</p>
          <div class="cta"><a class="btn btn-accent" href="#/idees/nouvelle">${ic('idea')} J'ai une idée</a><a class="btn btn-ghost" href="#/idees/nouvelle" data-act="needInspire">Je ne sais pas quoi proposer</a></div></div>
        <div style="background:oklch(0.2 0.05 255 / .45);border:1px solid oklch(1 0 0 / .15);border-radius:18px;padding:16px 18px;backdrop-filter:blur(8px)">
          <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:.9rem">Mon parcours IA</b><span style="font-size:.8rem;opacity:.75">Niveau ${lvl}/5 · jamais de classement</span></div>
          ${journey(m)}
          ${tip ? `<p style="font-size:.82rem;margin:12px 0 0;opacity:.85">🎯 ${tip}</p>` : '<p style="font-size:.82rem;margin:12px 0 0">🏅 Parcours complet : merci de faire vivre le réseau !</p>'}
        </div>
      </div>
    </section>

    <nav class="tiles" aria-label="Accès rapides">
      <a class="tile t-orange" href="#/idees/nouvelle">${ic('idea')}Proposer une idée</a>
      <a class="tile t-navy" href="#/experiences">${ic('flask')}Expérimentations</a>
      <a class="tile t-teal" href="#/outils/prompts">${ic('prompt')}Prompts prêts à l'emploi</a>
      <a class="tile t-violet" href="#/echanges">${ic('chat')}Échanges d'équipe</a>
      <a class="tile t-rose" href="#/documents">${ic('folder')}Base documentaire</a>
      <a class="tile t-green" href="#/tableau">${ic('chart')}Résultats du SPSTI</a>
    </nav>

    ${sh('Mon tableau de bord', '<a class="btn btn-ghost sm" href="#/profil">Mon profil</a>')}
    <div class="grid g4">
      ${kcard('idea','Mes idées', m.ideas.length, advanced ? `${advanced} retenue(s), en test, validée(s) ou partagée(s)` : 'La première prend 2 minutes', 'k-orange')}
      ${kcard('heart','Soutiens reçus', likes.l, `${likes.t} volontaire(s) pour tester · ${likes.c} commentaire(s)`, 'k-rose')}
      ${kcard('flask','Tests suivis', followed.size, `${m.logs.length} observation(s) au journal`, 'k-navy')}
      ${kcard('clock','Temps gagné visé', gainEst ? gainEst+'<small style="font-size:1rem"> min/sem.</small>' : '—', gainMes.length ? `${gainMes.reduce((a,e)=>a+e.time_measured_min,0)} min mesurées sur ${gainMes.length} test(s)` : 'Estimation des tests que je suis', 'k-green')}
    </div>
    <div class="grid g3" style="margin-top:18px">
      <div class="card"><h3>Mon activité</h3><p class="small muted" style="margin:0 0 6px">Idées, commentaires, prompts, journaux et messages · 8 semaines</p>${weekly(m)}</div>
      <div class="card"><h3>Où en sont mes idées ?</h3>${m.ideas.length ? `<ul class="feed">${m.ideas.slice(0,4).map(i => { const st = IDEA_ST[i.status]; const s2 = stats[i.id]||{likes:0}; return `<li><span class="fi">${ic('idea')}</span><div style="flex:1;min-width:0"><a href="#/idees/${i.id}" style="font-weight:600;text-decoration:none;color:var(--navy)">${esc(i.title)}</a><div class="badges" style="margin:4px 0 0">${badge(st[0],st[1])}<span class="meta">${ic('heart')} ${s2.likes}</span></div></div></li>`; }).join('')}</ul>` : empty('Aucune idée pour le moment.','<a class="btn btn-accent sm" href="#/idees/nouvelle">Proposer une idée</a>')}</div>
      <div class="card"><h3>Mes équipes</h3>${myTeams.length ? `<ul class="feed">${myTeams.map(t => { const lm = lastMsg(t.id); return `<li><span class="fi tc-${t.color}" style="color:#fff">${esc(initials(t.name))}</span><div style="flex:1;min-width:0"><a href="#/echanges/${t.id}" style="font-weight:600;text-decoration:none;color:var(--navy)">${esc(t.name)}</a><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${lm ? esc(who(lm).split(' ')[0]+' : '+lm.body) : 'Pas encore de message'}</div></div></li>`; }).join('')}</ul>` : `<p class="muted small">Vous n'êtes dans aucune équipe.</p>`}<a class="btn btn-soft sm" href="#/echanges">${ic('chat')} Ouvrir les échanges</a></div>
    </div>

    ${ch ? `<div class="card" style="margin-top:28px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:var(--orange-soft);border-color:oklch(0.88 0.06 60)"><div class="kic" style="width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:var(--orange);color:#fff">${ic('target')}</div><div style="flex:1;min-width:220px"><b style="color:var(--orange-ink)">${esc(ch.title)}</b> ${demoBadge(ch)}<div>${esc(ch.question)}</div>${ch.ends_on?`<div class="meta">Jusqu'au ${fmtDate(ch.ends_on)}</div>`:''}</div><a class="btn btn-accent" href="#/idees/nouvelle" data-act="challengeIdea" data-q="${esc(ch.question)}">Proposer une solution</a></div>` : ''}

    ${sh('Expérimentations à découvrir', '<a class="btn btn-ghost sm" href="#/experiences">Tout voir</a>')}
    ${exps.length ? `<div class="grid g3">${exps.slice(0,3).map(expCard).join('')}</div>` : empty('Aucune expérimentation pour le moment.')}

    <div class="grid g2" style="align-items:start">
      <div>${sh('Dernières idées', '<a class="btn btn-ghost sm" href="#/idees">Tout voir</a>')}
        ${ideas.length ? `<div class="grid g2">${ideas.slice(0,2).map(i=>ideaCard(i)).join('')}</div>` : empty('Aucune idée pour le moment.')}</div>
      <div>${sh("Retours d'expérience")}
        <div class="card">${logs.length ? `<ul class="feed">${logs.map(l => `<li><span class="avatar" style="width:34px;height:34px;font-size:.75rem">${esc(initials(who(l)))}</span><div><div>${badge(LOG_K[l.kind][0],LOG_K[l.kind][1]+' log-k')} <a class="small" href="#/experiences/${l.experiment_id}">${esc(expMap[l.experiment_id]?.name||'Expérimentation')}</a></div><div class="small">${esc(l.body)}</div></div></li>`).join('')}</ul>` : '<p class="muted">Les observations des testeurs apparaîtront ici.</p>'}</div></div>
    </div>
  </div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  needInspire(){ CUR.inspire = true; },
  challengeIdea(el){ CUR.prefill = { problem:'Défi du moment : ' + el.dataset.q + '\n\nMa proposition : ' }; },
});
