"use strict";
/* ---------------- État ---------------- */
const S = { demo:false, user:null, profile:null, memberships:[], orgs:{}, profiles:{}, teams:[], org:null, role:null, netAdmin:false };
const CUR = {};       // données de la page courante
const F = { ideas:{}, exps:{}, prompts:{}, docs:{}, fds:{}, dash:{ period:'all', job:'' } };
const teamName = id => S.teams.find(t => t.id===id)?.name;
const teamBadge = it => it.team_id && teamName(it.team_id) ? badge('👥 ' + esc(teamName(it.team_id)), 'b-gray') : '';
const teamOpts = (sel, blank='Aucune équipe en particulier') => `<option value="">${blank}</option>` + S.teams.map(t => `<option value="${t.id}" ${t.id===sel?'selected':''}>${esc(t.name)}</option>`).join('');
async function loadTeams(){ S.teams = S.org ? await api.list('teams',{eq:{org_id:S.org},order:'name',asc:true}).catch(()=>[]) : []; } // filtres conservés
