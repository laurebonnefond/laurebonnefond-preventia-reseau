"use strict";
/* Feu rouge : repérage simple de données nominatives avant envoi (aide, pas garantie) */
const RED_BLOCK = [/\b[12][ .]?\d{2}[ .]?(?:0[1-9]|1[0-2]|[2-9]\d)[ .]?\d{2}[ .]?\d{3}[ .]?\d{3}(?:[ .]?\d{2})?\b/, 'un numéro de sécurité sociale'];
const RED_WARN = [
  [/(?:\+33[ .]?|\b0)[1-9](?:[ .-]?\d{2}){4}\b/, 'un numéro de téléphone'],
  [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, 'une adresse e-mail'],
  [/(?:^|[^\p{L}])(?:M\.|Mme|Mlle|Monsieur|Madame)\s+\p{Lu}[\p{L}-]+/u, 'un nom de personne'],
  [/\bn[ée]e?\s+le\s+\d{1,2}[\/. -]/i, 'une date de naissance']
];
function redFlags(...texts){ const t = texts.filter(Boolean).join('\n'); return RED_WARN.filter(([rx]) => rx.test(t)).map(([,l]) => l); }
/* true = on peut envoyer. Bloque un n° de sécurité sociale, demande confirmation pour le reste. */
async function redCheck(...texts){
  const t = texts.filter(Boolean).join('\n');
  if (RED_BLOCK[0].test(t)) { toast('🔴 Envoi bloqué : votre texte semble contenir ' + RED_BLOCK[1] + '. Retirez-le.', 'err'); return false; }
  const f = redFlags(t); if (!f.length) return true;
  const q = '🔴 Votre texte semble contenir ' + f.join(' et ') + '. Aucune donnée de salarié ou d\'adhérent ne doit figurer ici. Envoyer quand même ?';
  if ($('#dlg').open) return window.confirm(q);      // un formulaire est déjà ouvert dans la fenêtre
  return confirmBox(q, 'Envoyer quand même');
}
