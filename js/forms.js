"use strict";
/* ================= Formulaires communs (data-form utilisés par plusieurs rubriques) =================
   Les actions propres à une rubrique sont à la fin de son fichier dans js/modules/. */
Object.assign(FORMS, {
  async comment(d, f){
    if (!await redCheck(d.body)) return;
    const row = { [f.dataset.k]:f.dataset.id, body:d.body.trim() };
    if (f.dataset.t==='prompt_comments' && d.worked) row.worked = d.worked==='oui';
    await api.insert(f.dataset.t, row); toast('Publié'); route();
  },
  async report(d, f){
    await api.insert('reports', { org_id:S.org, target_type:f.dataset.t, target_id:f.dataset.id, reason:d.reason, context:location.hash.slice(0,200), excerpt:String(CUR.rep?.[f.dataset.id] || '').slice(0,300) });
    closeModal(); toast('Signalement transmis aux animateurs. Merci.');
  },
});
