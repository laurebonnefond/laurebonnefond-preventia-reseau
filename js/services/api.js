"use strict";
/* ================= Couche d'accès aux données ================= */
const api = {
  async list(t, o={}){
    const { eq={}, order='created_at', asc=false, limit, inF } = o;
    if (S.demo) {
      let r = (D[t]||[]).filter(x => match(x, eq));
      if (inF) r = r.filter(x => inF[1].includes(x[inF[0]]));
      r = demoVisible(t, r);
      if (order) r = [...r].sort((a,b) => ((a[order]??'') > (b[order]??'') ? 1 : -1) * (asc?1:-1));
      if (limit) r = r.slice(0, limit);
      return structuredClone(r);
    }
    let q = sb.from(t).select('*');
    for (const [k,v] of Object.entries(eq)) q = v===null ? q.is(k, null) : q.eq(k, v);
    if (inF) q = q.in(inF[0], inF[1]);
    if (order) q = q.order(order, { ascending:asc });
    if (limit) q = q.limit(limit);
    const { data, error } = await q; if (error) throw error; return data || [];
  },
  async get(t, id){
    if (S.demo) { const x = demoVisible(t, (D[t]||[]).filter(r => r.id===id))[0]; return x ? structuredClone(x) : null; }
    const { data, error } = await sb.from(t).select('*').eq('id', id).maybeSingle(); if (error) throw error; return data;
  },
  async insert(t, row){
    if (S.demo) {
      const r = { ...(DEFAULTS[t]||{}), ...row, id:newId(), created_at:new Date().toISOString(), updated_at:new Date().toISOString(), is_demo:false };
      if (AUTHORED.includes(t)) r.author_id = S.user.id;
      if (['idea_interests','experiment_members','team_members'].includes(t)) r.user_id = r.user_id || S.user.id;
      if (t==='direct_messages') { r.sender_id = S.user.id; r.read_at = null; }
      if (t==='teams') { r.created_by = S.user.id; D.team_members.push({ team_id:r.id, user_id:S.user.id, role:'referent' }); }
      if (t==='team_members') r.role = r.role || 'membre';
      if (t==='reports') r.reporter_id = S.user.id;
      demoNormalize(t, r, null); (D[t] ??= []).push(r); demoAfter(t, r); return structuredClone(r);
    }
    const { data, error } = await sb.from(t).insert(row).select().maybeSingle(); if (error) throw error; return data;
  },
  async update(t, m, patch){
    if (S.demo) {
      const x = D[t].find(r => match(r, m)); if (!x) throw new Error('Élément introuvable');
      const old = { ...x }, nx = { ...x, ...patch, updated_at:new Date().toISOString() };
      demoNormalize(t, nx, old); Object.assign(x, nx); demoAfter(t, x); return structuredClone(x);
    }
    const { data, error } = await sb.from(t).update(patch).match(m).select();
    if (error) throw error; if (!data || !data.length) throw new Error('Action non autorisée pour votre rôle.'); return data[0];
  },
  async upsert(t, row, keys){
    if (S.demo) { const m = Object.fromEntries(keys.map(k => [k,row[k]])); const x = D[t].find(r => match(r,m)); if (x) Object.assign(x,row); else D[t].push({...row}); return; }
    const { error } = await sb.from(t).upsert(row, { onConflict:keys.join(',') }); if (error) throw error;
  },
  async del(t, m){
    if (S.demo) { D[t] = D[t].filter(x => !match(x, m)); return; }
    const { error } = await sb.from(t).delete().match(m); if (error) throw error;
  },
  async rpc(fn, args){
    if (S.demo) {
      if (fn==='mark_dm_read') { D.direct_messages.forEach(m => { if (m.recipient_id===S.user.id && m.sender_id===args.p_peer && !m.read_at) m.read_at = new Date().toISOString(); }); return null; }
      if (fn==='regenerate_join_code') { const c = Math.random().toString(36).slice(2,12).toUpperCase(); D.org_secrets[0].join_code=c; return c; }
      if (fn==='create_organization') { const id=newId(); D.organizations.push({id,name:args.p_name,short_name:args.p_short,email_domains:[]}); return id; }
      if (fn==='replication_count') return D.experiments.filter(e => e.source_id===args.p_exp).length;
      if (fn==='network_stats') return D.organizations.map(o => ({ org_id:o.id,
        validated: D.experiments.filter(e => e.org_id===o.id && ['validee','partagee'].includes(e.status)).length,
        shared: ['ideas','experiments','prompts','documents'].reduce((a,t) => a + D[t].filter(x => x.org_id===o.id && x.network_status==='approuve').length, 0),
        replicated: D.experiments.filter(r => { const s = D.experiments.find(x => x.id===r.source_id); return s && s.org_id===o.id && r.org_id!==o.id; }).length }));
      throw new Error("Non disponible en mode démo.");
    }
    const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data;
  }
};
