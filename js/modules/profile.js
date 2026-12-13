"use strict";
/* ================= Profil ================= */
async function pageProfile(){
  const pp = S.org ? await myData() : null;
  return `<div class="wrap page" style="max-width:900px"><h1 style="font-size:2.2rem">Mon profil</h1>
  <div class="grid g2">
    <form data-form="profile" class="card"><h3>Informations</h3>
      <div class="field"><label for="pf-n">Prénom et nom</label><input id="pf-n" type="text" name="full_name" required maxlength="80" value="${esc(S.profile?.full_name)}"></div>
      <div class="field"><label for="pf-j">Métier</label><select id="pf-j" name="job">${jobOpts(S.profile?.job)}</select></div>
      <p class="small muted">${esc(S.user.email||'')}</p>
      <label class="small" style="display:flex;gap:8px;align-items:flex-start;margin:4px 0 14px"><input type="checkbox" name="notif_email" value="1" ${S.profile?.notif_email === false ? '' : 'checked'} style="margin-top:3px"><span>M'avertir par e-mail quand je reçois un message privé <span class="muted">(le contenu du message n'est jamais envoyé par e-mail)</span></span></label>
      <button class="btn btn-primary" type="submit">Enregistrer</button></form>
    <div class="card"><h3>Mes SPSTI</h3>
      ${S.memberships.map(m => `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);gap:10px"><div><b>${esc(orgName(m.org_id))}</b><div>${badge(ROLES[m.role],'b-gray')}</div></div>${m.org_id===S.org ? badge('Espace actif','b-teal') : `<button class="btn btn-ghost sm" data-act="switchOrg" data-id="${m.org_id}">Basculer</button>`}</div>`).join('') || '<p class="muted">Aucun SPSTI.</p>'}
      <a class="btn btn-ghost sm" style="margin-top:12px" href="#/rejoindre">Rejoindre un autre SPSTI</a>
      <div class="chips" style="margin-top:20px">${S.org && !S.demo?`<button class="btn btn-danger sm" data-act="leaveOrg">Quitter ${esc(orgName(S.org))}</button>`:''}<button class="btn btn-ghost sm" data-act="logout">Se déconnecter</button></div></div>
  </div>
  ${S.org ? `<div class="card flat" style="margin-top:22px"><h3>🔐 Mes données</h3><p class="small muted">Vous pouvez récupérer tout ce que vous avez produit, ou supprimer votre compte. <a href="#/confidentialite">Confidentialité</a></p>
    <div class="chips"><button class="btn btn-ghost sm" data-act="exportData">Télécharger mes données</button>${S.demo ? '' : `<button class="btn btn-danger sm" data-act="deleteAccount">Supprimer mon compte</button>`}</div></div>` : ''}
  ${pp ? `<div class="card" style="margin-top:22px"><h3>Mon parcours IA</h3><p class="small muted">5 niveaux pour visualiser votre progression. Il n'existe aucun classement entre collègues.</p>${journey(pp)}<div style="margin-top:22px">${weekly(pp)}</div></div>` : ''}
  <div class="card flat" style="margin-top:22px"><h3>📘 Charte d'usage en bref</h3><ol class="small" style="margin:0;padding-left:20px">
    <li>Je pars d'un besoin réel, l'IA est un moyen.</li><li>Je respecte le feu tricolore : jamais de donnée de santé ni nominative.</li>
    <li>Je relis et vérifie toute production d'IA avant usage.</li><li>Je n'utilise que les outils autorisés pour l'usage prévu.</li>
    <li>Je partage mes résultats, y compris quand ça ne marche pas.</li><li>Une décision professionnelle reste toujours humaine.</li></ol></div></div>`;
}
