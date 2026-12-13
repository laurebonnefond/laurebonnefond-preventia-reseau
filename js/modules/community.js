"use strict";
/* ================= Communauté ================= */
async function pageCommunity(){
  const [mems, exps, chs, nmsgs, nstats] = await Promise.all([api.list('memberships',{eq:{org_id:S.org},asc:true}), api.list('experiments',{eq:{org_id:S.org}}), api.list('challenges',{eq:{org_id:S.org}}),
    safe(api.list('network_messages',{order:null})), api.rpc('network_stats').catch(()=>[])]);
  const nCount = {}; for (const m of nmsgs) nCount[m.theme] = (nCount[m.theme]||0) + 1;
  const nst = Object.fromEntries((nstats||[]).map(x => [x.org_id, x]));
  const open = exps.filter(e => ['a_etudier','selectionnee','en_test'].includes(e.status));
  const orgs = Object.values(S.orgs);
  return `<div class="wrap page">
    ${pbanner('communaute','Communauté','Apprendre ensemble','Les volontaires, les défis et les SPSTI du réseau.',`<a class="btn btn-accent" href="#/echanges">${ic('chat')} Échanger avec mes collègues</a>`)}
    <div class="grid g2">
      <div class="card"><h3>🙋 Appels à volontaires</h3>${open.length ? open.map(e => `<div style="padding:10px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:10px;align-items:center"><div><a href="#/experiences/${e.id}" style="font-weight:600;text-decoration:none">${esc(e.name)}</a><div class="meta">${esc(e.audience||'')}</div></div>${badge(EXP_ST[e.status][0],EXP_ST[e.status][1])}</div>`).join('') : '<p class="muted">Aucun appel en cours.</p>'}</div>
      <div class="card"><h3>🎯 Défis collectifs</h3>${chs.length ? chs.map(c => `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><b>${esc(c.title)}</b> ${c.active?badge('En cours','b-teal'):badge('Terminé','b-gray')} ${demoBadge(c)}<div class="small">${esc(c.question)}</div>${isMod()?`<button class="btn btn-ghost sm" style="margin-top:6px" data-act="toggleChallenge" data-id="${c.id}" data-v="${c.active?'0':'1'}">${c.active?'Clôturer':'Réactiver'}</button>`:''}</div>`).join('') : '<p class="muted">Aucun défi.</p>'}
        ${isMod() ? `<form data-form="challenge" style="margin-top:14px"><div class="field"><label for="ch-t">Nouveau défi</label><input id="ch-t" type="text" name="title" required placeholder="Défi de décembre"></div><div class="field"><textarea name="question" required aria-label="Question du défi" placeholder="Comment… ?" style="min-height:70px"></textarea></div><div class="row2"><input type="date" name="ends_on" aria-label="Date de fin"><button class="btn btn-primary" type="submit">Lancer le défi</button></div></form>` : ''}</div>
    </div>
    <h2 style="margin-top:36px">Mon SPSTI · ${esc(orgName(S.org))}</h2>
    <p class="muted small">Seuls le nom, le métier et le rôle sont visibles, et uniquement par les membres de votre SPSTI.</p>
    <div class="grid g4">${mems.map(m => { const p = S.profiles[m.user_id]||{}; return `<div class="card flat" style="display:flex;gap:12px;align-items:center;padding:16px"><div class="avatar">${esc(initials(p.full_name))}</div><div><b>${esc(p.full_name||'Membre')}</b><div class="meta">${esc(p.job||'')}</div>${badge(ROLES[m.role], m.role==='admin_spsti'||m.role==='animateur'?'b-teal':'b-gray')}</div></div>`; }).join('')}</div>
    <h2 style="margin-top:36px">Groupes thématiques du réseau</h2>
    <p class="muted small">Des fils communs à tous les SPSTI. Hors de votre SPSTI, votre nom n'apparaît pas : les autres lisent « Membre — ${esc(orgName(S.org))} ».</p>
    <div class="grid g3">${Object.entries(GROUPS).map(([k,[i,l]]) => `<a class="card item" href="#/reseau/${k}"><h3>${i} ${l}</h3><p class="small muted" style="margin:0">${nCount[k] ? nCount[k] + ' message(s)' : 'Lancez la discussion'}</p><span class="more">Ouvrir le fil →</span></a>`).join('')}</div>
    <h2 style="margin-top:36px">Le réseau</h2>
    <p class="muted small">Ce que chaque SPSTI a validé et mis en commun. Aucun volume d'activité individuel n'est affiché.</p>
    <div class="grid g3">${orgs.map(o => { const s = nst[o.id]; return `<div class="card flat"><h3>${o.id===S.org?'🏠':'🌐'} ${esc(o.name)}</h3><p class="small muted" style="margin:0">${esc(o.region||'')}</p>${s ? `<div class="badges">${badge('✅ ' + s.validated + ' solution(s) validée(s)','b-green')}${badge('🌐 ' + s.shared + ' partage(s)','b-teal')}${badge('🔁 reprise ' + s.replicated + ' fois ailleurs','b-gray')}</div>` : ''}</div>`; }).join('')}</div>
  </div>`;
}

