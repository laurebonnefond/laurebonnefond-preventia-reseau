"use strict";
/* ================= Tableau de bord ================= */
async function pageDashboard(){
  const [ideas, exps, prompts, logs, ints, mems, coms] = await Promise.all([
    api.list('ideas',{eq:{org_id:S.org}}), api.list('experiments',{eq:{org_id:S.org}}), api.list('prompts',{eq:{org_id:S.org}}),
    api.list('experiment_logs'), api.list('idea_interests',{order:null}), api.list('experiment_members',{order:null}), api.list('idea_comments')
  ]);
  const f = F.dash, since = { '30':30, '90':90, '365':365 }[f.period];
  const inP = x => !since || new Date(x.created_at) > Date.now() - since*864e5;
  const I = ideas.filter(i => inP(i) && (!f.job || i.job===f.job));
  const E = exps.filter(inP);
  const eIds = new Set(E.map(e=>e.id)), iIds = new Set(I.map(i=>i.id));
  const L = logs.filter(l => eIds.has(l.experiment_id));
  const participants = new Set([...I.map(i=>i.author_id), ...ints.filter(x=>iIds.has(x.idea_id)).map(x=>x.user_id), ...mems.filter(m=>eIds.has(m.experiment_id)).map(m=>m.user_id), ...L.map(l=>l.author_id), ...coms.filter(c=>iIds.has(c.idea_id)).map(c=>c.author_id)].filter(Boolean));
  const studied = I.filter(i => i.status!=='nouvelle').length;
  const running = E.filter(e => ['selectionnee','en_test'].includes(e.status)).length;
  const evaluated = E.filter(e => ['en_evaluation','validee','partagee'].includes(e.status)).length;
  const documented = E.filter(e => ['validee','partagee'].includes(e.status)).length;
  const shared = [...I, ...E, ...prompts].filter(x => x.network_status==='approuve').length;
  const est = E.reduce((s,e)=>s+(e.time_est_min||0),0), meas = E.filter(e=>e.time_measured_min!=null);
  const measSum = meas.reduce((s,e)=>s+e.time_measured_min,0);
  const sats = E.filter(e=>e.satisfaction); const sat = sats.length ? (sats.reduce((s,e)=>s+e.satisfaction,0)/sats.length).toFixed(1) : '—';
  const risks = L.filter(l=>l.kind==='risque');
  const kpi = (v,l,s='') => `<div class="card kpi"><div class="v">${v}</div><div class="l">${l}</div>${s?`<div class="s">${s}</div>`:''}</div>`;
  const maxSt = Math.max(1, ...Object.keys(IDEA_ST).map(k => I.filter(i=>i.status===k).length));
  return `<div class="wrap page">
    ${pbanner('tableau','Tableau de bord · '+esc(orgName(S.org)),'Ce que le pilote produit','Indicateurs collectifs. Ils ne servent jamais à évaluer ou classer une personne.')}
    <div class="page-head" style="justify-content:flex-end"><div class="chips"><select aria-label="Période" data-dash="period"><option value="all">Depuis le début</option><option value="30" ${f.period==='30'?'selected':''}>30 derniers jours</option><option value="90" ${f.period==='90'?'selected':''}>3 derniers mois</option><option value="365" ${f.period==='365'?'selected':''}>12 derniers mois</option></select>
      <select aria-label="Métier" data-dash="job">${jobOpts(f.job,'Tous les métiers')}</select></div></div>
    <div class="grid g4">
      ${kcard('idea','Idées déposées',I.length,'','k-orange')}${kcard('search','Idées étudiées',studied)}${kcard('flask','Tests en cours',running,'','k-navy')}${kcard('chart','Tests évalués',evaluated,'','k-violet')}
      ${kcard('check','Solutions documentées',documented,'Validées pour un usage défini','k-green')}${kcard('globe','Partagés au réseau',shared)}${kcard('users','Participants actifs',participants.size,'Personnes ayant contribué','k-rose')}${kcard('star','Satisfaction / 5',sat,sats.length+' évaluation(s)','k-orange')}
    </div>
    <div class="grid g2" style="margin-top:22px">
      <div class="card"><h3>Entonnoir des idées</h3><div class="bars">${Object.entries(IDEA_ST).map(([k,[l]]) => { const n = I.filter(i=>i.status===k).length; return `<div class="bar-row"><span>${l}</span><div class="bar-track"><div class="bar-fill" style="width:${n/maxSt*100}%;${k==='non_retenue'?'background:var(--line)':k==='partagee'?'background:var(--green)':''}"></div></div><b>${n}</b></div>`; }).join('')}</div></div>
      <div class="card"><h3>⏱ Temps gagné</h3>
        <div class="grid g2"><div class="kpi"><div class="v">${est}</div><div class="l">min / sem. estimées</div><div class="s">${badge('Estimation','b-gray')}</div></div>
        <div class="kpi"><div class="v">${meas.length?measSum:'—'}</div><div class="l">min / sem. mesurées</div><div class="s">${badge(meas.length+' mesure(s)','b-teal')}</div></div></div>
        <p class="small muted" style="margin-top:12px">Somme des gains par utilisateur et par semaine déclarés dans chaque fiche. Une estimation n'est jamais présentée comme une mesure. Méthode documentée dans chaque expérimentation.</p></div>
    </div>
    <div class="grid g2" style="margin-top:22px">
      <div class="card"><h3>Détail par expérimentation</h3><div class="table-wrap"><table><thead><tr><th>Projet</th><th>Statut</th><th>Estimé</th><th>Mesuré</th></tr></thead><tbody>${E.map(e=>`<tr><td><a href="#/experiences/${e.id}">${esc(e.name)}</a></td><td>${badge(EXP_ST[e.status][0],EXP_ST[e.status][1])}</td><td>${e.time_est_min??'—'}</td><td>${e.time_measured_min??'—'}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Aucune donnée</td></tr>'}</tbody></table></div></div>
      <div class="card"><h3>⚠️ Risques et limites récurrents</h3>${risks.length ? risks.slice(0,6).map(r=>`<p class="small" style="border-left:3px solid var(--red);padding-left:10px">${esc(r.body)}</p>`).join('') : '<p class="muted">Aucun risque signalé dans les journaux.</p>'}</div>
    </div></div>`;
}
