"use strict";
/* ================= Expérimentations ================= */
async function pageExps(){
  CUR.exps = await api.list('experiments');
  CUR.after = renderExpList;
  const f = F.exps;
  return `<div class="wrap page">
    ${pbanner('experiences',"Atelier d'expérimentation",'Expérimentations','Hypothèse, protocole, résultats, décision : chaque test est documenté.', canExp() ? `<a class="btn btn-accent" href="#/experiences/nouvelle">${ic('flask')} Nouvelle expérimentation</a>` : '', `<div style="background:oklch(1 0 0 / .1);border-radius:16px;padding:10px 14px;width:420px;color:#fff" class="cyc-dark">${cycle(2)}</div>`)}
    <div class="toolbar" role="search">
      <input type="search" placeholder="Rechercher…" aria-label="Rechercher" data-filter="exps.q" value="${esc(f.q||'')}">
      <select aria-label="Statut" data-filter="exps.status"><option value="">Tous les statuts</option>${opts(EXP_ST,f.status)}</select>
      ${S.teams.length ? `<select aria-label="Équipe" data-filter="exps.team">${teamOpts(f.team,'Toutes les équipes')}</select>` : ''}
      <select aria-label="Périmètre" data-filter="exps.scope"><option value="">Mon SPSTI + réseau</option><option value="org" ${f.scope==='org'?'selected':''}>Mon SPSTI</option><option value="net" ${f.scope==='net'?'selected':''}>Partagées par le réseau</option></select>
    </div><div id="list"></div></div>`;
}
function renderExpList(){
  const f = F.exps, q = (f.q||'').toLowerCase();
  const r = CUR.exps.filter(e => (!f.status || e.status===f.status) && (!f.team || e.team_id===f.team) && (!q || (e.name+' '+e.problem).toLowerCase().includes(q))
    && (!f.scope || (f.scope==='org' && e.org_id===S.org) || (f.scope==='net' && e.org_id!==S.org)));
  $('#list').innerHTML = r.length ? `<div class="grid g3">${r.map(expCard).join('')}</div>` : empty('Aucune expérimentation ne correspond.', canExp() ? '<a class="btn btn-primary" href="#/experiences/nouvelle">Lancer la première</a>' : '<a class="btn btn-ghost" href="#/idees">Voir les idées</a>');
}
const EXP_FIELDS = [
  ['problem','Problème métier',"Quelle problématique concrète ?",true],
  ['objective','Objectif recherché','Ex. réduire le temps de rédaction sans perte de qualité'],
  ['audience','Public concerné','Ex. IPRP et infirmiers du groupe pilote'],
  ['hypothesis','Hypothèse à tester','Ex. un prompt structuré réduit de 30 % le temps de mise en forme'],
  ['solution','Solution ou outil utilisé','Ex. prompt « Trame FE » + relecture humaine'],
  ['conditions',"Conditions d'utilisation autorisées",'Niveau de données, outil autorisé, relecture obligatoire…'],
  ['protocol','Protocole de test','Qui teste, combien de cas, comment on mesure (avant / après)'],
  ['results','Résultats observés','À compléter pendant ou après le test'],
  ['limits','Limites et risques identifiés','Erreurs, biais, dérives d\'usage, données…'],
  ['decision','Décision finale','Généraliser, adapter, arrêter… et pourquoi']
];
async function pageExpForm(id, ideaId){
  let e = { name:'', data_level:'vert', visibility:'spsti' };
  CUR.srcExp = null; CUR.srcIdeaStatus = null;
  if (id) { const x = await api.get('experiments', id); if (!x) throw new Error('Expérimentation introuvable'); e = x; }
  else if (ideaId && ideaId.startsWith('src-')) {   // reproduire un test partagé par un autre SPSTI : on reprend le cadre, pas les résultats
    const s0 = await api.get('experiments', ideaId.slice(4));
    if (s0) { Object.assign(e, { name:s0.name, problem:s0.problem, objective:s0.objective, audience:s0.audience, hypothesis:s0.hypothesis, solution:s0.solution, conditions:s0.conditions, protocol:s0.protocol, limits:s0.limits, source_id:s0.id }); CUR.srcExp = s0; }
  }
  else if (ideaId) { const i = await api.get('ideas', ideaId); if (i) { Object.assign(e, { name:i.title, problem:i.problem, solution:i.solution, idea_id:i.id, audience:i.job, team_id:i.team_id }); CUR.srcIdeaStatus = i.status; } }
  if (!id && !canExp()) return `<div class="wrap page">${empty('Seuls les expérimentateurs et animateurs peuvent lancer une expérimentation. Rejoignez un test depuis une idée !','<a class="btn btn-ghost" href="#/idees">Voir les idées</a>')}</div>`;
  return `<div class="wrap page" style="max-width:900px"><a href="${id?'#/experiences/'+id:'#/experiences'}" class="small">← Retour</a>
    <h1 style="font-size:2.2rem;margin-top:10px">${id?'Modifier la fiche':'Nouvelle expérimentation'}</h1>
    <p class="muted">Une fiche en 12 points. Inutile de tout remplir dès le départ : résultats, limites et décision se complètent au fil du test.</p>
    <form data-form="exp" data-id="${id||''}" class="card">
      <input type="hidden" name="idea_id" value="${esc(e.idea_id||'')}"><input type="hidden" name="source_id" value="${esc(e.source_id||'')}">
      ${!id && CUR.srcExp ? `<div class="note" style="margin-bottom:18px">🔁 Vous reproduisez « ${esc(CUR.srcExp.name)} », partagée par ${esc(orgName(CUR.srcExp.org_id))}. Adaptez le protocole à votre contexte : les résultats et la décision seront les vôtres, et le SPSTI d'origine verra que son test a été repris.</div>` : ''}
      <div class="field"><label for="x-name"><span style="display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--navy);color:#fff;font-size:.72rem;margin-right:6px">1</span>Nom du projet</label><input id="x-name" type="text" name="name" required minlength="3" maxlength="140" value="${esc(e.name)}"></div>
      ${EXP_FIELDS.map(([k,l,h,req],n) => `<div class="field"><label for="x-${k}"><span class="num" style="display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--navy);color:#fff;font-size:.72rem;margin-right:6px">${n<7?n+2:n+3}</span>${l} <span class="hint">${esc(h)}</span></label><textarea id="x-${k}" name="${k}" ${req?'required':''} style="min-height:76px">${esc(e[k])}</textarea></div>`).join('')}
      ${id ? `<h3 style="margin-top:10px">📏 Mesure des résultats</h3>
      <div class="row2"><div class="field"><label for="x-te">Gain de temps estimé <span class="hint">minutes / semaine / utilisateur</span></label><input id="x-te" type="number" min="0" name="time_est_min" value="${e.time_est_min??''}"></div>
        <div class="field"><label for="x-tm">Gain de temps mesuré <span class="hint">laisser vide si non mesuré</span></label><input id="x-tm" type="number" min="0" name="time_measured_min" value="${e.time_measured_min??''}"></div></div>
      <div class="row2"><div class="field"><label for="x-mt">Méthode de mesure</label><input id="x-mt" type="text" name="time_method" value="${esc(e.time_method)}" placeholder="Chronométrage avant/après sur N cas…"></div>
        <div class="field"><label for="x-sat">Satisfaction des testeurs (1 à 5)</label><input id="x-sat" type="number" min="1" max="5" name="satisfaction" value="${e.satisfaction??''}"></div></div>` : ''}
      ${teamField(e.team_id)}
      ${dataLevelField(e.data_level)}${visField(e.visibility, 'mod')}
      <div style="display:flex;gap:10px;justify-content:flex-end"><a class="btn btn-ghost" href="${id?'#/experiences/'+id:'#/experiences'}">Annuler</a><button class="btn btn-primary" type="submit">${id?'Enregistrer':'Créer la fiche'}</button></div>
    </form></div>`;
}
async function pageExp(id){
  const e = await api.get('experiments', id);
  if (!e) return `<div class="wrap page">${empty('Cette expérimentation n\'existe pas ou ne vous est pas accessible.','<a class="btn btn-ghost" href="#/experiences">Retour</a>')}</div>`;
  const [mem, logs, idea, src, reps] = await Promise.all([
    api.list('experiment_members',{eq:{experiment_id:id},order:null}), api.list('experiment_logs',{eq:{experiment_id:id},asc:true}), e.idea_id ? api.get('ideas', e.idea_id) : null,
    e.source_id ? api.get('experiments', e.source_id).catch(()=>null) : null, api.rpc('replication_count', { p_exp:id }).catch(()=>0)
  ]);
  const sameOrg = e.org_id===S.org, owner = e.author_id===S.user.id, inside = mem.some(m => m.user_id===S.user.id);
  const canLog = sameOrg && (owner || isMod() || inside);
  const st = EXP_ST[e.status];
  const allowed = isMod() ? Object.keys(EXP_ST) : owner ? [e.status,'en_test','en_evaluation','suspendue'] : [];
  const fiche = [['name','Nom du projet'], ...EXP_FIELDS.slice(0,7).map(([k,l])=>[k,l])];
  const after = EXP_FIELDS.slice(7).map(([k,l])=>[k,l]);
  const sec = ([k,l], n) => `<div class="sec"><h3><span class="num">${n}</span>${esc(l)}</h3><div class="txt">${e[k] ? nl(e[k]) : '<span class="empty-v">À compléter</span>'}</div></div>`;
  return `<div class="wrap page"><a href="#/experiences" class="small">← Toutes les expérimentations</a>
  <div class="layout" style="margin-top:12px"><div>
    <div class="badges">${badge(st[0],st[1])}${dataBadge(e.data_level)}${visBadge(e)}${teamBadge(e)}${reps ? badge('🔁 Reproduite ' + reps + ' fois','b-teal') : ''}${demoBadge(e)}${fromOther(e)}</div>
    <h1 style="font-size:2.1rem">${esc(e.name)}</h1>
    ${idea ? `<p class="small">Issue de l'idée : <a href="#/idees/${idea.id}">${esc(idea.title)}</a></p>` : ''}
    ${e.source_id ? `<p class="small">🔁 Adaptée ${src ? `de <a href="#/experiences/${src.id}">${esc(src.name)}</a> (${esc(orgName(src.org_id))})` : "d'une expérimentation partagée par un autre SPSTI"}</p>` : ''}
    <div class="card" style="margin-bottom:20px">${cycle(EXP_STEP[e.status])}</div>
    ${e.status==='suspendue' ? '<div class="note warn" style="margin-bottom:18px">Expérimentation suspendue ou abandonnée. Arrêter un test qui ne donne pas satisfaction est une bonne décision.</div>' : ''}
    <div class="card"><h2 style="font-size:1.3rem">Fiche projet</h2><div class="fiche">${fiche.map((f,n)=>sec(f,n+1)).join('')}
      <div class="sec"><h3><span class="num">9</span>Participants</h3><div class="txt">${mem.length ? mem.map(m => esc(sameOrg ? (S.profiles[m.user_id]?.full_name||'Membre') : 'Testeur')).join(', ') : '<span class="empty-v">Aucun participant</span>'}</div></div>
      ${after.map((f,n)=>sec(f,n+10)).join('')}</div></div>

    <div class="card" style="margin-top:20px"><h2 style="font-size:1.3rem">📏 Indicateurs</h2>
      <div class="grid g4">
        <div class="kpi"><div class="v">${e.time_est_min ?? '—'}</div><div class="l">min / sem. estimées</div><div class="s">${badge('Estimation','b-gray')}</div></div>
        <div class="kpi"><div class="v">${e.time_measured_min ?? '—'}</div><div class="l">min / sem. mesurées</div><div class="s">${badge('Mesure','b-teal')}</div></div>
        <div class="kpi"><div class="v">${e.satisfaction ? e.satisfaction+'/5' : '—'}</div><div class="l">satisfaction testeurs</div></div>
        <div class="kpi"><div class="v">${logs.filter(l=>l.kind==='risque').length}</div><div class="l">risques signalés</div></div>
      </div>${e.time_method ? `<p class="small muted" style="margin-top:12px"><b>Méthode :</b> ${esc(e.time_method)}</p>` : ''}</div>

    <h2 style="margin-top:32px;font-size:1.4rem">Journal de l'expérimentation</h2>
    <div class="card">
      ${logs.map(l => `<div class="comment"><div class="avatar">${esc(initials(who(l)))}</div><div style="flex:1"><div class="who">${esc(who(l))} ${badge(LOG_K[l.kind][0],LOG_K[l.kind][1])} <span class="meta">· ${fmtDate(l.created_at)}</span></div><div>${nl(l.body)}</div></div></div>`).join('') || '<p class="muted">Aucune observation pour le moment.</p>'}
      ${canLog ? `<form data-form="log" data-id="${id}" style="margin-top:14px"><div class="row2 logrow"><select name="kind" aria-label="Type">${opts(LOG_K,'observation')}</select><textarea name="body" required maxlength="3000" placeholder="Ce que vous avez observé… (🟢 sans donnée nominative)" style="min-height:70px" aria-label="Observation"></textarea></div><div style="text-align:right;margin-top:8px"><button class="btn btn-primary sm" type="submit">Ajouter au journal</button></div></form>` : sameOrg ? '<p class="small muted">Rejoignez les testeurs pour contribuer au journal.</p>' : ''}
    </div>
  </div>
  <aside class="grid">
    ${sameOrg ? `<div class="card"><h3>Participer</h3>${inside ? `<p class="small">✅ Vous faites partie des testeurs.</p><button class="btn btn-ghost sm" data-act="leaveExp" data-id="${id}">Quitter le test</button>` : ['selectionnee','en_test','a_etudier'].includes(e.status) ? `<button class="btn btn-accent" style="width:100%" data-act="joinExp" data-id="${id}">🙋 Rejoindre les testeurs</button>` : '<p class="small muted">Les inscriptions sont fermées.</p>'}</div>` : `<div class="card"><h3>🌐 Partagé par ${esc(orgName(e.org_id))}</h3><p class="small muted">Reprenez son cadre (hypothèse, protocole, conditions) pour le tester dans votre SPSTI et comparer vos mesures.</p>${canExp() ? `<a class="btn btn-accent" style="width:100%" href="#/experiences/nouvelle/src-${id}">🔁 Reproduire dans mon SPSTI</a>` : '<p class="small muted">La création d\'un test est réservée aux expérimentateurs et animateurs de votre SPSTI.</p>'}</div>`}
    ${sameOrg && allowed.length ? `<div class="card"><h3>Statut</h3><form data-form="expStatus" data-id="${id}"><select name="status" aria-label="Statut">${Object.entries(EXP_ST).filter(([k])=>allowed.includes(k)).map(([k,v])=>`<option value="${k}" ${k===e.status?'selected':''}>${v[0]}</option>`).join('')}</select>
      <button class="btn btn-primary sm" style="margin-top:10px" type="submit">Mettre à jour</button></form>
      <p class="small muted" style="margin-top:10px">« Validée » et « Partagée » exigent des résultats et une décision documentés.${!isMod()?' Ces statuts sont réservés aux animateurs.':''}</p></div>` : ''}
    ${sameOrg && (owner || isMod()) ? `<a class="btn btn-ghost" href="#/experience-modifier/${id}">✏️ Compléter la fiche</a>` : ''}
    ${sameOrg && isAdmin() && e.network_status==='en_attente' ? modCard('experiments', id) : ''}
    <div class="card flat"><p class="small muted" style="margin:0">🧑‍⚕️ Les résultats d'une expérimentation ne valent jamais validation médicale, juridique ou réglementaire. Toute décision reste humaine.</p></div>
  </aside></div></div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  async joinExp(el){ await api.insert('experiment_members', { experiment_id:el.dataset.id, user_id:S.user.id }); toast('Vous rejoignez les testeurs 🙋'); route(); },
  async leaveExp(el){ await api.del('experiment_members', { experiment_id:el.dataset.id, user_id:S.user.id }); route(); },
});
Object.assign(FORMS, {
  async exp(d, f){
    if (d.data_level==='rouge') throw new Error('Données 🔴 interdites dans une expérimentation sans cadre formellement autorisé.');
    if (!await redCheck(d.name, ...EXP_FIELDS.map(([k]) => d[k]))) return;
    const row = clean(d);
    for (const k of ['time_est_min','time_measured_min','satisfaction']) if (k in row) row[k] = row[k]==null ? null : Number(row[k]);
    if (f.dataset.id) { delete row.idea_id; delete row.source_id; await api.update('experiments', { id:f.dataset.id }, row); toast('Fiche enregistrée'); go('#/experiences/'+f.dataset.id); }
    else {
      const r = await api.insert('experiments', { ...row, org_id:S.org });
      try { await api.insert('experiment_members', { experiment_id:r.id, user_id:S.user.id }); } catch {}
      // l'idée passe « Retenue » ; ensuite son statut suit automatiquement celui du test (en base)
      if (row.idea_id && isMod() && ['nouvelle','a_etudier'].includes(CUR.srcIdeaStatus)) { try { await api.update('ideas', { id:row.idea_id }, { status:'retenue' }); } catch {} }
      toast('Expérimentation créée 🧪'); go('#/experiences/'+r.id);
    }
  },
  async expStatus(d, f){ await api.update('experiments', { id:f.dataset.id }, { status:d.status }); toast('Statut mis à jour'); route(); },
  async log(d, f){ if (!await redCheck(d.body)) return; await api.insert('experiment_logs', { experiment_id:f.dataset.id, kind:d.kind, body:d.body.trim() }); toast('Ajouté au journal'); route(); },
});
