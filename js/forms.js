"use strict";
/* ================= Formulaires ================= */
const FORMS = {
  async login(d){ const { error } = await sb.auth.signInWithPassword({ email:d.email, password:d.password }); if (error) throw error; await loadContext(); go(S.org ? '#/' : '#/rejoindre'); },
  async signup(d){
    const { data, error } = await sb.auth.signUp({ email:d.email, password:d.password, options:{ data:{ full_name:d.full_name, job:d.job }, emailRedirectTo: location.href.split('#')[0] } });
    if (error) throw error;
    if (!data.session) { modal(`<h3>📩 Vérifiez votre boîte mail</h3><p>Un lien de confirmation a été envoyé à <b>${esc(d.email)}</b>. Cliquez dessus puis revenez vous connecter.</p><div class="dlg-foot"><button class="btn btn-primary" onclick="document.getElementById('dlg').close()">Compris</button></div>`); CUR.authTab='login'; route(); return; }
    await loadContext(); go('#/rejoindre');
  },
  async join(d){ await api.rpc('join_organization', { p_code:d.code }); await loadContext(); toast('Bienvenue dans le réseau !'); go('#/'); },
  async idea(d, f){
    if (d.data_level==='rouge') throw new Error('Données 🔴 interdites : reformulez sans information de santé ni nominative.');
    if (!await redCheck(d.title, d.problem, d.solution)) return;
    const row = clean({ title:d.title, problem:d.problem, job:d.job, frequency:d.frequency, impact:d.impact, solution:d.solution, data_level:d.data_level, visibility:d.visibility, team_id:d.team_id });
    if (f.dataset.id) { await api.update('ideas', { id:f.dataset.id }, row); toast('Idée mise à jour'); go('#/idees/'+f.dataset.id); }
    else { const r = await api.insert('ideas', { ...row, org_id:S.org }); toast(row.visibility==='reseau' ? 'Idée publiée — partage réseau en attente de validation' : 'Merci ! Votre idée est publiée 💡'); go('#/idees/'+r.id); }
  },
  async ideaStatus(d, f){ await api.update('ideas', { id:f.dataset.id }, { status:d.status, status_note:d.status_note||null }); toast('Statut mis à jour'); route(); },
  async comment(d, f){
    if (!await redCheck(d.body)) return;
    const row = { [f.dataset.k]:f.dataset.id, body:d.body.trim() };
    if (f.dataset.t==='prompt_comments' && d.worked) row.worked = d.worked==='oui';
    await api.insert(f.dataset.t, row); toast('Publié'); route();
  },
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
  async gsearch(d){ const q = (d.q || '').trim(); if (q) go('#/recherche/' + encodeURIComponent(q)); },
  async newDm(d){ if (d.peer) go('#/echanges/dm-' + d.peer); },
  async netmsg(d, f){
    const body = (d.body||'').trim(); if (!body) return;
    if (!await redCheck(body)) return;
    const m = await api.insert('network_messages', { theme:f.dataset.theme, org_id:S.org, body });
    const th = $('.thread');
    if (th && m) { th.querySelector('.empty')?.remove(); th.insertAdjacentHTML('beforeend', msgHtml({ ...m, _t:'network_messages' })); th.scrollTop = th.scrollHeight; }
    f.reset(); f.querySelector('textarea')?.focus();
  },
  async report(d, f){
    await api.insert('reports', { org_id:S.org, target_type:f.dataset.t, target_id:f.dataset.id, reason:d.reason, context:location.hash.slice(0,200), excerpt:String(CUR.rep?.[f.dataset.id] || '').slice(0,300) });
    closeModal(); toast('Signalement transmis aux animateurs. Merci.');
  },
  async orgDomains(d){
    const list = [...new Set((d.domains||'').toLowerCase().split(/[,;\s]+/).map(x => x.replace(/^.*@/,'').trim()).filter(Boolean))];
    if (list.some(x => !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(x))) throw new Error('Domaine invalide. Exemple attendu : mon-service.fr');
    await api.update('organizations', { id:S.org }, { email_domains:list });
    if (S.orgs[S.org]) S.orgs[S.org].email_domains = list;
    toast(list.length ? 'Adhésion limitée à : ' + list.join(', ') : 'Filtre retiré : le code d\'adhésion suffit'); route();
  },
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
  async msg(d, f){
    const body = (d.body||'').trim(); if (!body) return;
    if (!await redCheck(body)) return;
    const ch = CUR.chat;
    const m = ch.startsWith('dm-') ? dmNorm(await api.insert('direct_messages', { org_id:S.org, recipient_id:ch.slice(3), body }))
      : await api.insert('messages', { org_id:S.org, team_id: ch==='general' ? null : ch, body });
    const th = $('.thread');
    if (th && m && !th.querySelector(`[data-mid="${m.id}"]`)) { th.querySelector('.empty')?.remove(); th.insertAdjacentHTML('beforeend', msgHtml(m)); th.scrollTop = th.scrollHeight; }
    f.reset(); f.querySelector('textarea')?.focus();
  },
  async team(d){ const r = await api.insert('teams', clean({ org_id:S.org, name:d.name, description:d.description, color:d.color||'teal', is_open:d.is_open!=='0' })); await loadTeams(); toast('Équipe créée 👥'); go('#/echanges/' + r.id); },
  async addMember(d, f){ await api.insert('team_members', { team_id:f.dataset.id, user_id:d.user_id, role:'membre' }); toast('Collègue ajouté·e à l\'équipe'); route(); },
  async challenge(d){ await api.insert('challenges', clean({ ...d, org_id:S.org })); toast('Défi lancé 🎯'); route(); },
  async asst(d, f){
    const st = asstState(), mode = st.mode, q = (d.q||'').trim(); if (!q || st.busy) return;
    if (!await redCheck(q)) return;
    const h = st.hist[mode]; h.push({ role:'user', content:q }); f.reset(); st.busy = true; renderAsst();
    const btn = f.querySelector('[type=submit]');
    try {
      const msgs = (mode === 'idee' ? h.slice(-1) : h.slice(-6)).map(({ role, content }) => ({ role, content }));
      h.push({ role:'assistant', content: await iaAppel(mode, msgs) });
    } catch (e) { h.pop(); toast(errMsg(e), 'err'); f.elements.q.value = q; }
    finally { st.busy = false; renderAsst(); if (btn) btn.disabled = false; }
  },
  async profile(d){ const v = clean(d); v.notif_email = !!d.notif_email; await api.update('profiles', { id:S.user.id }, v); await loadContext(); toast('Profil enregistré'); route(); },
  async fdsVerif(d, f){ await api.update('fds', { id:f.dataset.id }, { statut:'verifiee', verifie_par:d.par.trim(), verifie_le:d.le }); toast('FDS marquée vérifiée ✔'); route(); },
  async newOrg(d){ await api.rpc('create_organization', { p_name:d.name, p_short:d.short }); await loadContext(); toast('SPSTI créé. Basculez dessus depuis votre profil pour obtenir son code.'); route(); },
  async newPassword(d){ const { error } = await sb.auth.updateUser({ password:d.password }); if (error) throw error; closeModal(); toast('Mot de passe modifié'); }
};
