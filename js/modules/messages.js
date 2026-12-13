"use strict";
/* ================= Échanges & équipes (intra-SPSTI) ================= */
/* Signaler un contenu aux animateurs (donnée sensible, propos déplacé) */
function reportBtn(t, x, cls='btn btn-ghost sm', label='⚑ Signaler'){
  (CUR.rep ??= {})[x.id] = x.body;
  return `<button class="${cls}" ${cls==='del'?'':'style="margin-top:6px"'} data-act="report" data-t="${t}" data-id="${x.id}" title="Signaler aux animateurs" aria-label="Signaler ce contenu">${label}</button>`;
}
function msgHtml(m){
  const mine = m.author_id===S.user.id, n = who(m);
  const t = new Date(m.created_at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  return `<div class="msg ${mine?'me':''}" data-mid="${m.id}"><span class="avatar" style="width:32px;height:32px;font-size:.72rem">${esc(initials(n))}</span>
    <div class="bubble"><div class="mh"><b>${esc(mine?'Moi':n)}</b> · ${t}${mine||(isAdmin()&&!m._t)?`<button class="del" data-act="delMsg" data-t="${m._t||'messages'}" data-id="${m.id}" title="Supprimer" aria-label="Supprimer le message">✕</button>`:''}${!mine && m._t!=='direct_messages' ? reportBtn(m._t||'messages', m, 'del', '⚑') : ''}${m._t==='direct_messages' && mine ? `<span title="${m.read_at?'Lu':'Envoyé'}">${m.read_at?' ✓✓':' ✓'}</span>` : ''}</div>${nl(m.body)}</div></div>`;
}
function threadHtml(msgs){
  let last = '', out = '';
  for (const m of msgs) {
    const d = new Date(m.created_at).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
    if (d !== last) { out += `<div class="day">${d}</div>`; last = d; }
    out += msgHtml(m);
  }
  return out || `<div class="empty">${emptyArt()}<p>Aucun message pour l'instant. Lancez la conversation !</p></div>`;
}
const dmNorm = m => ({ ...m, author_id:m.sender_id, _t:'direct_messages' });
async function refreshUnread(){
  const r = await safe(api.list('direct_messages',{eq:{recipient_id:S.user.id, read_at:null}, order:null}));
  CUR.unread = r.length;
  if (!S.demo && sb && !CUR.rtDm) {
    CUR.rtDm = sb.channel('dm-' + S.user.id)
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'direct_messages', filter:'recipient_id=eq.' + S.user.id }, ({ new:m }) => {
        const th = $('.thread');
        if (th && CUR.chat === 'dm-' + m.sender_id && !th.querySelector(`[data-mid="${m.id}"]`)) {
          th.querySelector('.empty')?.remove(); th.insertAdjacentHTML('beforeend', msgHtml(dmNorm(m))); th.scrollTop = th.scrollHeight;
          api.rpc('mark_dm_read', { p_peer:m.sender_id }).catch(()=>{});
        } else {
          CUR.unread = (CUR.unread||0) + 1; renderShell(location.hash.replace(/^#\/?/,'').split('/')[0]);
          toast('✉️ Nouveau message de ' + (S.profiles[m.sender_id]?.full_name || 'un collègue'));
        }
      }).subscribe();
  }
}
async function pageChat(ch){
  let teams, tms;
  try { [teams, tms] = await Promise.all([api.list('teams',{eq:{org_id:S.org},order:'name',asc:true}), api.list('team_members',{order:null})]); }
  catch (e) {
    return `<div class="wrap page">${pbanner('echanges','Échanges','Échanges & équipes','Discutez avec vos collègues de votre SPSTI.')}
      <div class="note warn">Le module d'échanges n'est pas encore activé sur le serveur : l'administrateur doit exécuter dans Supabase les scripts du dossier <b>supabase/migrations</b>. Vous pouvez l'essayer dès maintenant dans la démo.</div></div>`;
  }
  const uid = S.user.id;
  const dms = (await safe(api.list('direct_messages',{order:'created_at',asc:true,limit:1000}))).map(dmNorm);
  const peerOf = m => m.sender_id===uid ? m.recipient_id : m.sender_id;
  const convs = {};
  for (const m of dms) (convs[peerOf(m)] ??= []).push(m);
  const convList = Object.entries(convs).sort((x,y) => x[1].at(-1).created_at < y[1].at(-1).created_at ? 1 : -1);
  const colleagues = Object.values(S.profiles).filter(p => p.id!==uid);

  const membersOf = id => tms.filter(m => m.team_id===id);
  const mine = new Set(tms.filter(m => m.user_id===uid).map(m => m.team_id));
  const isDm = ch.startsWith('dm-'), peer = isDm ? ch.slice(3) : null;
  const team = teams.find(t => t.id===ch);
  const isNew = ch==='nouvelle';
  const canSee = ch==='general' || (team && mine.has(team.id));
  const msgs = isDm ? (convs[peer] || []) : canSee ? await api.list('messages',{eq:{org_id:S.org, team_id: ch==='general' ? null : ch}, asc:true}) : [];
  if (isDm && msgs.some(m => m.recipient_id===uid && !m.read_at)) { try { await api.rpc('mark_dm_read', { p_peer:peer }); msgs.forEach(m => { if (m.recipient_id===uid) m.read_at ??= new Date().toISOString(); }); await refreshUnread(); renderShell('echanges'); } catch {} }
  const allMsgs = await api.list('messages',{limit:200});
  const last = id => allMsgs.filter(m => (m.team_id||null)===id).sort((a,b)=>a.created_at<b.created_at?1:-1)[0];
  const canManage = t => t && (t.created_by===uid || isMod() || membersOf(t.id).some(m=>m.user_id===uid && m.role==='referent'));
  const tc = team && canSee ? await Promise.all(['ideas','experiments','documents'].map(t => safe(api.list(t,{eq:{team_id:team.id},order:null})))) : null;
  const chan = (id, name, color, sub, href, extra='') => `<a class="chan" href="${href}" ${ch===id?'aria-current="page"':''}><span class="tav tc-${color}">${id==='general'?ic('hash'):esc(initials(name))}</span><span style="min-width:0;flex:1"><b>${esc(name)}</b><small>${esc(sub)}</small></span>${extra}</a>`;
  const lg = last(null);
  const myT = teams.filter(t => mine.has(t.id)), otherT = teams.filter(t => !mine.has(t.id));
  CUR.chat = ch;
  CUR.after = () => { const th = $('.thread'); if (th) th.scrollTop = th.scrollHeight; subscribeChat(); };
  const composer = `<form class="composer" data-form="msg"><label class="sr" for="mb">Votre message</label><textarea id="mb" name="body" required maxlength="2000" placeholder="Écrire un message… (Entrée pour envoyer, Maj+Entrée pour aller à la ligne)"></textarea><button class="btn btn-primary" type="submit" aria-label="Envoyer">${ic('send')}</button></form>
      <div class="composer-note">🔴 Aucune donnée de santé, aucun nom de salarié ou d'adhérent : cette messagerie n'est pas un outil de suivi individuel.</div>`;
  let main;
  if (isNew) {
    main = `<div class="chat-head"><h2>Créer une équipe</h2></div><form data-form="team" style="padding:20px">
      <div class="field"><label for="tm-n">Nom de l'équipe</label><input id="tm-n" type="text" name="name" required minlength="2" maxlength="60" placeholder="Ex. Équipe pluridisciplinaire Guéret"></div>
      <div class="field"><label for="tm-d">Description <span class="hint">Facultatif</span></label><textarea id="tm-d" name="description" maxlength="300" style="min-height:70px" placeholder="Qui en fait partie, pour quoi faire ?"></textarea></div>
      <div class="field"><label>Couleur</label><div class="colors">${TEAM_COLORS.map((c,k)=>`<label><input type="radio" name="color" value="${c}" ${k===0?'checked':''}><span class="tc-${c}" title="${c}"></span></label>`).join('')}</div></div>
      <div class="field"><label>Accès à l'équipe</label><div class="choice">
        <label><input type="radio" name="is_open" value="1" checked><span><b>Ouverte</b><span class="small muted">Tout membre du SPSTI peut la rejoindre et lire son historique</span></span></label>
        <label><input type="radio" name="is_open" value="0"><span><b>🔒 Sur invitation</b><span class="small muted">Seul·e le ou la référent·e ajoute des membres : les messages restent entre eux</span></span></label></div></div>
      <p class="small muted">Vous deviendrez référent·e de l'équipe : vous pourrez y ajouter des collègues de votre SPSTI et changer ce réglage plus tard.</p>
      <div style="display:flex;gap:10px;justify-content:flex-end"><a class="btn btn-ghost" href="#/echanges">Annuler</a><button class="btn btn-primary" type="submit">Créer l'équipe</button></div></form>`;
  } else if (isDm) {
    const pp = S.profiles[peer];
    main = !pp ? empty("Ce collègue n'est pas (ou plus) membre de votre SPSTI.", '<a class="btn btn-ghost" href="#/echanges">Retour</a>') : `<div class="chat-head">
        <span class="avatar" style="width:42px;height:42px">${esc(initials(pp.full_name))}</span>
        <div style="min-width:0"><h2>${esc(pp.full_name||'Membre')}</h2><div class="small muted">${esc(pp.job||'')} · ${ic('lock')} Conversation privée : visible par vous deux uniquement</div></div></div>
      <div class="thread" aria-live="polite">${threadHtml(msgs)}</div>${composer}`;
  } else if (ch!=='general' && !team) {
    main = empty("Cette équipe n'existe pas ou a été supprimée.", '<a class="btn btn-ghost" href="#/echanges">Retour au fil général</a>');
  } else {
    const mem = team ? membersOf(team.id) : [];
    const stack = (team ? mem.map(m=>m.user_id) : Object.keys(S.profiles)).slice(0,6).map(u => `<span class="avatar" title="${esc(S.profiles[u]?.full_name||'Membre')}">${esc(initials(S.profiles[u]?.full_name))}</span>`).join('');
    const notIn = team ? Object.values(S.profiles).filter(p => !mem.some(m=>m.user_id===p.id)) : [];
    main = `<div class="chat-head">
        <span class="tav tc-${team?team.color:'navy'}" style="width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:#fff;font-weight:700">${team?esc(initials(team.name)):ic('hash')}</span>
        <div style="min-width:0"><h2>${esc(team?team.name:'Général · '+orgName(S.org))}</h2><div class="small muted">${esc(team ? (team.description||'') : 'Fil ouvert à tous les membres de votre SPSTI')} ${team?`· ${mem.length} membre${mem.length>1?'s':''} · ${team.is_open===false?'🔒 sur invitation':'ouverte'}`:''}</div></div>
        <div class="who-stack">${stack}</div>
        ${team ? `<div class="chips">${canSee ? `<button class="btn btn-ghost sm" data-act="leaveTeam" data-id="${team.id}">Quitter</button>` : ''}${canManage(team)?`<button class="btn btn-ghost sm" data-act="toggleTeamOpen" data-id="${team.id}" data-v="${team.is_open===false?'1':'0'}">${team.is_open===false?'Ouvrir à tous':'Passer sur invitation'}</button><button class="btn btn-danger sm" data-act="delTeam" data-id="${team.id}">Supprimer</button>`:''}</div>` : ''}
      </div>
      ${tc ? `<div style="padding:8px 18px;border-bottom:1px solid var(--line);font-size:.86rem;display:flex;gap:14px;flex-wrap:wrap;align-items:center"><span class="muted">Travaux de l'équipe :</span>
        <a href="#/idees" data-act="teamFilter" data-g="ideas" data-id="${team.id}">💡 ${tc[0].length} idée(s)</a><a href="#/experiences" data-act="teamFilter" data-g="exps" data-id="${team.id}">🧪 ${tc[1].length} test(s)</a><a href="#/documents" data-act="teamFilter" data-g="docs" data-id="${team.id}">📁 ${tc[2].length} document(s)</a></div>` : ''}
      ${canSee ? `<div class="thread" aria-live="polite">${threadHtml(msgs)}</div>${composer}
      ${team && canManage(team) && notIn.length ? `<form data-form="addMember" data-id="${team.id}" style="display:flex;gap:10px;padding:0 16px 16px;flex-wrap:wrap"><select name="user_id" aria-label="Collègue à ajouter" style="flex:1;min-width:200px">${notIn.map(p=>`<option value="${p.id}">${esc(p.full_name||'Membre')} — ${esc(p.job||'')}</option>`).join('')}</select><button class="btn btn-soft sm" type="submit">${ic('plus')} Ajouter à l'équipe</button></form>` : ''}`
      : `<div style="padding:30px 20px"><div class="card flat team-card"><div><h3>${esc(team.name)}</h3><p class="muted">${esc(team.description||'')}</p>
          <p class="small"><b>Membres :</b> ${mem.map(m=>esc(S.profiles[m.user_id]?.full_name||'Membre')).join(', ') || '—'}</p>
          <p class="small muted">Les messages de cette équipe sont réservés à ses membres.</p>
          ${team.is_open===false ? `<p class="small">🔒 Équipe sur invitation : demandez à son ou sa référent·e de vous y ajouter.</p>` : `<button class="btn btn-accent" data-act="joinTeam" data-id="${team.id}">${ic('plus')} Rejoindre l'équipe</button>`}</div></div></div>`}`;
  }
  const unreadOf = pid => (convs[pid]||[]).filter(m => m.recipient_id===uid && !m.read_at).length;
  return `<div class="wrap page">
    ${pbanner('echanges','Échanges · '+esc(orgName(S.org)),'Échanges & équipes','Un fil général pour tout le SPSTI, des fils par équipe et des messages privés entre collègues.', `<a class="btn btn-accent" href="#/echanges/nouvelle">${ic('plus')} Créer une équipe</a>`)}
    <div class="chat">
      <nav class="chat-list" aria-label="Fils de discussion">
        ${chan('general','Général', 'navy', lg ? who(lg).split(' ')[0]+' : '+lg.body : 'Tout le SPSTI', '#/echanges/general')}
        <div class="side-grp" style="color:var(--muted)">Mes équipes</div>
        ${myT.map(t => { const l = last(t.id); return chan(t.id, t.name, t.color, l ? who(l).split(' ')[0]+' : '+l.body : `${membersOf(t.id).length} membre(s)`, '#/echanges/'+t.id); }).join('') || '<p class="small muted tip" style="padding:0 10px">Aucune équipe pour le moment.</p>'}
        ${otherT.length ? `<div class="side-grp" style="color:var(--muted)">Autres équipes</div>${otherT.map(t => chan(t.id, t.name, t.color, `${membersOf(t.id).length} membre(s) · ${t.is_open===false?'🔒 sur invitation':'rejoindre'}`, '#/echanges/'+t.id)).join('')}` : ''}
        <a class="chan" href="#/echanges/nouvelle" ${isNew?'aria-current="page"':''}><span class="tav" style="background:var(--line);color:var(--navy)">${ic('plus')}</span><b>Créer une équipe</b></a>
        <div class="side-grp" style="color:var(--muted)">${ic('lock')} Messages privés</div>
        ${convList.map(([pid, ms]) => { const n = S.profiles[pid]?.full_name || 'Membre', u = unreadOf(pid), l = ms.at(-1);
          return `<a class="chan" href="#/echanges/dm-${pid}" ${ch==='dm-'+pid?'aria-current="page"':''}><span class="avatar" style="width:38px;height:38px">${esc(initials(n))}</span><span style="min-width:0;flex:1"><b>${esc(n)}</b><small>${l.sender_id===uid?'Moi : ':''}${esc(l.body)}</small></span>${u?`<span class="pill" style="background:var(--orange);font-size:.72rem;font-weight:700;border-radius:99px;padding:1px 8px">${u}</span>`:''}</a>`; }).join('')}
        ${isDm && !convs[peer] && S.profiles[peer] ? `<a class="chan" aria-current="page" href="#/echanges/${ch}"><span class="avatar" style="width:38px;height:38px">${esc(initials(S.profiles[peer].full_name))}</span><span><b>${esc(S.profiles[peer].full_name)}</b><small>Nouvelle conversation</small></span></a>` : ''}
        ${colleagues.length ? `<form data-form="newDm" style="display:flex;gap:6px;padding:6px 4px"><select name="peer" aria-label="Écrire à un collègue" style="min-height:38px;padding:6px 10px;font-size:.88rem"><option value="">✉️ Écrire à…</option>${colleagues.map(c=>`<option value="${c.id}">${esc(c.full_name||'Membre')}</option>`).join('')}</select><button class="btn btn-soft sm" type="submit" aria-label="Ouvrir la conversation">${ic('send')}</button></form>` : ''}
      </nav>
      <div class="chat-main">${main}</div>
    </div></div>`;
}
/* Temps réel : les nouveaux messages arrivent sans recharger (Supabase Realtime) */
function subscribeChat(){
  if (S.demo || !sb || CUR.rt) return;
  CUR.rt = sb.channel('msgs-' + S.org)
    .on('postgres_changes', { event:'INSERT', schema:'public', table:'messages', filter:'org_id=eq.' + S.org }, ({ new:m }) => {
      const th = $('.thread');
      if (!th || !location.hash.startsWith('#/echanges') || (m.team_id || 'general') !== CUR.chat || th.querySelector(`[data-mid="${m.id}"]`)) return;
      th.querySelector('.empty')?.remove();
      th.insertAdjacentHTML('beforeend', msgHtml(m)); th.scrollTop = th.scrollHeight;
    }).subscribe();
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  teamFilter(el){ F[el.dataset.g].team = el.dataset.id; },
  async toggleTeamOpen(el){ await api.update('teams', { id:el.dataset.id }, { is_open:el.dataset.v==='1' }); await loadTeams(); toast(el.dataset.v==='1' ? 'Équipe ouverte à tout le SPSTI' : 'Équipe désormais sur invitation'); route(); },
  async joinTeam(el){ await api.insert('team_members', { team_id:el.dataset.id, user_id:S.user.id, role:'membre' }); toast('Bienvenue dans l\'équipe 👋'); route(); },
  async leaveTeam(el){ if (!await confirmBox('Quitter cette équipe ? Vous ne verrez plus ses messages.','Quitter')) return; await api.del('team_members', { team_id:el.dataset.id, user_id:S.user.id }); go('#/echanges/general'); },
  async delTeam(el){ if (!await confirmBox("Supprimer l'équipe et tous ses messages ?",'Supprimer')) return; await api.del('teams', { id:el.dataset.id }); if (S.demo) { D.messages = D.messages.filter(m=>m.team_id!==el.dataset.id); D.team_members = D.team_members.filter(m=>m.team_id!==el.dataset.id); } await loadTeams(); toast('Équipe supprimée'); go('#/echanges/general'); },
  async delMsg(el){ if (!await confirmBox('Supprimer ce message ?','Supprimer')) return; await api.del(el.dataset.t || 'messages', { id:el.dataset.id }); el.closest('.msg')?.remove(); },
});
Object.assign(FORMS, {
  async newDm(d){ if (d.peer) go('#/echanges/dm-' + d.peer); },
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
});
