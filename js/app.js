"use strict";
/* ================= Écouteurs globaux ================= */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) {
    if (e.target.closest('#nav a')) $('#nav')?.classList.remove('open');
    return;
  }
  const fn = ACTS[el.dataset.act]; if (!fn) return;
  try { await fn(el, e); } catch (err) { console.error(err); toast(errMsg(err), 'err'); }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]'); if (!f) return;
  e.preventDefault();
  const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
  try { await FORMS[f.dataset.form](Object.fromEntries(new FormData(f)), f); }
  catch (err) { console.error(err); toast(errMsg(err), 'err'); }
  finally { if (btn && btn.isConnected) btn.disabled = false; }
});
document.addEventListener('input', e => {
  if (e.target.closest('form[data-form=idea]') && ['title','problem'].includes(e.target.name)) { clearTimeout(CUR.simT); CUR.simT = setTimeout(renderSimilar, 350); }
  const k = e.target.dataset.filter; if (!k) return;
  const [g, field] = k.split('.'); F[g][field] = e.target.value;
  ({ ideas:renderIdeaList, exps:renderExpList, prompts:renderPromptList, docs:renderDocList, fds:renderFdsList })[g]?.();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.name === 'data_level') {
    const f = t.closest('form'); const red = t.value === 'rouge';
    f.querySelector('.stop')?.classList.toggle('show', red);
    const b = f.querySelector('[type=submit]'); if (b) b.disabled = red;
  }
  if (t.dataset.dash) { F.dash[t.dataset.dash] = t.value; route(); }
  if (t.dataset.roleUser) {
    try { await api.update('memberships', { org_id:S.org, user_id:t.dataset.roleUser }, { role:t.value }); toast('Rôle mis à jour'); }
    catch (err) { toast(errMsg(err), 'err'); route(); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key==='Enter' && !e.shiftKey && !e.isComposing && e.target.matches('.composer textarea')) { e.preventDefault(); e.target.form.requestSubmit(); }
  if (e.key==='Escape') document.body.classList.remove('side-open');
});
window.addEventListener('hashchange', route);

/* ================= Démarrage ================= */
(async function init(){
  if (sb) {
    sb.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        modal(`<h3>Choisir un nouveau mot de passe</h3><form data-form="newPassword"><div class="field"><label for="np">Nouveau mot de passe</label><input id="np" type="password" name="password" minlength="10" required autocomplete="new-password"></div><div class="dlg-foot"><button class="btn btn-primary" type="submit">Enregistrer</button></div></form>`);
      }
    });
  }
  try { await loadContext(); } catch (e) { console.error(e); toast(errMsg(e), 'err'); }
  route();
})();
