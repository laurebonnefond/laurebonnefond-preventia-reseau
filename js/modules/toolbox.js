"use strict";
/* ================= Boîte à outils : prompts & outils ================= */
async function pageToolbox(tab){
  const tabs = `<div class="tabs" role="tablist"><a href="#/outils/prompts" role="tab" ${tab==='prompts'?'aria-current="page"':''}>✍️ Prompts & méthodes</a><a href="#/outils/catalogue" role="tab" ${tab!=='prompts'?'aria-current="page"':''}>🧰 Outils IA</a></div>`;
  const head = pbanner('outils','Boîte à outils IA','Réutiliser ce qui marche',"Prompts éprouvés, méthodes et outils, avec leurs conditions d'usage.",
    tab==='prompts' ? `<a class="btn btn-accent" href="#/prompt-nouveau">${ic('prompt')} Partager un prompt</a>` : isMod() ? `<a class="btn btn-accent" href="#/outil-nouveau">${ic('plus')} Référencer un outil</a>` : '');
  if (tab==='prompts') {
    CUR.prompts = await api.list('prompts');
    CUR.after = renderPromptList;
    const f = F.prompts;
    const themes = [...new Set(CUR.prompts.map(p=>p.theme).filter(Boolean))];
    return `<div class="wrap page">${head}${tabs}
      <div class="toolbar" role="search"><input type="search" placeholder="Rechercher un prompt…" aria-label="Rechercher" data-filter="prompts.q" value="${esc(f.q||'')}">
        <select aria-label="Métier" data-filter="prompts.job">${jobOpts(f.job,'Tous les métiers')}</select>
        <select aria-label="Thème" data-filter="prompts.theme"><option value="">Tous les thèmes</option>${themes.map(t=>`<option ${t===f.theme?'selected':''}>${esc(t)}</option>`).join('')}</select></div>
      <div id="list"></div></div>`;
  }
  const tools = await api.list('tools');
  CUR.tools = tools;
  return `<div class="wrap page">${head}${tabs}
    <div class="grid g4" style="margin-bottom:24px">${Object.entries(MATURITY).map(([k,[l,d,c]]) => `<div class="card flat" style="padding:16px">${badge(l,c)}<p class="small muted" style="margin:8px 0 0">${d}</p></div>`).join('')}</div>
    ${tools.length ? `<div class="grid g3">${tools.map(t => `<button class="card item" style="text-align:left;font:inherit;cursor:pointer" data-act="toolDetail" data-id="${t.id}">
      <div class="badges">${badge(MATURITY[t.maturity][0],MATURITY[t.maturity][2])}${demoBadge(t)}${fromOther(t)}</div><h3>${esc(t.name)}</h3><p>${esc(t.purpose||'')}</p>
      <div class="meta">${esc(t.category||'')} · ${esc(t.job||'Tous métiers')}</div><span class="more">Fiche outil →</span></button>`).join('')}</div>`
      : empty('Aucun outil référencé.')}
    <div class="note warn" style="margin-top:24px">Aucun outil n'est réputé conforme du seul fait d'être listé ici. Avant tout usage d'un service IA externe : conditions contractuelles, lieu de traitement, conservation et réutilisation des données sont vérifiées avec le DPO et la DSI.</div></div>`;
}
function renderPromptList(){
  const f = F.prompts, q = (f.q||'').toLowerCase();
  const r = CUR.prompts.filter(p => (!f.job || p.job===f.job) && (!f.theme || p.theme===f.theme) && (!q || (p.title+' '+(p.description||'')+' '+p.content).toLowerCase().includes(q)));
  $('#list').innerHTML = r.length ? `<div class="grid g3">${r.map(p => `<div class="card item">
    <div class="badges">${dataBadge(p.data_level)}${p.theme?badge(esc(p.theme),'b-gray'):''}${demoBadge(p)}${fromOther(p)}</div>
    <h3><a href="#/prompt/${p.id}" style="text-decoration:none;color:inherit">${esc(p.title)}</a></h3><p>${esc(p.description||p.problem||'')}</p>
    <div class="meta">${esc(p.job||'Tous métiers')} · vérifié le ${fmtDate(p.verified_at)}</div>
    <div class="chips" style="margin-top:auto;padding-top:10px"><button class="btn btn-soft sm" data-act="copyPrompt" data-id="${p.id}">📋 Copier</button><a class="btn btn-ghost sm" href="#/prompt/${p.id}">Détails</a></div></div>`).join('')}</div>`
    : empty('Aucun prompt ne correspond.', '<a class="btn btn-primary" href="#/prompt-nouveau">Partager le premier</a>');
}
async function pagePrompt(id){
  const p = await api.get('prompts', id);
  if (!p) return `<div class="wrap page">${empty('Prompt introuvable.','<a class="btn btn-ghost" href="#/outils">Retour</a>')}</div>`;
  const coms = await api.list('prompt_comments',{eq:{prompt_id:id},asc:true});
  CUR.prompt = p;
  const own = p.author_id===S.user.id, sameOrg = p.org_id===S.org;
  return `<div class="wrap page"><a href="#/outils/prompts" class="small">← Bibliothèque de prompts</a>
  <div class="layout" style="margin-top:12px"><div>
    <div class="badges">${dataBadge(p.data_level)}${visBadge(p)}${demoBadge(p)}${fromOther(p)}</div>
    <h1 style="font-size:2.1rem">${esc(p.title)}</h1>
    ${p.description ? `<p class="lead" style="font-size:1.05rem">${esc(p.description)}</p>` : ''}
    <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">Le prompt</h3><button class="btn btn-accent sm" data-act="copyPrompt" data-id="${id}">📋 Copier le prompt</button></div>
      <pre class="prompt">${esc(p.content)}</pre>
      ${p.problem?`<div class="sec" style="margin-top:20px"><h3>Problème résolu</h3><div class="txt">${nl(p.problem)}</div></div>`:''}
      ${p.example?`<div class="sec"><h3>Exemple (données fictives)</h3><div class="txt">${nl(p.example)}</div></div>`:''}
      ${p.limits?`<div class="sec"><h3>Limites identifiées</h3><div class="txt">${nl(p.limits)}</div></div>`:''}</div>
    <h2 style="margin-top:32px;font-size:1.4rem">Retours d'expérience (${coms.length})</h2>
    <div class="badges">${badge('✅ A marché : ' + coms.filter(c => c.worked===true).length,'b-green')}${badge('⚠️ N\'a pas marché : ' + coms.filter(c => c.worked===false).length,'b-orange')}</div>
    <div class="card">${coms.map(c => `<div class="comment"><div class="avatar">${esc(initials(who(c)))}</div><div style="flex:1"><div class="who">${esc(who(c))} <span class="meta">· ${fmtDate(c.created_at)}</span></div><div>${c.worked===true ? badge('✅ A marché','b-green')+' ' : c.worked===false ? badge('⚠️ N\'a pas marché','b-orange')+' ' : ''}${nl(c.body)}</div>${c.author_id===S.user.id?`<button class="btn btn-ghost sm" style="margin-top:6px" data-act="delComment" data-t="prompt_comments" data-id="${c.id}">Supprimer</button>`:reportBtn('prompt_comments', c)}</div></div>`).join('') || '<p class="muted">Vous l\'avez utilisé ? Dites ce qui a marché ou non.</p>'}
      <form data-form="comment" data-t="prompt_comments" data-k="prompt_id" data-id="${id}" style="margin-top:14px"><textarea name="body" required maxlength="2000" aria-label="Votre retour" placeholder="Votre retour d'expérience : avec quel outil, sur quel cas (fictif), ce qu'il a fallu corriger…" style="min-height:80px"></textarea><div style="display:flex;gap:10px;justify-content:flex-end;align-items:center;margin-top:8px;flex-wrap:wrap"><select name="worked" aria-label="Le prompt a-t-il marché ?" style="width:auto"><option value="">Résultat : non précisé</option><option value="oui">✅ A marché</option><option value="non">⚠️ N'a pas marché</option></select><button class="btn btn-primary sm" type="submit">Publier</button></div></form></div>
  </div><aside class="grid">
    <div class="card"><dl class="kv"><dt>Métier</dt><dd>${esc(p.job||'—')}</dd><dt>Thème</dt><dd>${esc(p.theme||'—')}</dd><dt>Type</dt><dd>${esc(p.task_type||'—')}</dd><dt>Testé avec</dt><dd>${esc(p.model_tested||'—')}</dd><dt>Auteur</dt><dd>${esc(who(p))}</dd><dt>Vérifié le</dt><dd>${fmtDate(p.verified_at)}</dd></dl></div>
    ${sameOrg && (own || isMod()) ? `<div class="card"><h3>Gérer</h3><div class="chips"><button class="btn btn-soft sm" data-act="verifyPrompt" data-id="${id}">✓ Revérifié aujourd'hui</button><a class="btn btn-ghost sm" href="#/prompt-modifier/${id}">Modifier</a><button class="btn btn-danger sm" data-act="delItem" data-t="prompts" data-id="${id}" data-back="#/outils/prompts">Supprimer</button></div></div>` : ''}
    ${sameOrg && isAdmin() && p.network_status==='en_attente' ? modCard('prompts', id) : ''}
    <div class="note">Relisez toujours le résultat. Un prompt aide à rédiger, il ne remplace ni votre expertise ni la vérification des sources.</div>
  </aside></div></div>`;
}
async function pagePromptForm(id){
  let p = { title:'', job:S.profile?.job||'', data_level:'vert', visibility:'spsti' };
  if (id) { const x = await api.get('prompts', id); if (!x) throw new Error('Prompt introuvable'); p = x; }
  const F_ = [['title','Titre','text',true],['description','Description courte','text'],['problem','Problème résolu','area'],['content','Le prompt (avec [ZONES À COMPLÉTER])','area',true],['model_tested','Outil ou modèle avec lequel vous l\'avez testé','text'],['example','Exemple d\'utilisation avec données fictives','area'],['limits','Limites identifiées','area']];
  return `<div class="wrap page" style="max-width:860px"><a href="${id?'#/prompt/'+id:'#/outils/prompts'}" class="small">← Retour</a>
    <h1 style="font-size:2.2rem;margin-top:10px">${id?'Modifier le prompt':'Partager un prompt ou une méthode'}</h1>
    <form data-form="prompt" data-id="${id||''}" class="card">
      ${F_.map(([k,l,t,req]) => `<div class="field"><label for="p-${k}">${l}</label>${t==='text' ? `<input id="p-${k}" type="text" name="${k}" ${req?'required':''} maxlength="200" value="${esc(p[k])}">` : `<textarea id="p-${k}" name="${k}" ${req?'required minlength="10"':''} style="${k==='content'?'min-height:200px;font-family:ui-monospace,monospace':''}">${esc(p[k])}</textarea>`}</div>`).join('')}
      <div class="row2"><div class="field"><label for="p-job">Métier</label><select id="p-job" name="job">${jobOpts(p.job)}</select></div>
        <div class="field"><label for="p-th">Thème</label><input id="p-th" type="text" name="theme" list="themes" value="${esc(p.theme)}"><datalist id="themes"><option>Prévention</option><option>Communication</option><option>Organisation</option><option>Administratif</option><option>Formation</option><option>Veille</option></datalist></div></div>
      <div class="field"><label for="p-tt">Type de tâche</label><input id="p-tt" type="text" name="task_type" list="tt" value="${esc(p.task_type)}"><datalist id="tt"><option>Rédaction</option><option>Synthèse</option><option>Structuration</option><option>Pédagogie</option><option>Recherche</option></datalist></div>
      ${dataLevelField(p.data_level)}${visField(p.visibility, 'self')}
      <div style="display:flex;gap:10px;justify-content:flex-end"><a class="btn btn-ghost" href="${id?'#/prompt/'+id:'#/outils/prompts'}">Annuler</a><button class="btn btn-primary" type="submit">${id?'Enregistrer':'Publier'}</button></div>
    </form></div>`;
}
async function pageToolForm(id){
  if (!isMod()) return `<div class="wrap page">${empty('Le référencement des outils est réservé aux animateurs.','<a class="btn btn-ghost" href="#/outils/catalogue">Retour</a>')}</div>`;
  let t = { name:'', maturity:'reference', visibility:'spsti' };
  if (id) { const x = await api.get('tools', id); if (!x) throw new Error('Outil introuvable'); t = x; }
  const F_ = [['name','Nom de l\'outil','text',true],['category','Catégorie','text'],['purpose','Objectif','area'],['problem','Problème qu\'il aide à résoudre','area'],['access','Conditions d\'accès','text'],['allowed_data','🟢 Données autorisées','area'],['forbidden_data','🔴 Données interdites','area'],['limits','Limites connues','area'],['guide','Guide d\'utilisation','area'],['example','Exemple concret','area'],['referent','Référent de la ressource','text'],['url','Lien','text']];
  return `<div class="wrap page" style="max-width:860px"><a href="#/outils/catalogue" class="small">← Retour</a><h1 style="font-size:2.2rem;margin-top:10px">${id?'Modifier l\'outil':'Référencer un outil'}</h1>
    <form data-form="tool" data-id="${id||''}" class="card">
      <div class="field"><label>Niveau de maturité</label><div class="choice">${Object.entries(MATURITY).map(([k,[l,d]])=>`<label><input type="radio" name="maturity" value="${k}" ${t.maturity===k?'checked':''}><span><b>${l}</b><span class="small muted">${d}</span></span></label>`).join('')}</div></div>
      ${F_.map(([k,l,ty,req]) => `<div class="field"><label for="t-${k}">${l}</label>${ty==='text'?`<input id="t-${k}" type="text" name="${k}" ${req?'required':''} value="${esc(t[k])}">`:`<textarea id="t-${k}" name="${k}" style="min-height:70px">${esc(t[k])}</textarea>`}</div>`).join('')}
      <div class="field"><label for="t-job">Métier</label><select id="t-job" name="job">${jobOpts(t.job)}</select></div>
      ${visField(t.visibility, 'modonly')}
      <div style="display:flex;gap:10px;justify-content:flex-end">${id?`<button type="button" class="btn btn-danger" data-act="delItem" data-t="tools" data-id="${id}" data-back="#/outils/catalogue">Supprimer</button>`:''}<button class="btn btn-primary" type="submit">Enregistrer</button></div>
    </form></div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  copyPrompt(el){ const p = (CUR.prompts||[]).find(x=>x.id===el.dataset.id) || CUR.prompt; if (p) copyText(p.content); },
  async verifyPrompt(el){ await api.update('prompts', { id:el.dataset.id }, { verified_at:new Date().toISOString().slice(0,10) }); toast('Date de vérification mise à jour'); route(); },
  toolDetail(el){
    const t = CUR.tools.find(x=>x.id===el.dataset.id); if (!t) return;
    const row = (l,v) => v ? `<div class="sec"><h3>${l}</h3><div class="txt">${nl(v)}</div></div>` : '';
    modal(`<div class="badges">${badge(MATURITY[t.maturity][0],MATURITY[t.maturity][2])}${demoBadge(t)}</div><h2>${esc(t.name)}</h2>
      ${row('Objectif',t.purpose)}${row('Problème résolu',t.problem)}${row('Métier',t.job)}${row('Conditions d\'accès',t.access)}
      <div class="grid g2">${row('🟢 Données autorisées',t.allowed_data)}${row('🔴 Données interdites',t.forbidden_data)}</div>
      ${row('Limites connues',t.limits)}${row('Guide d\'utilisation',t.guide)}${row('Exemple',t.example)}${row('Référent',t.referent)}
      ${t.url && /^https?:\/\//.test(t.url) ? `<p><a href="${esc(t.url)}" target="_blank" rel="noopener">Ouvrir l'outil ↗</a></p>` : ''}
      <div class="dlg-foot">${isMod() && t.org_id===S.org ? `<a class="btn btn-ghost" href="#/outil-modifier/${t.id}" onclick="document.getElementById('dlg').close()">Modifier</a>` : ''}<button class="btn btn-primary" onclick="document.getElementById('dlg').close()">Fermer</button></div>`);
  },
});
Object.assign(FORMS, {
  async prompt(d, f){
    if (d.data_level==='rouge') throw new Error('Un prompt partagé ne doit contenir aucune donnée 🔴.');
    if (!await redCheck(d.title, d.description, d.problem, d.content, d.example, d.limits)) return;
    const row = clean(d);
    if (f.dataset.id) { await api.update('prompts', { id:f.dataset.id }, row); toast('Prompt mis à jour'); go('#/prompt/'+f.dataset.id); }
    else { const r = await api.insert('prompts', { ...row, org_id:S.org }); toast('Prompt partagé ✍️'); go('#/prompt/'+r.id); }
  },
  async tool(d, f){
    const row = clean(d);
    if (f.dataset.id) await api.update('tools', { id:f.dataset.id }, row); else await api.insert('tools', { ...row, org_id:S.org });
    toast('Outil enregistré'); go('#/outils/catalogue');
  },
});
