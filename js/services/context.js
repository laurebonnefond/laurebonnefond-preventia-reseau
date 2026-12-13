"use strict";
/* ================= Contexte utilisateur ================= */
async function loadContext(){
  if (S.demo) {
    S.user = { id:'u-me', email:'demo@exemple.fr' };
  } else {
    if (!sb) { S.user=null; return; }
    const { data:{ session } } = await sb.auth.getSession();
    S.user = session?.user || null;
  }
  if (!S.user) { Object.assign(S, { profile:null, memberships:[], teams:[], org:null, role:null, netAdmin:false }); return; }
  const [prof, mems, orgs, na] = await Promise.all([
    api.get('profiles', S.user.id),
    api.list('memberships', { eq:{ user_id:S.user.id }, asc:true }),
    api.list('organizations', { order:'name', asc:true }),
    api.list('network_admins', { order:null })
  ]);
  S.profile = prof || { id:S.user.id, full_name:'', job:null };
  S.memberships = mems;
  S.orgs = Object.fromEntries(orgs.map(o => [o.id,o]));
  S.netAdmin = na.length > 0;
  let saved = null; try { saved = localStorage.getItem('pr-org'); } catch {}
  S.org = (mems.find(m => m.org_id===saved) || mems[0])?.org_id || null;
  S.role = mems.find(m => m.org_id===S.org)?.role || null;
  const ps = await api.list('profiles', { order:null });
  S.profiles = Object.fromEntries(ps.map(p => [p.id,p]));
  await loadTeams();
}
