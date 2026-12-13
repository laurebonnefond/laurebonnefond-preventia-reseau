"use strict";
/* ================= Base documentaire (par SPSTI, protégée) ================= */
const DOC_CATS = ['Procédures & modèles','Réglementation','Supports de prévention','Formation','Organisation interne','Comptes rendus (non nominatifs)'];
const DOC_EXT = { pdf:['PDF','var(--red)'], docx:['DOCX','var(--navy-2)'], doc:['DOC','var(--navy-2)'], odt:['ODT','var(--navy-2)'], xlsx:['XLSX','oklch(0.48 0.12 150)'], xls:['XLS','oklch(0.48 0.12 150)'], ods:['ODS','oklch(0.48 0.12 150)'], csv:['CSV','oklch(0.48 0.12 150)'], pptx:['PPTX','var(--orange-ink)'], ppt:['PPT','var(--orange-ink)'], png:['PNG','var(--violet)'], jpg:['JPG','var(--violet)'], jpeg:['JPG','var(--violet)'], txt:['TXT','var(--muted)'] };
const DOC_ACCEPT = '.' + Object.keys(DOC_EXT).join(',.');
const extOf = n => (String(n).split('.').pop() || '').toLowerCase();
const fmtSize = b => b==null ? '' : b < 1024*1024 ? Math.max(1, Math.round(b/1024)) + ' Ko' : (b/1048576).toFixed(1).replace('.',',') + ' Mo';
const DEMO_FILES = {};   // fichiers déposés pendant la démo (restent dans le navigateur)
function docCard(d){
  const [lab, col] = DOC_EXT[extOf(d.file_name)] || ['FICHIER','var(--muted)'];
  const own = d.author_id===S.user.id;
  return `<div class="card item" style="gap:10px">
    <div style="display:flex;gap:14px;align-items:flex-start">
      <div style="width:54px;height:64px;border-radius:10px;flex:none;background:${col};color:#fff;display:grid;place-items:center;font-weight:700;font-size:.72rem;position:relative;clip-path:polygon(0 0,72% 0,100% 22%,100% 100%,0 100%)">${lab}</div>
      <div style="min-width:0;flex:1"><h3 style="font-size:1rem">${esc(d.title)}</h3><div class="meta">${esc(d.category)} · ${fmtSize(d.size_bytes)}</div></div>
    </div>
    ${d.description ? `<p style="-webkit-line-clamp:2">${esc(d.description)}</p>` : ''}
    <div class="badges" style="margin:0">${dataBadge(d.data_level)}${visBadge(d)}${teamBadge(d)}${demoBadge(d)}${fromOther(d)}</div>
    <div class="ft" style="display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:10px;border-top:1px solid var(--line);font-size:.82rem;color:var(--muted)">
      <span class="avatar" style="width:26px;height:26px;font-size:.66rem">${esc(initials(who(d)))}</span><span>${esc(who(d))} · ${fmtDate(d.created_at)}</span>
      <span style="margin-left:auto;display:flex;gap:6px">
        <button class="btn btn-soft sm" data-act="docOpen" data-id="${d.id}" title="Ouvrir / télécharger" aria-label="Ouvrir ${esc(d.title)}">${ic('download')}</button>
        ${d.org_id===S.org && isAdmin() && d.network_status==='en_attente' ? `<button class="btn btn-primary sm" data-act="netMod" data-t="documents" data-id="${d.id}" data-v="approuve" title="Valider le partage réseau">${ic('globe')}</button>` : ''}
        ${d.org_id===S.org && (own || isAdmin()) ? `<button class="btn btn-danger sm" data-act="docDel" data-id="${d.id}" title="Supprimer" aria-label="Supprimer ${esc(d.title)}">✕</button>` : ''}
      </span></div></div>`;
}
async function pageDocs(){
  let docs;
  try { docs = await api.list('documents'); }
  catch (e) {
    return `<div class="wrap page">${pbanner('documents','Base documentaire','Documents partagés','Procédures, modèles et supports de votre SPSTI.')}
      <div class="note warn">La base documentaire n'est pas encore activée : l'administrateur doit exécuter dans Supabase les scripts du dossier <b>supabase/migrations</b>. Vous pouvez l'essayer dans la démo.</div></div>`;
  }
  CUR.docs = docs; F.docs ??= {};
  CUR.after = renderDocList;
  const used = docs.filter(d => d.org_id===S.org).reduce((a,d)=>a+(d.size_bytes||0),0);
  return `<div class="wrap page">
    ${pbanner('documents','Base documentaire · '+esc(orgName(S.org)),'Documents partagés','Procédures, modèles vierges, supports de prévention : un seul endroit, accessible uniquement aux membres de votre SPSTI.', `<button class="btn btn-accent" data-act="docUpload">${ic('upload')} Déposer un document</button>`)}
    <div class="grid g4" style="margin-bottom:22px">
      ${kcard('folder','Documents', docs.filter(d=>d.org_id===S.org).length, 'dans mon SPSTI')}
      ${kcard('globe','Partagés par le réseau', docs.filter(d=>d.org_id!==S.org).length, 'autres SPSTI, validés', 'k-violet')}
      ${kcard('lock','Accès', 'Privé', 'Fichiers non publics, liens temporaires', 'k-navy')}
      ${kcard('upload','Espace utilisé', fmtSize(used) || '0 Ko', 'par mon SPSTI · 1 Go pour tout le réseau (offre gratuite)', 'k-orange')}
    </div>
    <div class="chips" style="margin-bottom:14px" role="group" aria-label="Catégories">
      <button class="btn btn-ghost sm ${!F.docs.cat?'on':''}" data-act="docCat" data-v="">Toutes</button>
      ${DOC_CATS.map(c => `<button class="btn btn-ghost sm ${F.docs.cat===c?'on':''}" data-act="docCat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}
    </div>
    <div class="toolbar" role="search"><input type="search" placeholder="Rechercher un document…" aria-label="Rechercher" data-filter="docs.q" value="${esc(F.docs.q||'')}">
      ${S.teams.length ? `<select aria-label="Équipe" data-filter="docs.team">${teamOpts(F.docs.team,'Toutes les équipes')}</select>` : ''}
      <select aria-label="Périmètre" data-filter="docs.scope"><option value="">Mon SPSTI + réseau</option><option value="org" ${F.docs.scope==='org'?'selected':''}>Mon SPSTI</option><option value="net" ${F.docs.scope==='net'?'selected':''}>Partagés par le réseau</option><option value="mine" ${F.docs.scope==='mine'?'selected':''}>Mes dépôts</option></select></div>
    <div id="list"></div>
    <div class="note warn" style="margin-top:24px">🔴 Jamais de document contenant des données de santé, des noms de salariés ou des informations confidentielles d'adhérents. Déposez des <b>modèles vierges</b>, des procédures et des supports génériques.</div></div>`;
}
function renderDocList(){
  const f = F.docs, q = (f.q||'').toLowerCase();
  const r = CUR.docs.filter(d => (!f.cat || d.category===f.cat) && (!f.team || d.team_id===f.team) && (!q || (d.title+' '+(d.description||'')+' '+d.file_name).toLowerCase().includes(q))
    && (!f.scope || (f.scope==='org' && d.org_id===S.org) || (f.scope==='net' && d.org_id!==S.org) || (f.scope==='mine' && d.author_id===S.user.id)));
  $('#list').innerHTML = r.length ? `<div class="grid g3">${r.map(docCard).join('')}</div>` : empty('Aucun document ne correspond.', `<button class="btn btn-accent" data-act="docUpload">${ic('upload')} Déposer le premier</button>`);
}
function docUploadForm(){
  return `<h2>Déposer un document</h2>
  <form data-form="doc">
    <div class="field"><label for="d-f">Fichier <span class="hint">PDF, Word, Excel, PowerPoint, OpenDocument, image ou texte · 50 Mo max</span></label><input id="d-f" type="file" name="file" required accept="${DOC_ACCEPT}" style="padding:10px;border:1px dashed var(--teal);border-radius:12px;width:100%;background:var(--teal-soft)"></div>
    <div class="field"><label for="d-t">Titre</label><input id="d-t" type="text" name="title" required minlength="3" maxlength="140"></div>
    <div class="row2"><div class="field"><label for="d-c">Catégorie</label><select id="d-c" name="category">${DOC_CATS.map(c=>`<option>${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label for="d-d">Description <span class="hint">Facultatif</span></label><input id="d-d" type="text" name="description" maxlength="300"></div></div>
    ${teamField(null)}
    ${dataLevelField('vert')}${visField('spsti', 'self')}
    <div class="dlg-foot"><button type="button" class="btn btn-ghost" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="submit">${ic('upload')} Déposer</button></div>
  </form>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  docUpload(){ modal(docUploadForm()); },
  docCat(el){ F.docs.cat = el.dataset.v; route(); },
  async docOpen(el){
    const d = CUR.docs.find(x => x.id===el.dataset.id); if (!d) return;
    if (d.is_demo && !DEMO_FILES[d.storage_path]) { toast('Exemple fictif : aucun fichier réel derrière ce document.'); return; }
    if (S.demo) { window.open(DEMO_FILES[d.storage_path], '_blank', 'noopener'); return; }
    const { data, error } = await sb.storage.from('documents').createSignedUrl(d.storage_path, 120, { download:d.file_name });
    if (error) throw error;
    window.open(data.signedUrl, '_blank', 'noopener');
  },
  async docDel(el){
    const d = CUR.docs.find(x => x.id===el.dataset.id); if (!d) return;
    if (!await confirmBox('Supprimer définitivement « ' + d.title + ' » ?','Supprimer')) return;
    if (!S.demo) { const { error } = await sb.storage.from('documents').remove([d.storage_path]); if (error) throw error; }
    await api.del('documents', { id:d.id }); toast('Document supprimé'); route();
  },
});
Object.assign(FORMS, {
  async doc(d, f){
    if (d.data_level==='rouge') throw new Error('Données 🔴 interdites dans la base documentaire.');
    const file = f.querySelector('input[type=file]').files[0];
    if (!file) throw new Error('Choisissez un fichier.');
    if (file.size > 52428800) throw new Error('Fichier trop volumineux (50 Mo maximum).');
    if (!DOC_EXT[extOf(file.name)]) throw new Error('Format non accepté.');
    if (!await redCheck(d.title, d.description, file.name)) return;
    const safeName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w.-]+/g,'-').slice(-80);
    const path = `${S.org}/${newId()}-${safeName}`;
    if (S.demo) DEMO_FILES[path] = URL.createObjectURL(file);
    else { const { error } = await sb.storage.from('documents').upload(path, file, { contentType:file.type || undefined, upsert:false }); if (error) throw error; }
    try {
      await api.insert('documents', clean({ org_id:S.org, title:d.title, description:d.description, category:d.category, data_level:d.data_level, visibility:d.visibility, team_id:d.team_id, storage_path:path, file_name:file.name, mime_type:file.type||null, size_bytes:file.size }));
    } catch (e) { if (!S.demo) await sb.storage.from('documents').remove([path]); throw e; }
    closeModal(); toast(d.visibility==='reseau' ? 'Document déposé — partage réseau en attente de validation' : 'Document déposé 📁'); route();
  },
});
