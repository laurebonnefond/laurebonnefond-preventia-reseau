"use strict";
/* ================= Idées ================= */
async function pageIdeas(){
  [CUR.ideas] = await Promise.all([api.list('ideas'), ideaStats()]);
  const f = F.ideas;
  CUR.after = renderIdeaList;
  return `<div class="wrap page">
    ${pbanner('idees','Boîte à idées','Les idées du terrain',"Problématiques, pistes d'amélioration, besoins : tout commence ici. Pas besoin de connaître l'IA.",`<a class="btn btn-accent" href="#/idees/nouvelle">${ic('idea')} J'ai une idée</a>`)}
    <div class="toolbar" role="search">
      <input type="search" placeholder="Rechercher une idée…" aria-label="Rechercher" data-filter="ideas.q" value="${esc(f.q||'')}">
      <select aria-label="Statut" data-filter="ideas.status"><option value="">Tous les statuts</option>${opts(IDEA_ST, f.status)}</select>
      <select aria-label="Métier" data-filter="ideas.job">${jobOpts(f.job,'Tous les métiers')}</select>
      ${S.teams.length ? `<select aria-label="Équipe" data-filter="ideas.team">${teamOpts(f.team,'Toutes les équipes')}</select>` : ''}
      <select aria-label="Périmètre" data-filter="ideas.scope"><option value="">Mon SPSTI + réseau</option><option value="mine" ${f.scope==='mine'?'selected':''}>Mes idées</option><option value="org" ${f.scope==='org'?'selected':''}>Mon SPSTI</option><option value="net" ${f.scope==='net'?'selected':''}>Partagées par le réseau</option></select>
    </div>
    <div id="list"></div></div>`;
}
function renderIdeaList(){
  const f = F.ideas, q = (f.q||'').toLowerCase();
  const r = CUR.ideas.filter(i => (!f.status || i.status===f.status) && (!f.job || i.job===f.job) && (!f.team || i.team_id===f.team)
    && (!q || (i.title+' '+i.problem).toLowerCase().includes(q))
    && (!f.scope || (f.scope==='mine' && i.author_id===S.user.id) || (f.scope==='org' && i.org_id===S.org) || (f.scope==='net' && i.org_id!==S.org)));
  $('#list').innerHTML = r.length ? `<p class="meta">${r.length} idée${r.length>1?'s':''}</p><div class="grid g3">${r.map(i=>ideaCard(i)).join('')}</div>`
    : empty('Aucune idée ne correspond à ces critères.', '<a class="btn btn-accent" href="#/idees/nouvelle">Proposer la première</a>');
}
function dataLevelField(cur='vert'){
  return `<div class="field"><label>Quel type d'information contient votre idée ? <span class="hint">Le feu tricolore des données</span></label>
    <div class="choice c3">
      <label><input type="radio" name="data_level" value="vert" ${cur==='vert'?'checked':''}><span><b>🟢 Fictif ou public</b><span class="small muted">Aucune information interne sensible</span></span></label>
      <label><input type="radio" name="data_level" value="orange" ${cur==='orange'?'checked':''}><span><b>🟠 Interne non nominatif</b><span class="small muted">Organisation, chiffres agrégés</span></span></label>
      <label><input type="radio" name="data_level" value="rouge"><span><b>🔴 Santé ou nominatif</b><span class="small muted">Noms, données médicales…</span></span></label>
    </div>
    <div class="stop" role="alert"><b>Stop : ces informations ne doivent pas être saisies ici.</b><br>Reformulez sans nom, sans donnée de santé ni document confidentiel. Décrivez le <i>problème</i>, pas le cas individuel.</div></div>`;
}
const PRIV_HINT = { self:'Vous uniquement', mod:'Vous et les animateurs de votre SPSTI', modonly:'Les animateurs de votre SPSTI uniquement' };
function teamField(cur){
  return S.teams.length ? `<div class="field"><label for="f-team">Équipe concernée <span class="hint">Facultatif · simple étiquette, ne change pas qui peut voir</span></label><select id="f-team" name="team_id">${teamOpts(cur)}</select></div>` : '';
}
function visField(cur='spsti', priv='self', canReseau=true){
  return `<div class="field"><label>Qui peut voir ce contenu ?</label><div class="choice c3">
    <label><input type="radio" name="visibility" value="prive" ${cur==='prive'?'checked':''}><span><b>🔒 Privé</b><span class="small muted">${PRIV_HINT[priv]}</span></span></label>
    <label><input type="radio" name="visibility" value="spsti" ${cur==='spsti'?'checked':''}><span><b>🏢 Mon SPSTI</b><span class="small muted">Les membres de votre service</span></span></label>
    ${canReseau ? `<label><input type="radio" name="visibility" value="reseau" ${cur==='reseau'?'checked':''}><span><b>🌐 Réseau</b><span class="small muted">Autres SPSTI, après validation d'un administrateur</span></span></label>` : ''}
  </div></div>`;
}
async function pageIdeaForm(id){
  let it = { title:'', problem:'', job:S.profile?.job||'', frequency:null, impact:null, solution:'', data_level:'vert', visibility:'spsti' };
  if (id) { const x = await api.get('ideas', id); if (!x) throw new Error('Idée introuvable'); it = x; }
  CUR.simPool = null;
  if (!id) {   // pour signaler les idées et tests proches pendant la saisie (mon SPSTI + partages du réseau)
    const [is, es] = await Promise.all([safe(api.list('ideas')), safe(api.list('experiments'))]);
    CUR.simPool = [...is.map(x => ({ t:x.title, p:x.problem, h:'#/idees/'+x.id, o:x.org_id, k:'💡' })), ...es.map(x => ({ t:x.name, p:x.problem, h:'#/experiences/'+x.id, o:x.org_id, k:'🧪' }))];
  }
  const pre = CUR.prefill; CUR.prefill = null;
  if (pre) Object.assign(it, pre);
  const showInsp = CUR.inspire; CUR.inspire = false;
  return `<div class="wrap page" style="max-width:820px">
    <a href="${id?'#/idees/'+id:'#/idees'}" class="small">← Retour</a>
    <h1 style="font-size:2.2rem;margin-top:10px">${id?'Modifier mon idée':'Partager une idée'}</h1>
    <p class="muted">Pas besoin de connaître l'IA. Décrivez simplement ce qui vous fait perdre du temps ou ce qui pourrait être plus simple.</p>
    <details class="card flat" style="margin-bottom:22px" ${showInsp?'open':''}><summary style="cursor:pointer;font-weight:600;color:var(--navy)">✨ En panne d'inspiration ? Exemples de problématiques fréquentes</summary>
      <div class="chips" style="margin-top:14px">${INSPIRE.map(([t,p],k) => `<button type="button" class="btn btn-ghost sm" data-act="inspire" data-k="${k}">${esc(t)}</button>`).join('')}</div></details>
    <form data-form="idea" data-id="${id||''}" class="card">
      <div class="field"><label for="f-title">Titre de l'idée</label><input id="f-title" type="text" name="title" required minlength="3" maxlength="140" value="${esc(it.title)}" placeholder="Ex. Préparer plus vite les comptes rendus de visite"></div>
      <div class="field"><label for="f-pb">Quel problème rencontrez-vous ? <span class="hint">Quelle tâche vous fait perdre du temps ? Qu'est-ce qui pourrait être plus simple ?</span></label><textarea id="f-pb" name="problem" required minlength="10" maxlength="4000">${esc(it.problem)}</textarea><div id="similar" aria-live="polite"></div></div>
      <div class="row2">
        <div class="field"><label for="f-job">Métier concerné</label><select id="f-job" name="job">${jobOpts(it.job)}</select></div>
        <div class="field"><label>À quelle fréquence ?</label><div class="chips">${Object.entries(FREQ).map(([k,v]) => `<label class="chip-radio" style="margin:0;font-weight:400"><input type="radio" name="frequency" value="${k}" ${it.frequency===k?'checked':''}><span>${v}</span></label>`).join('')}</div></div>
      </div>
      <div class="field"><label>Impact estimé sur votre quotidien</label><div class="chips">${Object.entries(IMPACT).map(([k,v]) => `<label class="chip-radio" style="margin:0;font-weight:400"><input type="radio" name="impact" value="${k}" ${it.impact===k?'checked':''}><span>${v}</span></label>`).join('')}</div></div>
      <div class="field"><label for="f-sol">Une solution imaginée ? <span class="hint">Facultatif</span></label><textarea id="f-sol" name="solution" maxlength="4000" style="min-height:80px">${esc(it.solution)}</textarea></div>
      ${teamField(it.team_id)}
      ${dataLevelField(it.data_level)}
      ${visField(it.visibility, 'mod')}
      <div style="display:flex;gap:10px;justify-content:flex-end"><a class="btn btn-ghost" href="${id?'#/idees/'+id:'#/idees'}">Annuler</a><button class="btn btn-accent" type="submit">${id?'Enregistrer':'Publier mon idée'}</button></div>
    </form></div>`;
}
/* Idées proches : repérage par mots communs, sans IA externe ni envoi de données */
const SIM_STOP = new Set('avec pour dans plus sans tout tous toute toutes cette cela comme mais donc nous vous leur leurs elle elles sont etre avoir fait faire tres bien aussi entre chaque apres avant temps beaucoup meme quand dont celle ceux quel quelle prend perd'.split(' '));
const simToks = t => new Set(String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').split(/[^a-z0-9]+/).filter(w => w.length>3 && !SIM_STOP.has(w)).map(w => w.replace(/(es|s|x)$/,'')));
function renderSimilar(){
  const box = $('#similar'), f = document.querySelector('form[data-form=idea]');
  if (!box || !f || !CUR.simPool) return;
  const mine = simToks(f.elements.namedItem('title').value + ' ' + f.elements.namedItem('problem').value);
  if (mine.size < 3) { box.innerHTML = ''; return; }
  const hits = CUR.simPool.map(x => { const o = simToks(x.t + ' ' + x.p); let n = 0; for (const w of mine) if (o.has(w)) n++; return { x, n, s:n / Math.max(1, Math.min(mine.size, o.size)) }; })
    .filter(h => h.n >= 3 && h.s >= 0.3).sort((a,b) => b.s - a.s).slice(0,3);
  box.innerHTML = hits.length ? `<div class="note" style="margin-top:10px"><b>Déjà abordé ?</b> Avant de publier, regardez si vous pouvez plutôt soutenir ou compléter :<ul style="margin:6px 0 0;padding-left:20px">${hits.map(({x}) => `<li>${x.k} <a href="${x.h}" target="_blank" rel="noopener">${esc(x.t)}</a>${x.o!==S.org ? ' · 🌐 ' + esc(orgName(x.o)) : ''}</li>`).join('')}</ul></div>` : '';
}
async function pageIdea(id){
  const it = await api.get('ideas', id);
  if (!it) return `<div class="wrap page">${empty('Cette idée n\'existe pas ou ne vous est pas accessible.','<a class="btn btn-ghost" href="#/idees">Retour aux idées</a>')}</div>`;
  const [coms, ints, exps] = await Promise.all([
    api.list('idea_comments',{eq:{idea_id:id},asc:true}), api.list('idea_interests',{eq:{idea_id:id},order:null}), api.list('experiments',{eq:{idea_id:id}})
  ]);
  const mine = ints.find(x => x.user_id===S.user.id);
  CUR.idea = it; CUR.myInterest = mine;
  const own = it.author_id===S.user.id, sameOrg = it.org_id===S.org;
  const testers = ints.filter(x => x.wants_to_test);
  const st = IDEA_ST[it.status];
  return `<div class="wrap page"><a href="#/idees" class="small">← Toutes les idées</a>
  <div class="layout" style="margin-top:12px">
    <div>
      <div class="badges">${badge(st[0],st[1])}${dataBadge(it.data_level)}${visBadge(it)}${teamBadge(it)}${demoBadge(it)}${fromOther(it)}</div>
      <h1 style="font-size:2.1rem">${esc(it.title)}</h1>
      <div class="card" style="margin-bottom:20px">${cycle(IDEA_STEP[it.status])}</div>
      ${it.status==='non_retenue' ? `<div class="note warn" style="margin-bottom:18px">Idée non retenue pour le moment.${it.status_note?' '+esc(it.status_note):''}</div>` : it.status_note ? `<div class="note" style="margin-bottom:18px"><b>Note de l'animateur :</b> ${esc(it.status_note)}</div>` : ''}
      <div class="card">
        <div class="sec"><h3>Le problème</h3><div class="txt">${nl(it.problem)}</div></div>
        ${it.solution ? `<div class="sec"><h3>Solution imaginée</h3><div class="txt">${nl(it.solution)}</div></div>` : ''}
        ${exps.length ? `<div class="sec"><h3>Expérimentations liées</h3>${exps.map(e=>`<a href="#/experiences/${e.id}">🧪 ${esc(e.name)}</a> ${badge(EXP_ST[e.status][0],EXP_ST[e.status][1])}`).join('<br>')}</div>` : ''}
      </div>
      <h2 style="margin-top:32px;font-size:1.4rem">Échanges (${coms.length})</h2>
      <div class="card">
        ${coms.map(c => `<div class="comment"><div class="avatar">${esc(initials(who(c)))}</div><div style="flex:1"><div class="who">${esc(who(c))} <span class="meta">· ${fmtDate(c.created_at)}</span></div><div>${nl(c.body)}</div>${c.author_id===S.user.id?`<button class="btn btn-ghost sm" style="margin-top:6px" data-act="delComment" data-t="idea_comments" data-id="${c.id}">Supprimer</button>`:reportBtn('idea_comments', c)}</div></div>`).join('') || '<p class="muted">Pas encore d\'échange. Une question, une suggestion, une expérience similaire ?</p>'}
        <form data-form="comment" data-t="idea_comments" data-k="idea_id" data-id="${id}" style="margin-top:14px"><label class="sr" for="cm">Votre commentaire</label><textarea id="cm" name="body" required maxlength="2000" placeholder="Votre question, suggestion ou retour… (🟢 sans donnée nominative)" style="min-height:80px"></textarea><div style="text-align:right;margin-top:8px"><button class="btn btn-primary sm" type="submit">Publier</button></div></form>
      </div>
    </div>
    <aside class="grid">
      <div class="card"><dl class="kv">
        <dt>Métier</dt><dd>${esc(it.job||'—')}</dd><dt>Fréquence</dt><dd>${FREQ[it.frequency]||'—'}</dd>
        <dt>Impact</dt><dd>${IMPACT[it.impact]||'—'}</dd><dt>Proposée par</dt><dd>${esc(who(it))}</dd><dt>Le</dt><dd>${fmtDate(it.created_at)}</dd></dl></div>
      <div class="card"><h3>Votre intérêt</h3>
        <div class="grid" style="gap:8px">
          <button class="btn btn-ghost ${mine?'on':''}" data-act="interest" data-test="0" aria-pressed="${!!mine}">👍 Ça m'intéresse · ${ints.length}</button>
          <button class="btn btn-ghost ${mine?.wants_to_test?'on':''}" data-act="interest" data-test="1" aria-pressed="${!!mine?.wants_to_test}">🙋 Je veux tester · ${testers.length}</button>
        </div>
        <p class="small muted" style="margin-top:10px">L'intérêt aide à prioriser, mais une idée n'est jamais validée par la popularité seule.</p>
        ${sameOrg && testers.length ? `<p class="small"><b>Volontaires :</b> ${testers.map(t=>esc(S.profiles[t.user_id]?.full_name||'Membre')).join(', ')}</p>` : ''}
      </div>
      ${sameOrg && isMod() ? `<div class="card"><h3>🧭 Animation</h3>
        <form data-form="ideaStatus" data-id="${id}"><div class="field"><label for="st">Statut</label><select id="st" name="status">${opts(IDEA_ST,it.status)}</select></div>
        <div class="field"><label for="sn">Note visible par tous <span class="hint">Pourquoi ce statut ?</span></label><textarea id="sn" name="status_note" style="min-height:70px">${esc(it.status_note)}</textarea></div>
        <button class="btn btn-primary sm" type="submit">Mettre à jour</button></form>
        ${canExp() ? `<a class="btn btn-soft sm" style="margin-top:10px;width:100%" href="#/experiences/nouvelle/${id}">🧪 Lancer une expérimentation</a>` : ''}</div>` : ''}
      ${sameOrg && isAdmin() && it.network_status==='en_attente' ? modCard('ideas', id) : ''}
      ${sameOrg && (own || isAdmin()) ? `<div class="card"><h3>Gérer</h3><div class="chips">${own?`<a class="btn btn-ghost sm" href="#/idee-modifier/${id}">Modifier</a>`:''}${(own && it.status==='nouvelle') || isAdmin() ? `<button class="btn btn-danger sm" data-act="delItem" data-t="ideas" data-id="${id}" data-back="#/idees">Supprimer</button>`:''}</div></div>` : ''}
    </aside></div></div>`;
}
function modCard(t, id){
  return `<div class="card" style="border-color:var(--orange)"><h3>🌐 Partage réseau à valider</h3><p class="small muted">Vérifiez l'absence de donnée nominative ou sensible et l'intérêt pour d'autres SPSTI.</p>
  <div class="chips"><button class="btn btn-primary sm" data-act="netMod" data-t="${t}" data-id="${id}" data-v="approuve">Valider le partage</button><button class="btn btn-danger sm" data-act="netMod" data-t="${t}" data-id="${id}" data-v="refuse">Refuser</button></div></div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  inspire(el){ const [t,p] = INSPIRE[+el.dataset.k]; const f = document.querySelector('form[data-form=idea]').elements; f.namedItem('title').value = t; f.namedItem('problem').value = p; f.namedItem('problem').focus(); renderSimilar(); },
  async interest(el){
    const test = el.dataset.test==='1', mine = CUR.myInterest, id = CUR.idea.id;
    if (!test && mine) await api.del('idea_interests', { idea_id:id, user_id:S.user.id });
    else if (test && mine?.wants_to_test) await api.update('idea_interests', { idea_id:id, user_id:S.user.id }, { wants_to_test:false });
    else await api.upsert('idea_interests', { idea_id:id, user_id:S.user.id, wants_to_test:test }, ['idea_id','user_id']);
    route();
  },
});
Object.assign(FORMS, {
  async idea(d, f){
    if (d.data_level==='rouge') throw new Error('Données 🔴 interdites : reformulez sans information de santé ni nominative.');
    if (!await redCheck(d.title, d.problem, d.solution)) return;
    const row = clean({ title:d.title, problem:d.problem, job:d.job, frequency:d.frequency, impact:d.impact, solution:d.solution, data_level:d.data_level, visibility:d.visibility, team_id:d.team_id });
    if (f.dataset.id) { await api.update('ideas', { id:f.dataset.id }, row); toast('Idée mise à jour'); go('#/idees/'+f.dataset.id); }
    else { const r = await api.insert('ideas', { ...row, org_id:S.org }); toast(row.visibility==='reseau' ? 'Idée publiée — partage réseau en attente de validation' : 'Merci ! Votre idée est publiée 💡'); go('#/idees/'+r.id); }
  },
  async ideaStatus(d, f){ await api.update('ideas', { id:f.dataset.id }, { status:d.status, status_note:d.status_note||null }); toast('Statut mis à jour'); route(); },
});
