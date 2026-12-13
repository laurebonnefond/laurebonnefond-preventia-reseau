"use strict";
/* ================= Actions ================= */
const ACTS = {
  burger(el){
    if (document.body.classList.contains('shell')) { const o = document.body.classList.toggle('side-open'); el.setAttribute('aria-expanded', o); return; }
    const n = $('#nav'); n.classList.toggle('open'); el.setAttribute('aria-expanded', n.classList.contains('open'));
  },
  closeModal(){ closeModal(); },
  docUpload(){ modal(docUploadForm()); },
  async fdsShare(el){ if (!await confirmBox('Partager cette FDS vérifiée avec tous les SPSTI du réseau ? Seul le contenu de la FDS est partagé.','Partager')) return; await api.update('fds', { id:el.dataset.id }, { visibilite:'reseau' }); toast('FDS partagée avec le réseau 🌐'); route(); },
  async fdsObsolete(el){ if (!await confirmBox('Rendre cette FDS obsolète ? Elle ne sera plus proposée, ni dans votre SPSTI ni dans le réseau.','Rendre obsolète')) return; await api.update('fds', { id:el.dataset.id }, { statut:'obsolete', visibilite:'spsti' }); toast('FDS rendue obsolète'); route(); },
  async fdsDelete(el){ if (!await confirmBox('Supprimer ce brouillon de FDS ?','Supprimer')) return; await api.del('fds', { id:el.dataset.id }); toast('FDS supprimée'); go('#/fds'); },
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
  closeSide(){ document.body.classList.remove('side-open'); },
  reload(el, ev){ ev.preventDefault(); route(); },
  teamFilter(el){ F[el.dataset.g].team = el.dataset.id; },
  async toggleTeamOpen(el){ await api.update('teams', { id:el.dataset.id }, { is_open:el.dataset.v==='1' }); await loadTeams(); toast(el.dataset.v==='1' ? 'Équipe ouverte à tout le SPSTI' : 'Équipe désormais sur invitation'); route(); },
  report(el){
    modal(`<h3>Signaler ce contenu</h3><p class="small muted">Le motif et un extrait du contenu sont transmis aux animateurs et administrateurs de votre SPSTI.</p>
      <form data-form="report" data-t="${esc(el.dataset.t)}" data-id="${esc(el.dataset.id)}"><div class="field"><label for="rp-r">Motif</label><select id="rp-r" name="reason"><option>Donnée de santé ou nominative</option><option>Information confidentielle d'un adhérent</option><option>Propos déplacé</option><option>Autre</option></select></div>
      <div class="dlg-foot"><button type="button" class="btn btn-ghost" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="submit">Signaler</button></div></form>`);
  },
  async resolveReport(el){ await api.update('reports', { id:el.dataset.id }, { resolved_at:new Date().toISOString() }); toast('Signalement traité'); route(); },
  async delReported(el){
    if (!await confirmBox('Supprimer le message signalé ?','Supprimer')) return;
    await api.del('messages', { id:el.dataset.target });
    await api.update('reports', { id:el.dataset.id }, { resolved_at:new Date().toISOString() }); toast('Message supprimé'); route();
  },
  async exportData(){
    const [m, dms, docs] = await Promise.all([myData(), safe(api.list('direct_messages',{order:null})), safe(api.list('documents',{eq:{author_id:S.user.id},order:null}))]);
    const out = { exporte_le:new Date().toISOString(), email:S.user.email, profil:S.profile, adhesions:S.memberships, idees:m.ideas, commentaires:m.com, soutiens:m.ints, tests_suivis:m.mems, prompts:m.prs, experimentations:m.exps, journaux:m.logs, messages:m.msgs, equipes:m.tms, messages_prives:dms, documents:docs };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type:'application/json' })); a.download = 'mes-donnees-preventia-reseau.json'; document.body.append(a); a.click(); a.remove();
    toast('Fichier de vos données téléchargé');
  },
  async deleteAccount(){
    if (!await confirmBox('Supprimer définitivement votre compte ? Vos messages seront effacés ; vos idées, prompts et expérimentations resteront visibles sans votre nom. Cette action est irréversible.','Supprimer mon compte')) return;
    await api.rpc('delete_my_account', {});
    try { await sb.auth.signOut(); } catch {}
    try { localStorage.removeItem('pr-org'); } catch {}
    await loadContext(); go('#/'); toast('Votre compte a été supprimé.');
  },
  async joinTeam(el){ await api.insert('team_members', { team_id:el.dataset.id, user_id:S.user.id, role:'membre' }); toast('Bienvenue dans l\'équipe 👋'); route(); },
  async leaveTeam(el){ if (!await confirmBox('Quitter cette équipe ? Vous ne verrez plus ses messages.','Quitter')) return; await api.del('team_members', { team_id:el.dataset.id, user_id:S.user.id }); go('#/echanges/general'); },
  async delTeam(el){ if (!await confirmBox("Supprimer l'équipe et tous ses messages ?",'Supprimer')) return; await api.del('teams', { id:el.dataset.id }); if (S.demo) { D.messages = D.messages.filter(m=>m.team_id!==el.dataset.id); D.team_members = D.team_members.filter(m=>m.team_id!==el.dataset.id); } await loadTeams(); toast('Équipe supprimée'); go('#/echanges/general'); },
  async delMsg(el){ if (!await confirmBox('Supprimer ce message ?','Supprimer')) return; await api.del(el.dataset.t || 'messages', { id:el.dataset.id }); el.closest('.msg')?.remove(); },
  authTab(el, ev){ ev.preventDefault(); CUR.authTab = el.dataset.t; route(); },
  async forgot(el, ev){
    ev.preventDefault();
    const email = $('#em')?.value;
    if (!email) { toast('Saisissez d\'abord votre e-mail', 'err'); $('#em')?.focus(); return; }
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0] });
    if (error) throw error; toast('Si un compte existe, un e-mail de réinitialisation a été envoyé.');
  },
  async startDemo(){ seedDemo(); S.demo = true; S.org = 'org-a'; try{localStorage.setItem('pr-org','org-a');}catch{} await loadContext(); go('#/'); toast('Bienvenue dans la démo : vous êtes administratrice fictive.'); },
  async exitDemo(){ S.demo = false; D = null; await loadContext(); go('#/'); },
  async logout(el, ev){ ev?.preventDefault(); if (S.demo) return ACTS.exitDemo(); await sb.auth.signOut(); await loadContext(); go('#/'); },
  needInspire(){ CUR.inspire = true; },
  asstMode(el){ asstState().mode = el.dataset.m; route(); },
  asstClear(){ const st = asstState(); st.hist[st.mode] = []; route(); },
  asstIdea(el){ const o = asstJSON(asstState().hist.idee[+el.dataset.i]?.content) || {}; CUR.prefill = { title:(o.titre||'').slice(0,140), problem:o.probleme||'', solution:o.solution||'' }; go('#/idees/nouvelle'); },

  challengeIdea(el){ CUR.prefill = { problem:'Défi du moment : ' + el.dataset.q + '\n\nMa proposition : ' }; },
  inspire(el){ const [t,p] = INSPIRE[+el.dataset.k]; const f = document.querySelector('form[data-form=idea]').elements; f.namedItem('title').value = t; f.namedItem('problem').value = p; f.namedItem('problem').focus(); renderSimilar(); },
  scrollExps(){ document.getElementById('experimentations')?.scrollIntoView({ behavior:'smooth' }); },
  async interest(el){
    const test = el.dataset.test==='1', mine = CUR.myInterest, id = CUR.idea.id;
    if (!test && mine) await api.del('idea_interests', { idea_id:id, user_id:S.user.id });
    else if (test && mine?.wants_to_test) await api.update('idea_interests', { idea_id:id, user_id:S.user.id }, { wants_to_test:false });
    else await api.upsert('idea_interests', { idea_id:id, user_id:S.user.id, wants_to_test:test }, ['idea_id','user_id']);
    route();
  },
  async delComment(el){ if (!await confirmBox('Supprimer ce commentaire ?','Supprimer')) return; await api.del(el.dataset.t, { id:el.dataset.id }); route(); },
  async delItem(el){ if (!await confirmBox('Supprimer définitivement cet élément ?','Supprimer')) return; await api.del(el.dataset.t, { id:el.dataset.id }); toast('Supprimé'); go(el.dataset.back); },
  async netMod(el){ await api.update(el.dataset.t, { id:el.dataset.id }, { network_status:el.dataset.v }); toast(el.dataset.v==='approuve' ? 'Partage réseau validé 🌐' : 'Partage refusé'); route(); },
  async joinExp(el){ await api.insert('experiment_members', { experiment_id:el.dataset.id, user_id:S.user.id }); toast('Vous rejoignez les testeurs 🙋'); route(); },
  async leaveExp(el){ await api.del('experiment_members', { experiment_id:el.dataset.id, user_id:S.user.id }); route(); },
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
  async toggleChallenge(el){ await api.update('challenges', { id:el.dataset.id }, { active:el.dataset.v==='1' }); route(); },
  copyCode(){ copyText($('#jcode').textContent); },
  async regenCode(){ if (!await confirmBox('Régénérer le code ? L\'ancien ne fonctionnera plus.','Régénérer')) return; await api.rpc('regenerate_join_code', { p_org:S.org }); toast('Nouveau code généré'); route(); },
  async removeMember(el){ if (!await confirmBox('Retirer ce membre de votre SPSTI ?','Retirer')) return; await api.del('memberships', { org_id:S.org, user_id:el.dataset.id }); toast('Membre retiré'); route(); },
  async switchOrg(el){ S.org = el.dataset.id; S.role = S.memberships.find(m=>m.org_id===S.org)?.role; try{localStorage.setItem('pr-org',S.org);}catch{} F.ideas.team = F.exps.team = F.docs.team = ''; await loadTeams(); toast('Espace : ' + orgName(S.org)); go('#/'); },
  async leaveOrg(){ if (!await confirmBox('Quitter ce SPSTI ? Vos contributions restent visibles par ses membres.','Quitter')) return; await api.del('memberships', { org_id:S.org, user_id:S.user.id }); try{localStorage.removeItem('pr-org');}catch{} await loadContext(); go('#/'); }
};
