"use strict";
/* ================= Authentification ================= */
async function pageAuth(){
  const tab = CUR.authTab || 'login';
  return `<div class="auth">
    <div class="auth-art"><span class="eyebrow" style="color:oklch(0.85 0.06 190)">PréventIA Réseau</span>
      <h2>Un réseau de SPSTI qui apprend ensemble</h2>
      <p style="color:oklch(1 0 0 / .8)">Proposez une idée en deux minutes, rejoignez un test, réutilisez ce qui marche ailleurs.</p>
      <div style="max-width:420px;margin-top:20px">${constellation()}</div></div>
    <div class="auth-form"><div class="card">
      ${sb ? `<div class="tabs" role="tablist">
        <a href="#/connexion" role="tab" data-act="authTab" data-t="login" ${tab==='login'?'aria-current="page"':''}>Se connecter</a>
        <a href="#/connexion" role="tab" data-act="authTab" data-t="signup" ${tab==='signup'?'aria-current="page"':''}>Créer un compte</a></div>
      ${tab==='login' ? `
        <form data-form="login">
          <div class="field"><label for="em">E-mail professionnel</label><input id="em" type="email" name="email" required autocomplete="email"></div>
          <div class="field"><label for="pw">Mot de passe</label><input id="pw" type="password" name="password" required autocomplete="current-password"></div>
          <button class="btn btn-primary" style="width:100%" type="submit">Se connecter</button>
        </form>
        <p class="small" style="margin-top:14px"><a href="#/connexion" data-act="forgot">Mot de passe oublié ?</a></p>` : `
        <form data-form="signup">
          <div class="field"><label for="fn">Prénom et nom</label><input id="fn" type="text" name="full_name" required maxlength="80" autocomplete="name"></div>
          <div class="field"><label for="jb">Métier</label><select id="jb" name="job" required>${jobOpts('')}</select></div>
          <div class="field"><label for="em2">E-mail professionnel</label><input id="em2" type="email" name="email" required autocomplete="email"></div>
          <div class="field"><label for="pw2">Mot de passe <span class="hint">10 caractères minimum</span></label><input id="pw2" type="password" name="password" required minlength="10" autocomplete="new-password"></div>
          <p class="small muted">Votre profil (nom, métier) n'est visible que par les membres de votre SPSTI. Aucune coordonnée n'est affichée. <a href="#/confidentialite">Confidentialité</a></p>
          <button class="btn btn-primary" style="width:100%" type="submit">Créer mon compte</button>
        </form>`}` : `<div class="note warn">Serveur indisponible : le module de connexion n'a pas pu être chargé. Vous pouvez explorer la démo.</div>`}
      <hr style="border:0;border-top:1px solid var(--line);margin:22px 0">
      <button class="btn btn-soft" style="width:100%" data-act="startDemo">Explorer la démo sans compte</button>
    </div></div></div>`;
}
async function pageJoin(){
  return `<div class="wrap page" style="max-width:560px">
    <div class="card"><span class="eyebrow">Dernière étape</span><h2>Rejoindre mon SPSTI</h2>
    <p class="muted">Saisissez le code d'adhésion transmis par l'administrateur de votre SPSTI. Vous rejoindrez l'espace en tant que collaborateur.</p>
    <form data-form="join"><div class="field"><label for="jc">Code d'adhésion</label><input id="jc" type="text" name="code" required autocomplete="off" style="text-transform:uppercase;letter-spacing:.15em;font-weight:700"></div>
    <button class="btn btn-primary" type="submit">Rejoindre</button></form>
    <p class="small muted" style="margin-top:16px">Pas de code ? Demandez-le à l'animateur du groupe pilote IA. <a href="#/" data-act="logout">Se déconnecter</a></p></div></div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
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
});
Object.assign(FORMS, {
  async login(d){ const { error } = await sb.auth.signInWithPassword({ email:d.email, password:d.password }); if (error) throw error; await loadContext(); go(S.org ? '#/' : '#/rejoindre'); },
  async signup(d){
    const { data, error } = await sb.auth.signUp({ email:d.email, password:d.password, options:{ data:{ full_name:d.full_name, job:d.job }, emailRedirectTo: location.href.split('#')[0] } });
    if (error) throw error;
    if (!data.session) { modal(`<h3>📩 Vérifiez votre boîte mail</h3><p>Un lien de confirmation a été envoyé à <b>${esc(d.email)}</b>. Cliquez dessus puis revenez vous connecter.</p><div class="dlg-foot"><button class="btn btn-primary" onclick="document.getElementById('dlg').close()">Compris</button></div>`); CUR.authTab='login'; route(); return; }
    await loadContext(); go('#/rejoindre');
  },
  async join(d){ await api.rpc('join_organization', { p_code:d.code }); await loadContext(); toast('Bienvenue dans le réseau !'); go('#/'); },
  async newPassword(d){ const { error } = await sb.auth.updateUser({ password:d.password }); if (error) throw error; closeModal(); toast('Mot de passe modifié'); }
});
