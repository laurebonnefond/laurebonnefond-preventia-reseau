"use strict";
/* ================= Assistant IA =================
   Passe par la passerelle IA commune (fonction serveur Supabase « ia », UE) :
   - Formuler une idée     → question « sensible »  → Mistral (UE)
   - Question réglementaire → question « technique » → Claude
   La clé des IA reste sur le serveur ; textes masqués côté serveur ; rien n'est conservé
   (seul un journal sans contenu compte les appels). Mention AI Act, art. 50. */
const ASST = {
  idee: { label:'Formuler une idée', four:'Mistral · UE', usage:'reseau/idee', sens:'sensible', max:800,
    ph:"Décrivez en quelques phrases ce qui vous fait perdre du temps ou ce qui pourrait être plus simple. Ex. : « Je recopie à la main les mêmes conseils de prévention dans chaque compte rendu de visite. »",
    sys:`Tu aides un professionnel d'un service de prévention et de santé au travail (SPSTI) à formuler une idée pour la Boîte à idées de PréventIA Réseau.
À partir de sa description, réponds UNIQUEMENT avec un objet JSON valide, sans texte autour :
{"titre":"… (90 caractères maximum, commence par un verbe d'action)","probleme":"… (3 à 5 phrases concrètes : la tâche, ce qui fait perdre du temps, qui est concerné)","solution":"… (une piste possible ; l'IA n'est qu'un moyen, une solution sans IA est acceptable)","questions":["2 ou 3 questions pour préciser l'idée"],"alerte":"… (si la description contient une donnée de santé, un nom de salarié ou d'adhérent, explique-le en une phrase ; sinon chaîne vide)"}
Règles : français simple, aucun chiffre inventé, aucun nom de personne, d'entreprise adhérente ou de salarié dans ta réponse.` },
  regl: { label:'Question réglementaire', four:'Claude', usage:'reseau/reglementaire', sens:'technique', max:1400,
    ph:"Posez une question générale de santé au travail. Ex. : « Quelle est la périodicité du suivi individuel renforcé pour un salarié exposé à l'amiante ? »",
    sys:`Tu es l'assistant réglementaire de PréventIA Réseau, pour les professionnels des SPSTI (médecins du travail, infirmiers en santé au travail, IPRP, assistants).
Réponds en français, de façon concise et structurée (listes courtes).
Cite les textes précis (articles du Code du travail, décrets, arrêtés, brochures INRS avec leur référence ED) uniquement si tu en es sûr ; sinon, dis-le clairement.
Tes connaissances peuvent être dépassées : invite toujours à vérifier sur Légifrance ou auprès de l'INRS.
Tu ne donnes pas d'avis sur le cas individuel d'un salarié et tu ne traites aucune donnée de santé ni nominative : si on t'en fournit, rappelle cette règle sans exploiter ces informations.
Termine toujours par une ligne « À vérifier : » suivie des sources à consulter.` }
};
const asstState = () => (CUR.asst ||= { mode:'idee', hist:{ idee:[], regl:[] }, busy:false });
const asstFmt = t => nl(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function asstJSON(t){ try { const m = String(t).match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; } catch { return null; } }

async function iaAppel(mode, messages){
  const m = ASST[mode];
  const { data:{ session } } = await sb.auth.getSession();
  if (!session) throw new Error('Connectez-vous pour utiliser l\'assistant.');
  const r = await fetch(CONFIG.url + '/functions/v1/ia', { method:'POST',
    headers:{ 'Content-Type':'application/json', apikey:CONFIG.key, Authorization:'Bearer ' + session.access_token },
    body: JSON.stringify({ usage:m.usage, sensibilite:m.sens, body:{ system:m.sys, max_tokens:m.max, temperature:0.3, messages } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || 'Assistant indisponible pour le moment.');
  return (j.content || []).map(c => c.text || '').join('\n').trim();
}

function asstMsgHtml(msg, mode){
  if (msg.role === 'user') return `<div class="msg me"><span class="avatar" style="width:32px;height:32px;font-size:.72rem">${esc(initials(S.profile?.full_name))}</span><div class="bubble"><div class="mh"><b>Moi</b></div>${nl(msg.content)}</div></div>`;
  let body = asstFmt(msg.content);
  if (mode === 'idee') {
    const o = asstJSON(msg.content);
    if (o && o.titre) {
      body = `${o.alerte ? `<div class="note warn" style="margin:0 0 10px">🔴 ${esc(o.alerte)}</div>` : ''}
        <div><b>Titre</b><br>${esc(o.titre)}</div><div style="margin-top:8px"><b>Problème</b><br>${nl(o.probleme||'')}</div>
        ${o.solution ? `<div style="margin-top:8px"><b>Piste de solution</b><br>${nl(o.solution)}</div>` : ''}
        ${(o.questions||[]).length ? `<div style="margin-top:8px"><b>Pour préciser</b><ul style="margin:4px 0 0;padding-left:18px">${o.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>` : ''}
        <div style="margin-top:12px"><button class="btn btn-accent sm" data-act="asstIdea" data-i="${msg.i}">${ic('idea')} Créer cette idée</button> <span class="small muted">Vous pourrez tout modifier avant de publier.</span></div>`;
    }
  }
  return `<div class="msg"><span class="avatar" style="width:32px;height:32px;background:var(--teal-soft)">${ic('bot')}</span><div class="bubble"><div class="mh"><b>Assistant</b> · ${esc(ASST[mode].four)}</div>${body}</div></div>`;
}
function renderAsst(){
  const st = asstState(), h = st.hist[st.mode], th = $('#asstThread'); if (!th) return;
  h.forEach((m, i) => m.i = i);
  th.innerHTML = h.length ? h.map(m => asstMsgHtml(m, st.mode)).join('') + (st.busy ? `<div class="msg"><span class="avatar" style="width:32px;height:32px;background:var(--teal-soft)">${ic('bot')}</span><div class="bubble"><span class="muted">L'assistant réfléchit…</span></div></div>` : '')
    : `<div class="empty"><p class="muted">${esc(ASST[st.mode].ph)}</p></div>`;
  th.scrollTop = th.scrollHeight;
}

async function pageAssistant(){
  const st = asstState(), m = ASST[st.mode];
  const tab = k => `<button class="btn ${st.mode===k?'btn-primary':'btn-ghost'} sm" data-act="asstMode" data-m="${k}" aria-pressed="${st.mode===k}">${k==='idee'?ic('idea'):ic('prompt')} ${ASST[k].label} <span class="badge ${k==='idee'?'b-teal':'b-gray'}" style="margin-left:4px">${ASST[k].four}</span></button>`;
  setTimeout(renderAsst, 0);
  return `<div class="wrap page">
    ${pbanner('assistant','Assistant IA','Assistant IA du réseau','Deux usages pour commencer : formuler une idée pour la Boîte à idées, et poser une question réglementaire générale.', '')}
    <div class="note" style="margin-bottom:18px">🤖 <b>Vous échangez avec une intelligence artificielle</b> (AI Act, art. 50) : les réponses peuvent contenir des erreurs et sont à vérifier. 🔴 Jamais de donnée de santé, de nom de salarié ou d'adhérent. Les conversations ne sont pas enregistrées.</div>
    <div class="chips" style="margin-bottom:14px" role="tablist">${tab('idee')}${tab('regl')}</div>
    <div class="chat" style="grid-template-columns:1fr;min-height:0">
      <div class="chat-main">
        <div class="chat-head"><span class="tav tc-teal" style="width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:#fff">${ic('bot')}</span><div><h2>${esc(m.label)}</h2><div class="small muted">${st.mode==='idee' ? 'Traitement par Mistral, dans l\'Union européenne' : 'Traitement par Claude (Anthropic) · questions générales uniquement'}</div></div>
          ${st.hist[st.mode].length ? `<button class="btn btn-ghost sm" style="margin-left:auto" data-act="asstClear">Effacer</button>` : ''}</div>
        <div class="thread" id="asstThread" style="max-height:60vh" aria-live="polite"></div>
        ${S.demo ? `<div class="composer"><textarea disabled placeholder="Non disponible en mode démonstration."></textarea><button class="btn btn-primary" disabled>${ic('send')}</button></div>`
          : `<form class="composer" data-form="asst"><label class="sr" for="asstIn">Votre message</label><textarea id="asstIn" name="q" required maxlength="3000" placeholder="${esc(m.ph)}"></textarea><button class="btn btn-primary" type="submit" aria-label="Envoyer" ${st.busy?'disabled':''}>${ic('send')}</button></form>`}
      </div>
    </div>
    <p class="small muted" style="margin-top:14px">Une autre idée d'usage pour l'assistant ? <a href="#/idees/nouvelle">Proposez-la dans la Boîte à idées</a>.</p>
  </div>`;
}

/* ---------- Boutons (data-act) et formulaires (data-form) de cette rubrique ---------- */
Object.assign(ACTS, {
  asstMode(el){ asstState().mode = el.dataset.m; route(); },
  asstClear(){ const st = asstState(); st.hist[st.mode] = []; route(); },
  asstIdea(el){ const o = asstJSON(asstState().hist.idee[+el.dataset.i]?.content) || {}; CUR.prefill = { title:(o.titre||'').slice(0,140), problem:o.probleme||'', solution:o.solution||'' }; go('#/idees/nouvelle'); },

});
Object.assign(FORMS, {
  async asst(d, f){
    const st = asstState(), mode = st.mode, q = (d.q||'').trim(); if (!q || st.busy) return;
    if (!await redCheck(q)) return;
    const h = st.hist[mode]; h.push({ role:'user', content:q }); f.reset(); st.busy = true; renderAsst();
    const btn = f.querySelector('[type=submit]');
    try {
      const msgs = (mode === 'idee' ? h.slice(-1) : h.slice(-6)).map(({ role, content }) => ({ role, content }));
      h.push({ role:'assistant', content: await iaAppel(mode, msgs) });
    } catch (e) { h.pop(); toast(errMsg(e), 'err'); f.elements.q.value = q; }
    finally { st.busy = false; renderAsst(); if (btn) btn.disabled = false; }
  },
});
