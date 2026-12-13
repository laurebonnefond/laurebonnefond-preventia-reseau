"use strict";
/* ================= Actions communes (boutons data-act utilisés par plusieurs rubriques) =================
   Les actions propres à une rubrique sont à la fin de son fichier dans js/modules/. */
Object.assign(ACTS, {
  burger(el){
    if (document.body.classList.contains('shell')) { const o = document.body.classList.toggle('side-open'); el.setAttribute('aria-expanded', o); return; }
    const n = $('#nav'); n.classList.toggle('open'); el.setAttribute('aria-expanded', n.classList.contains('open'));
  },
  closeModal(){ closeModal(); },
  closeSide(){ document.body.classList.remove('side-open'); },
  reload(el, ev){ ev.preventDefault(); route(); },
  report(el){
    modal(`<h3>Signaler ce contenu</h3><p class="small muted">Le motif et un extrait du contenu sont transmis aux animateurs et administrateurs de votre SPSTI.</p>
      <form data-form="report" data-t="${esc(el.dataset.t)}" data-id="${esc(el.dataset.id)}"><div class="field"><label for="rp-r">Motif</label><select id="rp-r" name="reason"><option>Donnée de santé ou nominative</option><option>Information confidentielle d'un adhérent</option><option>Propos déplacé</option><option>Autre</option></select></div>
      <div class="dlg-foot"><button type="button" class="btn btn-ghost" data-act="closeModal">Annuler</button><button class="btn btn-primary" type="submit">Signaler</button></div></form>`);
  },
  async delComment(el){ if (!await confirmBox('Supprimer ce commentaire ?','Supprimer')) return; await api.del(el.dataset.t, { id:el.dataset.id }); route(); },
  async delItem(el){ if (!await confirmBox('Supprimer définitivement cet élément ?','Supprimer')) return; await api.del(el.dataset.t, { id:el.dataset.id }); toast('Supprimé'); go(el.dataset.back); },
  async netMod(el){ await api.update(el.dataset.t, { id:el.dataset.id }, { network_status:el.dataset.v }); toast(el.dataset.v==='approuve' ? 'Partage réseau validé 🌐' : 'Partage refusé'); route(); },
});
