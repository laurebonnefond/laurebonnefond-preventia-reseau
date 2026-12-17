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
  const img = m.image_path ? `<a class="msg-img" data-act="openImg" title="Agrandir"><img alt="Capture d'écran partagée" data-img="${esc(m.image_path)}"></a>` : '';
  const txt = m.body==='📷' ? (m.image_path ? '' : '<span class="small muted">📷 Capture expirée (30 jours)</span>') : nl(m.body);
  return `<div class="msg ${mine?'me':''}" data-mid="${m.id}"${m.image_path?` data-img="${esc(m.image_path)}"`:''}><span class="avatar" style="width:32px;height:32px;font-size:.72rem">${esc(initials(n))}</span>
    <div class="bubble"><div class="mh"><b>${esc(mine?'Moi':n)}</b> · ${t}${mine||(isAdmin()&&!m._t)?`<button class="del" data-act="delMsg" data-t="${m._t||'messages'}" data-id="${m.id}" title="Supprimer" aria-label="Supprimer le message">✕</button>`:''}${!mine && m._t!=='direct_messages' ? reportBtn(m._t||'messages', m, 'del', '⚑') : ''}${m._t==='direct_messages' && mine ? `<span title="${m.read_at?'Lu':'Envoyé'}">${m.read_at?' ✓✓':' ✓'}</span>` : ''}</div>${txt}${img}</div></div>`;
}
/* ---------- Captures d'écran : affichage, compression, envoi ---------- */
const EMOJIS = ['👍','👏','🙏','🙂','😊','😂','😉','😅','🤔','😮','🎉','💡','✅','❌','⚠️','🔥','💪','🚀','👀','📌','📎','🗓️','☕','❤️'];
/* Les images sont privées : on demande à Supabase des liens temporaires (1 h), seulement si la personne a le droit de voir le message */
async function hydrateImgs(root = document){
  const imgs = [...root.querySelectorAll('img[data-img]:not([src])')];
  if (!imgs.length || S.demo || !sb) return;
  const { data } = await sb.storage.from('chat-images').createSignedUrls([...new Set(imgs.map(i => i.dataset.img))], 3600);
  const url = Object.fromEntries((data || []).filter(x => x.signedUrl).map(x => [x.path, x.signedUrl]));
  imgs.forEach(i => { if (url[i.dataset.img]) i.src = url[i.dataset.img]; else i.closest('.msg-img')?.replaceWith(Object.assign(document.createElement('span'), { className:'small muted', textContent:'📷 Image indisponible' })); });
}
/* Redimensionne (1600 px max) et convertit en WebP : image légère, et les métadonnées (GPS, appareil) disparaissent */
async function compresser(file){
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error('Format accepté : PNG, JPEG ou WebP.');
  if (file.size > 15e6) throw new Error('Image trop lourde (15 Mo maximum).');
  const bmp = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  let q = 0.82, b;
  do { b = await new Promise(r => c.toBlob(r, 'image/webp', q)); q -= 0.15; } while (b && b.size > 1.9e6 && q > 0.3);
  if (!b || b.size > 2e6) throw new Error('Image trop lourde, même après compression.');
  return b;
}
function setPendingImg(b){
  if (CUR.imgUrl) URL.revokeObjectURL(CUR.imgUrl);
  CUR.pendingImg = b; CUR.imgUrl = b ? URL.createObjectURL(b) : null;
  const p = $('.img-preview'); if (!p) return;
  p.hidden = !b;
  p.innerHTML = b ? `<img src="${CUR.imgUrl}" alt="Aperçu de la capture"><div style="flex:1;min-width:0">
      <label class="small"><input type="checkbox" id="mcert"> Je certifie que cette image ne contient <b>aucune donnée de santé ni aucun nom</b> de salarié ou d'adhérent.</label>
      <div class="small muted">${Math.round(b.size/1024)} Ko · supprimée automatiquement après 30 jours</div></div>
    <button type="button" class="btn btn-ghost sm" data-act="clearImg" aria-label="Retirer l'image">✕</button>` : '';
}
async function prendreImage(file){
  if (S.demo) return toast('Les captures ne sont pas disponibles en démonstration.');
  try { setPendingImg(await compresser(file)); } catch (e) { toast(errMsg(e), 'err'); }
}
document.addEventListener('change', e => { if (e.target.id === 'mimg' && e.target.files[0]) { prendreImage(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('paste', e => {     // Ctrl+V d'une capture dans la zone de message
  if (!e.target.matches?.('.composer textarea')) return;
  const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/'));
  if (f) { e.preventDefault(); prendreImage(f); }
});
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
          th.querySelector('.empty')?.remove(); th.insertAdjacentHTML('beforeend', msgHtml(dmNorm(m))); th.scrollTop = th.scrollHeight; hydrateImgs(th).catch(()=>{});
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
  CUR.after = () => { const th = $('.thread'); if (th) { th.scrollTop = th.scrollHeight; hydrateImgs(th).catch(()=>{}); } subscribeChat(); };
  CUR.pendingImg = null;
  const composer = `<form class="composer" data-form="msg">
        <div class="composer-tools"><button type="button" class="btn btn-ghost sm" data-act="emojiPanel" aria-label="Insérer une émoticône" aria-expanded="false" title="Émoticônes">😊</button><button type="button" class="btn btn-ghost sm" data-act="pickImg" aria-label="Joindre une capture d'écran" title="Joindre une capture (ou Ctrl+V)">📷</button><input type="file" id="mimg" accept="image/png,image/jpeg,image/webp" hidden></div>
        <label class="sr" for="mb">Votre message</label><textarea id="mb" name="body" maxlength="2000" placeholder="Écrire un message… (Entrée pour envoyer, Maj+Entrée pour aller à la ligne, Ctrl+V pour coller une capture)"></textarea><button class="btn btn-primary" type="submit" aria-label="Envoyer">${ic('send')}</button></form>
      <div class="emoji-panel" hidden>${EMOJIS.map(x => `<button type="button" data-act="emoji" data-e="${x}" aria-label="Insérer ${x}">${x}</button>`).join('')}</div>
      <div class="img-preview" hidden></div>
      <div class="composer-note">🔴 Aucune donnée de santé, aucun nom de salarié ou d'adhérent : cette messagerie n'est pas un outil de suivi individuel. Les captures sont effacées après 30 jours.</div>`;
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
      th.insertAdjacentHTML('beforeend', msgHtml(m)); th.scrollTop = th.scrollHeight; hydrateImgs(th).catch(()=>{});
    }).subscribe();
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  teamFilter(el){ F[el.dataset.g].team = el.dataset.id; },
  async toggleTeamOpen(el){ await api.update('teams', { id:el.dataset.id }, { is_open:el.dataset.v==='1' }); await loadTeams(); toast(el.dataset.v==='1' ? 'Équipe ouverte à tout le SPSTI' : 'Équipe désormais sur invitation'); route(); },
  async joinTeam(el){ await api.insert('team_members', { team_id:el.dataset.id, user_id:S.user.id, role:'membre' }); toast('Bienvenue dans l\'équipe 👋'); route(); },
  async leaveTeam(el){ if (!await confirmBox('Quitter cette équipe ? Vous ne verrez plus ses messages.','Quitter')) return; await api.del('team_members', { team_id:el.dataset.id, user_id:S.user.id }); go('#/echanges/general'); },
  async delTeam(el){ if (!await confirmBox("Supprimer l'équipe et tous ses messages ?",'Supprimer')) return; await api.del('teams', { id:el.dataset.id }); if (S.demo) { D.messages = D.messages.filter(m=>m.team_id!==el.dataset.id); D.team_members = D.team_members.filter(m=>m.team_id!==el.dataset.id); } await loadTeams(); toast('Équipe supprimée'); go('#/echanges/general'); },
  async delMsg(el){
    if (!await confirmBox('Supprimer ce message ?','Supprimer')) return;
    const img = el.closest('.msg')?.dataset.img;
    await api.del(el.dataset.t || 'messages', { id:el.dataset.id });
    if (img && !S.demo) await sb.storage.from('chat-images').remove([img]);   // l'image part avec le message
    el.closest('.msg')?.remove();
  },
  emojiPanel(el){ const p = $('.emoji-panel'); if (!p) return; p.hidden = !p.hidden; el.setAttribute('aria-expanded', String(!p.hidden)); },
  emoji(el){ const t = $('#mb'); if (!t) return; const s = t.selectionStart ?? t.value.length; t.setRangeText(el.dataset.e, s, t.selectionEnd ?? s, 'end'); t.focus(); },
  pickImg(){ if (S.demo) return toast('Les captures ne sont pas disponibles en démonstration.'); $('#mimg')?.click(); },
  clearImg(){ setPendingImg(null); },
  openImg(el){ const src = el.querySelector('img')?.src; if (src) window.open(src, '_blank', 'noopener'); },
});
Object.assign(FORMS, {
  async newDm(d){ if (d.peer) go('#/echanges/dm-' + d.peer); },
  async msg(d, f){
    const img = CUR.pendingImg;
    let body = (d.body||'').trim(); if (!body && !img) return;
    if (img && !$('#mcert')?.checked) { toast('Cochez la case de certification avant d\'envoyer l\'image.', 'err'); return; }
    if (body && !await redCheck(body)) return;
    if (!body) body = '📷';                                    // image seule : la base exige un texte
    const ch = CUR.chat, isDm = ch.startsWith('dm-');
    let image_path = null;
    if (img) {                                                 // 1. on dépose l'image dans le dossier du SPSTI
      const ext = { 'image/webp':'webp', 'image/png':'png' }[img.type] || 'jpg';
      image_path = `${S.org}/${isDm ? 'dm' : ch}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from('chat-images').upload(image_path, img, { contentType:img.type, upsert:false });
      if (error) throw error;
    }
    let m;                                                     // 2. puis le message qui pointe vers elle
    try {
      const extra = image_path ? { image_path } : {};
      m = isDm ? dmNorm(await api.insert('direct_messages', { org_id:S.org, recipient_id:ch.slice(3), body, ...extra }))
        : await api.insert('messages', { org_id:S.org, team_id: ch==='general' ? null : ch, body, ...extra });
    } catch (e) { if (image_path) await sb.storage.from('chat-images').remove([image_path]); throw e; }
    const th = $('.thread');
    if (th && m && !th.querySelector(`[data-mid="${m.id}"]`)) { th.querySelector('.empty')?.remove(); th.insertAdjacentHTML('beforeend', msgHtml(m)); th.scrollTop = th.scrollHeight; hydrateImgs(th).catch(()=>{}); }
    f.reset(); setPendingImg(null); f.querySelector('textarea')?.focus();
  },
  async team(d){ const r = await api.insert('teams', clean({ org_id:S.org, name:d.name, description:d.description, color:d.color||'teal', is_open:d.is_open!=='0' })); await loadTeams(); toast('Équipe créée 👥'); go('#/echanges/' + r.id); },
  async addMember(d, f){ await api.insert('team_members', { team_id:f.dataset.id, user_id:d.user_id, role:'membre' }); toast('Collègue ajouté·e à l\'équipe'); route(); },
});
