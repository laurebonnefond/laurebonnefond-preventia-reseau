"use strict";
/* ================= Recherche globale ================= */
async function pageSearch(q){
  const ql = q.toLowerCase().trim();
  const [ideas, exps, prompts, docs] = await Promise.all([api.list('ideas'), api.list('experiments'), api.list('prompts'), safe(api.list('documents'))]);
  const has = (...f) => f.filter(Boolean).join(' ').toLowerCase().includes(ql);
  const G = !ql ? [] : [
    ['💡 Idées', ideas.filter(x => has(x.title, x.problem, x.solution)).map(x => ['#/idees/'+x.id, x.title, x])],
    ['🧪 Expérimentations', exps.filter(x => has(x.name, x.problem, x.solution, x.results)).map(x => ['#/experiences/'+x.id, x.name, x])],
    ['✍️ Prompts', prompts.filter(x => has(x.title, x.description, x.content, x.theme)).map(x => ['#/prompt/'+x.id, x.title, x])],
    ['📁 Documents', docs.filter(x => has(x.title, x.description, x.file_name)).map(x => ['#/documents', x.title, x])]
  ].filter(([,l]) => l.length);
  const n = G.reduce((a,[,l]) => a + l.length, 0);
  return `<div class="wrap page" style="max-width:900px"><h1 style="font-size:2.2rem">Recherche</h1>
    <form data-form="gsearch" class="toolbar" role="search"><input type="search" name="q" value="${esc(q)}" aria-label="Rechercher" placeholder="Idées, tests, prompts, documents…"><button class="btn btn-primary" type="submit">Rechercher</button></form>
    <p class="meta">${n} résultat${n>1?'s':''} pour « ${esc(q)} » · mon SPSTI et partages validés du réseau</p>
    ${G.map(([t,l]) => `<div class="card" style="margin-bottom:16px"><h3>${t} (${l.length})</h3><ul class="feed">${l.slice(0,20).map(([h,title,x]) => `<li><div><a href="${h}" style="font-weight:600;text-decoration:none;color:var(--navy)">${esc(title)}</a> ${fromOther(x)}</div></li>`).join('')}</ul></div>`).join('') || empty('Aucun résultat. Essayez un mot plus court, ou proposez l\'idée !', '<a class="btn btn-accent" href="#/idees/nouvelle">Proposer une idée</a>')}</div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(FORMS, {
  async gsearch(d){ const q = (d.q || '').trim(); if (q) go('#/recherche/' + encodeURIComponent(q)); },
});
