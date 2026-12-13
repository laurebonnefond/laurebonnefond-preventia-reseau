"use strict";
/* ---------------- Utilitaires ---------------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nl = s => esc(s).replace(/\n/g,'<br>');
const fmtDate = d => d ? new Date(d).toLocaleDateString('fr-FR',{ day:'numeric', month:'short', year:'numeric' }) : '';
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now());
const initials = n => (n||'?').replace(/[^\p{L}\s-]/gu,'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('') || '?';
const badge = (t, c='') => `<span class="badge ${c}">${t}</span>`;
const isMod = () => ['animateur','admin_spsti'].includes(S.role);
const isAdmin = () => S.role === 'admin_spsti';
const canExp = () => ['experimentateur','animateur','admin_spsti'].includes(S.role);
const orgName = id => S.orgs[id]?.short_name || S.orgs[id]?.name || 'SPSTI partenaire';
const opts = (obj, sel) => Object.entries(obj).map(([k,v]) => `<option value="${k}" ${k===sel?'selected':''}>${esc(Array.isArray(v)?v[0]:v)}</option>`).join('');
const jobOpts = (sel, blank='Choisir…') => `<option value="">${blank}</option>` + JOBS.map(j => `<option ${j===sel?'selected':''}>${esc(j)}</option>`).join('');
function clean(fd){ const o={}; for (const [k,v] of Object.entries(fd)) o[k] = (typeof v==='string' && v.trim()==='') ? null : (typeof v==='string' ? v.trim() : v); return o; }
function who(item, field='author_id'){
  if (item.is_demo && !item[field]) return 'Exemple fictif';
  if (item.org_id && item.org_id !== S.org) return 'Membre — ' + orgName(item.org_id);
  return S.profiles[item[field]]?.full_name || 'Membre du réseau';
}
function toast(msg, kind=''){ const t=document.createElement('div'); t.className='toast '+kind; t.textContent=msg; $('#toasts').append(t); setTimeout(()=>t.remove(), 4200); }
function errMsg(e){
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/row-level security|permission denied/i.test(m)) return "Action non autorisée pour votre rôle.";
  if (/experiments_validation_documentee/.test(m)) return "Pour valider ou partager une expérimentation, documentez d'abord les résultats et la décision.";
  if (/ideas_validation_documentee/.test(m)) return "Une idée ne devient « validée » ou « partagée » que si une expérimentation liée a été validée : une idée n'est jamais validée par sa seule popularité.";
  if (/column .* does not exist|Could not find the .* column|schema cache/i.test(m)) return "La base n'est pas à jour : l'administrateur doit exécuter la dernière migration du dossier supabase/migrations.";
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou mot de passe incorrect.';
  if (/Email not confirmed/i.test(m)) return "Votre e-mail n'est pas encore confirmé : cliquez sur le lien reçu.";
  if (/already registered/i.test(m)) return 'Un compte existe déjà avec cet e-mail.';
  if (/Password should be/i.test(m)) return 'Mot de passe trop court (10 caractères minimum).';
  if (/check constraint/i.test(m)) return 'Un champ ne respecte pas le format attendu (longueur ou valeur).';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Connexion au serveur impossible. Vérifiez votre réseau.';
  return m;
}
async function copyText(txt){
  try { await navigator.clipboard.writeText(txt); }
  catch { const ta=document.createElement('textarea'); ta.value=txt; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  toast('Copié dans le presse-papiers ✓');
}
function modal(html){ $('#dlg-body').innerHTML = html; $('#dlg').showModal(); }
function closeModal(){ $('#dlg').close(); }
function confirmBox(text, okLabel='Confirmer'){
  return new Promise(res => {
    modal(`<h3>${esc(text)}</h3><div class="dlg-foot"><button class="btn btn-ghost" id="c-no">Annuler</button><button class="btn btn-primary" id="c-ok">${esc(okLabel)}</button></div>`);
    $('#c-no').onclick = () => { closeModal(); res(false); };
    $('#c-ok').onclick = () => { closeModal(); res(true); };
  });
}