/* ================= Groupe thématique inter-SPSTI ================= */
async function pageNetGroup(key){
  const g = GROUPS[key];
  if (!g) return `<div class="wrap page">${empty('Groupe introuvable.','<a class="btn btn-ghost" href="#/communaute">Retour à la communauté</a>')}</div>`;
  let msgs;
  try { msgs = (await api.list('network_messages',{eq:{theme:key},asc:true,limit:300})).map(m => ({ ...m, _t:'network_messages' })); }
  catch (e) { return `<div class="wrap page"><div class="note warn">Les groupes du réseau ne sont pas encore activés : l'administrateur doit exécuter la dernière migration du dossier <b>supabase/migrations</b>. Vous pouvez les essayer dans la démo.</div></div>`; }
  CUR.chat = 'net-' + key;
  CUR.after = () => { const th = $('.thread'); if (th) th.scrollTop = th.scrollHeight; };
  return `<div class="wrap page">
    ${pbanner('communaute','Groupe thématique du réseau', g[0] + ' ' + esc(g[1]), 'Un fil commun à tous les SPSTI : questions, retours de tests, ressources à reprendre.', `<a class="btn btn-ghost" href="#/communaute">← Tous les groupes</a>`)}
    <div class="chat" style="grid-template-columns:1fr"><div class="chat-main">
      <div class="chat-head"><span class="tav tc-teal" style="width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:#fff">${ic('globe')}</span>
        <div style="min-width:0"><h2>${esc(g[1])}</h2><div class="small muted">Lu par tous les SPSTI du réseau · hors de votre SPSTI vous apparaissez comme « Membre — ${esc(orgName(S.org))} »</div></div>
        <a class="btn btn-ghost sm" href="#/reseau/${key}" data-act="reload" style="margin-left:auto">Actualiser</a></div>
      <div class="thread" aria-live="polite">${threadHtml(msgs)}</div>
      <form class="composer" data-form="netmsg" data-theme="${key}"><label class="sr" for="nb">Votre message</label><textarea id="nb" name="body" required maxlength="2000" placeholder="Écrire au réseau… (Entrée pour envoyer, Maj+Entrée pour aller à la ligne)"></textarea><button class="btn btn-primary" type="submit" aria-label="Envoyer">${ic('send')}</button></form>
      <div class="composer-note">🔴 Aucune donnée de santé, aucun nom de salarié ou d'adhérent, aucune information confidentielle de votre SPSTI : ce fil est lu par d'autres services.</div>
    </div></div></div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  async toggleChallenge(el){ await api.update('challenges', { id:el.dataset.id }, { active:el.dataset.v==='1' }); route(); },
});
Object.assign(FORMS, {
  async netmsg(d, f){
    const body = (d.body||'').trim(); if (!body) return;
    if (!await redCheck(body)) return;
    const m = await api.insert('network_messages', { theme:f.dataset.theme, org_id:S.org, body });
    const th = $('.thread');
    if (th && m) { th.querySelector('.empty')?.remove(); th.insertAdjacentHTML('beforeend', msgHtml({ ...m, _t:'network_messages' })); th.scrollTop = th.scrollHeight; }
    f.reset(); f.querySelector('textarea')?.focus();
  },
  async challenge(d){ await api.insert('challenges', clean({ ...d, org_id:S.org })); toast('Défi lancé 🎯'); route(); },
});
