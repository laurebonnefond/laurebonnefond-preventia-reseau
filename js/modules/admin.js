"use strict";
/* ================= Administration ================= */
async function pageAdmin(){
  if (!isAdmin() && !S.netAdmin) return `<div class="wrap page">${empty('Espace réservé aux administrateurs.')}</div>`;
  let html = `<div class="wrap page">${pbanner('admin','Administration · '+esc(orgName(S.org)),'Gouvernance du pilote','Membres, rôles, partages réseau et journal des actions sensibles.')}`;
  if (isAdmin()) {
    const [mems, sec, qi, qe, qp, qt, logs, qd] = await Promise.all([
      api.list('memberships',{eq:{org_id:S.org},asc:true}), api.list('org_secrets',{eq:{org_id:S.org},order:null}),
      api.list('ideas',{eq:{org_id:S.org,network_status:'en_attente'}}), api.list('experiments',{eq:{org_id:S.org,network_status:'en_attente'}}),
      api.list('prompts',{eq:{org_id:S.org,network_status:'en_attente'}}), api.list('tools',{eq:{org_id:S.org,network_status:'en_attente'}}),
      api.list('audit_log',{eq:{org_id:S.org},limit:40}), safe(api.list('documents',{eq:{org_id:S.org,network_status:'en_attente'}}))
    ]);
    const reports = (await safe(api.list('reports',{eq:{org_id:S.org},limit:50}))).filter(r => !r.resolved_at);
    const queue = [...qi.map(x=>['ideas',x.title,x,'#/idees/'+x.id]), ...qe.map(x=>['experiments',x.name,x,'#/experiences/'+x.id]), ...qp.map(x=>['prompts',x.title,x,'#/prompt/'+x.id]), ...qt.map(x=>['tools',x.name,x,'#/outils/catalogue']), ...qd.map(x=>['documents',x.title,x,'#/documents'])];
    const TL = { ideas:'Idée', experiments:'Expérimentation', prompts:'Prompt', tools:'Outil', documents:'Document' };
    const AL = { statut:'Changement de statut', partage_reseau:'Partage réseau', adhesion:'Adhésion', role:'Changement de rôle', retrait:'Retrait d\'un membre', nouveau_code:'Nouveau code d\'adhésion' };
    html += `<div class="grid g2">
      <div class="card"><h3>🔑 Code d'adhésion</h3><p class="small muted">À transmettre aux volontaires du pilote. Régénérez-le si vous pensez qu'il a circulé.</p>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><code style="font-size:1.4rem;letter-spacing:.18em;font-weight:700;background:var(--navy-soft);padding:8px 14px;border-radius:10px" id="jcode">${esc(sec[0]?.join_code||'—')}</code>
        <button class="btn btn-ghost sm" data-act="copyCode">Copier</button><button class="btn btn-danger sm" data-act="regenCode">Régénérer</button></div></div>
      <div class="card"><h3>🌐 Partages réseau à valider (${queue.length})</h3>${queue.length ? queue.map(([t,l,x,h]) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);align-items:center"><div>${badge(TL[t],'b-gray')} <a href="${h}">${esc(l)}</a></div><div class="chips"><button class="btn btn-primary sm" data-act="netMod" data-t="${t}" data-id="${x.id}" data-v="approuve">Valider</button><button class="btn btn-danger sm" data-act="netMod" data-t="${t}" data-id="${x.id}" data-v="refuse">Refuser</button></div></div>`).join('') : '<p class="muted">Rien à valider.</p>'}</div>
    </div>
    <div class="grid g2" style="margin-top:22px">
      <div class="card"><h3>✉️ Adresses e-mail autorisées</h3><p class="small muted">Limitez l'adhésion aux adresses de votre service en indiquant son ou ses domaines. Laissez vide pour ne pas filtrer : le code d'adhésion reste alors la seule barrière.</p>
        <form data-form="orgDomains" style="display:flex;gap:10px;flex-wrap:wrap"><input type="text" name="domains" aria-label="Domaines autorisés, séparés par une virgule" placeholder="mon-service.fr, autre-domaine.fr" value="${esc((S.orgs[S.org]?.email_domains||[]).join(', '))}" style="flex:1;min-width:200px"><button class="btn btn-primary sm" type="submit">Enregistrer</button></form></div>
      <div class="card"><h3>⚑ Signalements à traiter (${reports.length})</h3>${reports.length ? reports.map(r => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="small"><b>${esc(r.reason||'Signalement')}</b> · ${fmtDate(r.created_at)}${r.context ? ` · <a href="${esc(r.context)}">voir le contexte</a>` : ''}</div>${r.excerpt ? `<div class="small muted" style="border-left:3px solid var(--red);padding-left:10px;margin:6px 0">${esc(r.excerpt)}</div>` : ''}<div class="chips">${r.target_type==='messages' ? `<button class="btn btn-danger sm" data-act="delReported" data-id="${r.id}" data-target="${r.target_id}">Supprimer le message</button>` : ''}<button class="btn btn-ghost sm" data-act="resolveReport" data-id="${r.id}">Marquer traité</button></div></div>`).join('') : '<p class="muted">Aucun signalement en attente.</p>'}</div>
    </div>
    <div class="card" style="margin-top:22px"><h3>👥 Membres et rôles (${mems.length})</h3><div class="table-wrap"><table><thead><tr><th>Nom</th><th>Métier</th><th>Rôle</th><th></th></tr></thead><tbody>
      ${mems.map(m => { const p = S.profiles[m.user_id]||{}, me = m.user_id===S.user.id; return `<tr><td>${esc(p.full_name||'Membre')}${me?' (vous)':''}</td><td>${esc(p.job||'')}</td><td>${me ? badge(ROLES[m.role],'b-teal') : `<select aria-label="Rôle de ${esc(p.full_name)}" data-role-user="${m.user_id}">${opts(ROLES,m.role)}</select>`}</td><td>${me?'':`<button class="btn btn-danger sm" data-act="removeMember" data-id="${m.user_id}">Retirer</button>`}</td></tr>`; }).join('')}
    </tbody></table></div>
    <p class="small muted" style="margin-top:10px"><b>Collaborateur</b> : idées, commentaires, tests ouverts · <b>Expérimentateur</b> : crée et documente des tests · <b>Animateur</b> : statuts, défis, outils · <b>Administrateur</b> : membres, partage réseau, journal.</p></div>
    <div class="card" style="margin-top:22px"><h3>📜 Journal des actions sensibles</h3><div class="table-wrap"><table><thead><tr><th>Date</th><th>Action</th><th>Par</th><th>Détail</th></tr></thead><tbody>
      ${logs.map(l => `<tr><td class="small">${new Date(l.created_at).toLocaleString('fr-FR')}</td><td>${esc(AL[l.action]||l.action)}</td><td>${esc(S.profiles[l.actor_id]?.full_name || (l.actor_id?'Membre':'Système'))}</td><td class="small">${esc(l.target_type||'')} ${l.detail ? esc(Object.entries(l.detail).map(([k,v])=>k+' : '+v).join(' → ')) : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Aucune action enregistrée.</td></tr>'}
    </tbody></table></div></div>`;
  }
  if (S.netAdmin) {
    html += `<div class="card" style="margin-top:22px;border-color:var(--teal)"><h3>🌐 Administration réseau · ajouter un SPSTI</h3>
      <p class="small muted">Vous deviendrez administrateur provisoire du nouvel espace pour remettre le code d'adhésion à son futur administrateur. Aucune donnée existante ne devient visible pour lui.</p>
      <form data-form="newOrg" class="row2"><input type="text" name="name" required placeholder="Nom complet du SPSTI" aria-label="Nom complet"><div style="display:flex;gap:10px"><input type="text" name="short" required placeholder="Nom court" aria-label="Nom court"><button class="btn btn-primary" type="submit">Créer</button></div></form></div>`;
  }
  return html + '</div>';
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  async resolveReport(el){ await api.update('reports', { id:el.dataset.id }, { resolved_at:new Date().toISOString() }); toast('Signalement traité'); route(); },
  async delReported(el){
    if (!await confirmBox('Supprimer le message signalé ?','Supprimer')) return;
    await api.del('messages', { id:el.dataset.target });
    await api.update('reports', { id:el.dataset.id }, { resolved_at:new Date().toISOString() }); toast('Message supprimé'); route();
  },
  copyCode(){ copyText($('#jcode').textContent); },
  async regenCode(){ if (!await confirmBox('Régénérer le code ? L\'ancien ne fonctionnera plus.','Régénérer')) return; await api.rpc('regenerate_join_code', { p_org:S.org }); toast('Nouveau code généré'); route(); },
  async removeMember(el){ if (!await confirmBox('Retirer ce membre de votre SPSTI ?','Retirer')) return; await api.del('memberships', { org_id:S.org, user_id:el.dataset.id }); toast('Membre retiré'); route(); },
});
Object.assign(FORMS, {
  async orgDomains(d){
    const list = [...new Set((d.domains||'').toLowerCase().split(/[,;\s]+/).map(x => x.replace(/^.*@/,'').trim()).filter(Boolean))];
    if (list.some(x => !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(x))) throw new Error('Domaine invalide. Exemple attendu : mon-service.fr');
    await api.update('organizations', { id:S.org }, { email_domains:list });
    if (S.orgs[S.org]) S.orgs[S.org].email_domains = list;
    toast(list.length ? 'Adhésion limitée à : ' + list.join(', ') : 'Filtre retiré : le code d\'adhésion suffit'); route();
  },
  async newOrg(d){ await api.rpc('create_organization', { p_name:d.name, p_short:d.short }); await loadContext(); toast('SPSTI créé. Basculez dessus depuis votre profil pour obtenir son code.'); route(); },
});
