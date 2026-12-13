"use strict";
/* ================= Mode démo (données locales, rien n'est enregistré) ================= */
let D = null;
function seedDemo(){
  const A='org-a', B='org-b', me='u-me', d = n => new Date(Date.now()-n*864e5).toISOString();
  D = {
    organizations:[{id:A,name:'SPSTI 23/87',short_name:'SPSTI 23/87',region:'Creuse · Haute-Vienne',email_domains:[]},{id:B,name:'SPSTI Démo',short_name:'SPSTI Démo',region:'Fictif',email_domains:[]}],
    org_secrets:[{org_id:A, join_code:'DEMO2387XX'}],
    profiles:[{id:me,full_name:'Laure (démo)',job:'Infirmier·e en santé au travail'},{id:'u2',full_name:'Karim (fictif)',job:'IPRP / préventeur'},{id:'u3',full_name:'Sophie (fictif)',job:'Médecin du travail'},{id:'u4',full_name:'Inès (fictif)',job:'Assistant·e en santé au travail'}],
    memberships:[{org_id:A,user_id:me,role:'admin_spsti',created_at:d(30)},{org_id:A,user_id:'u2',role:'experimentateur',created_at:d(20)},{org_id:A,user_id:'u3',role:'animateur',created_at:d(25)},{org_id:A,user_id:'u4',role:'collaborateur',created_at:d(10)}],
    network_admins:[{user_id:me}],
    ideas:[
      {id:'i1',org_id:A,author_id:'u2',title:"Préparer plus vite la trame d'une fiche d'entreprise",problem:"La mise en forme de la fiche d'entreprise après une visite prend beaucoup de temps : je recopie des paragraphes types et je reformate les tableaux de risques.",job:'IPRP / préventeur',frequency:'hebdo',impact:'fort',solution:"Un modèle de prompt qui transforme mes notes de visite anonymisées en trame structurée à relire.",data_level:'vert',visibility:'spsti',network_status:'aucun',status:'en_test',team_id:'tm1',is_demo:true,created_at:d(18)},
      {id:'i2',org_id:A,author_id:'u3',title:'Adapter un support de prévention à plusieurs publics',problem:"Un même support (ex. bruit au travail) doit être décliné pour des salariés, des managers et des dirigeants de TPE. Je réécris tout à la main.",job:'Infirmier·e en santé au travail',frequency:'mensuel',impact:'moyen',solution:null,data_level:'vert',visibility:'spsti',network_status:'aucun',status:'retenue',is_demo:true,created_at:d(12)},
      {id:'i3',org_id:A,author_id:'u4',title:'Retrouver rapidement une information dans nos procédures',problem:"Nos procédures sont nombreuses et dispersées. Trouver la bonne version prend du temps, surtout pour les nouveaux arrivants.",job:'Assistant·e en santé au travail',frequency:'quotidien',impact:'moyen',solution:'Un assistant de recherche limité à nos documents internes non sensibles.',data_level:'orange',visibility:'reseau',network_status:'en_attente',status:'a_etudier',is_demo:true,created_at:d(4)}
    ],
    idea_comments:[{id:'c1',idea_id:'i1',author_id:'u3',body:"Exemple fictif — Très utile pour les nouveaux IPRP. Attention à vérifier les références réglementaires proposées.",created_at:d(15)}],
    idea_interests:[{idea_id:'i1',user_id:'u3',wants_to_test:true},{idea_id:'i1',user_id:'u4',wants_to_test:false},{idea_id:'i2',user_id:'u2',wants_to_test:true}],
    experiments:[{id:'e1',org_id:A,idea_id:'i1',author_id:'u2',name:"Trame de fiche d'entreprise assistée",problem:"Rédaction longue et répétitive de la fiche d'entreprise.",objective:'Réduire le temps de mise en forme sans perte de qualité.',audience:'IPRP et infirmiers du groupe pilote',hypothesis:"Un prompt structuré réduit d'au moins 30 % le temps de mise en forme.",solution:'Prompt « Trame FE » + relecture humaine systématique.',conditions:'Données 🟢 uniquement : notes anonymisées, aucun nom de salarié ni donnée de santé.',protocol:'3 testeurs × 4 fiches fictives. Chronométrage avant/après, grille qualité relue par un pair.',results:'Exemple fictif : temps moyen de mise en forme passé de 50 à 30 min ; 2 erreurs de référence réglementaire repérées à la relecture.',limits:'Les références réglementaires proposées doivent toujours être vérifiées.',decision:null,status:'en_evaluation',data_level:'vert',visibility:'spsti',network_status:'aucun',time_est_min:20,time_measured_min:20,time_method:'Chronométrage sur 12 fiches fictives (exemple)',satisfaction:4,team_id:'tm1',is_demo:true,created_at:d(14)},
      {id:'e2',org_id:B,idea_id:null,author_id:null,name:'Fiche réflexe à partir d\'une procédure longue',problem:'Les procédures internes sont trop longues pour être utilisées sur le terrain.',objective:'Obtenir une fiche d\'une page fidèle à la procédure.',audience:'Tous métiers',hypothesis:'Une synthèse assistée puis relue divise par deux le temps de rédaction.',solution:'Prompt « fiche réflexe » + relecture par l\'auteur de la procédure.',conditions:'Données 🟢 : procédures non confidentielles uniquement.',protocol:'5 procédures, temps de rédaction comparé, relecture croisée.',results:'Exemple fictif : 25 min au lieu de 55 en moyenne ; une omission repérée à la relecture.',limits:'La relecture par l\'auteur de la procédure reste indispensable.',decision:'Exemple fictif : généralisé aux procédures non confidentielles.',status:'partagee',data_level:'vert',visibility:'reseau',network_status:'approuve',time_est_min:30,time_measured_min:30,time_method:'Chronométrage sur 5 procédures (exemple)',satisfaction:4,source_id:null,is_demo:true,created_at:d(40)}],
    experiment_members:[{experiment_id:'e1',user_id:'u2'},{experiment_id:'e1',user_id:'u3'}],
    experiment_logs:[{id:'l1',experiment_id:'e1',author_id:'u2',kind:'observation',body:"Exemple fictif — Le prompt gagne en qualité quand on précise le secteur NAF et l'effectif.",created_at:d(9)},{id:'l2',experiment_id:'e1',author_id:'u3',kind:'risque',body:"Exemple fictif — Tentation de coller des notes non anonymisées : rappel du feu tricolore fait en atelier.",created_at:d(6)}],
    prompts:[
      {id:'p1',org_id:A,author_id:'u3',title:'Décliner un support de prévention pour 3 publics',description:'Transforme un message de prévention en trois versions adaptées.',problem:'Réécrire un même contenu pour salariés, managers et dirigeants.',job:'Tous métiers',theme:'Communication',task_type:'Rédaction',content:"Tu es un rédacteur spécialisé en prévention des risques professionnels. Voici un message de prévention : [COLLER LE TEXTE, SANS DONNÉE PERSONNELLE].\nRédige trois versions :\n1. Salariés : phrases courtes, 5 messages clés, ton bienveillant.\n2. Managers : rôle d'exemplarité, 3 actions concrètes.\n3. Dirigeant de TPE : obligations essentielles, bénéfices, coût/temps estimé.\nSignale toute affirmation réglementaire à vérifier avec [À VÉRIFIER].",example:'Texte fictif : « Le bruit au-delà de 80 dB(A) impose des mesures de prévention… »',limits:'Les références réglementaires doivent être vérifiées par un professionnel.',data_level:'vert',visibility:'spsti',network_status:'aucun',verified_at:d(5).slice(0,10),model_tested:'Assistant généraliste (exemple)',is_demo:true,created_at:d(10)},
      {id:'p2',org_id:B,author_id:null,title:'Synthétiser une procédure en fiche réflexe',description:'Partagé par le SPSTI Démo avec le réseau.',problem:'Rendre une procédure longue utilisable sur le terrain.',job:'Tous métiers',theme:'Organisation',task_type:'Synthèse',content:"Voici une procédure interne non confidentielle : [TEXTE]. Résume-la en fiche réflexe d'une page : objectif, 5 étapes numérotées, erreurs fréquentes, qui contacter. Ne rajoute aucune règle absente du texte.",example:null,limits:"Vérifier que la synthèse n'a rien omis d'important.",data_level:'vert',visibility:'reseau',network_status:'approuve',verified_at:d(20).slice(0,10),is_demo:true,created_at:d(22)}
    ],
    prompt_comments:[{id:'pc1',prompt_id:'p1',author_id:'u2',body:"Exemple fictif — Bon résultat pour la version salariés ; la version dirigeant demande une relecture des obligations citées.",worked:true,created_at:d(4)}],
    tools:[
      {id:'t1',org_id:A,name:'Assistant conversationnel généraliste (à choisir par le SPSTI)',category:'Assistants conversationnels',purpose:'Aide à la rédaction et à la reformulation.',problem:'Gagner du temps sur les écrits répétitifs.',job:'Tous métiers',maturity:'reference',access:'À définir par la direction et la DSI',allowed_data:'🟢 Textes fictifs, publics, modèles vierges',forbidden_data:'🔴 Données de santé, noms de salariés, dossiers médicaux, documents confidentiels',limits:"Peut inventer des références. Conditions contractuelles et lieu d'hébergement à vérifier avec le DPO.",guide:"Voir la charte d'usage du SPSTI (à rédiger).",example:null,referent:'Groupe pilote IA',url:null,visibility:'spsti',network_status:'aucun',is_demo:true,created_at:d(30)},
      {id:'t2',org_id:A,name:'Calculateur PICB — méthode OB (PréventIA-LaB)',category:'Prototypes du réseau',purpose:"Évaluer l'atténuation des protections auditives par bandes d'octave.",problem:"Vérifier rapidement l'adéquation d'une protection auditive.",job:'IPRP / préventeur',maturity:'prototype',access:'Lien web, sans compte',allowed_data:'🟢 Mesures sonores sans nom de salarié',forbidden_data:'🔴 Données audiométriques nominatives',limits:'Prototype : ne remplace pas la calculette INRS de référence.',guide:"Saisir le spectre par bande d'octave puis choisir la protection.",example:null,referent:'Laure B.',url:null,visibility:'spsti',network_status:'aucun',is_demo:true,created_at:d(28)}
    ],
    challenges:[{id:'ch1',org_id:A,title:'Défi de novembre',question:'Comment réduire le temps consacré à la rédaction de documents professionnels tout en conservant leur qualité ?',ends_on:new Date(Date.now()+30*864e5).toISOString().slice(0,10),active:true,is_demo:true,created_at:d(3)}],
    teams:[
      {id:'tm1',org_id:A,name:'Groupe pilote IA',description:'Les volontaires qui testent les premiers usages.',color:'orange',is_open:true,created_by:me,created_at:d(25)},
      {id:'tm2',org_id:A,name:'Équipe Limoges Nord',description:'Médecin, infirmières, IPRP et assistantes du secteur nord.',color:'teal',is_open:true,created_by:'u3',created_at:d(20)},
      {id:'tm3',org_id:A,name:'Cellule communication',description:'Supports de prévention, réseaux, newsletters.',color:'violet',is_open:false,created_by:'u4',created_at:d(8)}
    ],
    team_members:[
      {team_id:'tm1',user_id:me,role:'referent'},{team_id:'tm1',user_id:'u2',role:'membre'},{team_id:'tm1',user_id:'u3',role:'membre'},
      {team_id:'tm2',user_id:'u3',role:'referent'},{team_id:'tm2',user_id:me,role:'membre'},{team_id:'tm2',user_id:'u4',role:'membre'},
      {team_id:'tm3',user_id:'u4',role:'referent'}
    ],
    messages:[
      {id:'m1',org_id:A,team_id:null,author_id:'u3',body:"Exemple fictif — Bienvenue sur le fil général ! Pensez au feu tricolore : aucun nom de salarié ni donnée de santé ici.",created_at:d(6)},
      {id:'m2',org_id:A,team_id:null,author_id:'u4',body:"Exemple fictif — Quelqu'un a déjà testé un prompt pour les comptes rendus de réunion ?",created_at:d(2)},
      {id:'m3',org_id:A,team_id:null,author_id:'u2',body:"Exemple fictif — Oui, il est dans la Boîte à outils, je le mets à jour cette semaine.",created_at:d(1.9)},
      {id:'m4',org_id:A,team_id:'tm1',author_id:'u2',body:"Exemple fictif — Point d'étape jeudi 14 h sur la trame de fiche d'entreprise ?",created_at:d(3)},
      {id:'m5',org_id:A,team_id:'tm1',author_id:me,body:"Exemple fictif — Ok pour moi, j'apporte les chronos des 4 fiches fictives.",created_at:d(2.8)},
      {id:'m6',org_id:A,team_id:'tm2',author_id:'u3',body:"Exemple fictif — On mutualise nos questions fréquentes d'adhérents pour la FAQ ?",created_at:d(1)}
    ],
    direct_messages:[
      {id:'dm1',org_id:A,sender_id:'u3',recipient_id:me,body:"Exemple fictif — Tu peux me renvoyer le lien du prompt « 3 publics » ?",read_at:null,created_at:d(0.2)},
      {id:'dm2',org_id:A,sender_id:me,recipient_id:'u2',body:"Exemple fictif — Merci pour ta grille de relecture, je la teste demain.",read_at:null,created_at:d(1.2)},
      {id:'dm3',org_id:A,sender_id:'u2',recipient_id:me,body:"Exemple fictif — Avec plaisir, dis-moi ce qui coince !",read_at:d(1.1),created_at:d(1.15)}
    ],
    documents:[
      {id:'doc1',org_id:A,author_id:'u3',title:"Charte d'usage de l'IA — version pilote",description:"Règles du feu tricolore, outils autorisés, relecture humaine obligatoire.",category:'Procédures & modèles',data_level:'vert',visibility:'spsti',network_status:'aucun',storage_path:'demo/charte.pdf',file_name:'charte-ia-pilote.pdf',mime_type:'application/pdf',size_bytes:412000,is_demo:true,created_at:d(12)},
      {id:'doc2',org_id:A,author_id:'u2',title:"Modèle vierge de fiche d'entreprise",description:"Trame Word sans aucune donnée d'adhérent, à compléter.",category:'Procédures & modèles',data_level:'vert',visibility:'spsti',network_status:'aucun',storage_path:'demo/fe.docx',file_name:'modele-fiche-entreprise.docx',mime_type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',size_bytes:86000,is_demo:true,created_at:d(9)},
      {id:'doc3',org_id:A,author_id:'u4',title:'Tableau de suivi des expérimentations (vierge)',description:'Colonnes : hypothèse, protocole, mesure avant/après, décision.',category:'Organisation interne',data_level:'orange',visibility:'spsti',network_status:'aucun',storage_path:'demo/suivi.xlsx',file_name:'suivi-experimentations.xlsx',mime_type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',size_bytes:34000,is_demo:true,created_at:d(5)},
      {id:'doc4',org_id:B,author_id:null,title:'Affiche « Bruit au travail » — 3 publics',description:'Support partagé par le SPSTI Démo avec le réseau.',category:'Supports de prévention',data_level:'vert',visibility:'reseau',network_status:'approuve',storage_path:'demo/bruit.pdf',file_name:'affiche-bruit.pdf',mime_type:'application/pdf',size_bytes:1250000,is_demo:true,created_at:d(15)}
    ],
    network_messages:[
      {id:'n1',theme:'prevention',org_id:B,author_id:null,body:"Exemple fictif — Nous avons testé un prompt pour préparer les sensibilisations bruit : la trame est dans la Boîte à outils, partagée au réseau.",created_at:d(3)},
      {id:'n2',theme:'prevention',org_id:A,author_id:'u2',body:"Exemple fictif — Merci ! On le reproduit chez nous sur le risque chimique et on vous renvoie nos mesures.",created_at:d(2)}
    ],
    reports:[],
    audit_log:[]
  };
}
const AUTHORED = ['ideas','experiments','prompts','tools','challenges','idea_comments','prompt_comments','experiment_logs','messages','documents','network_messages'];
const DEFAULTS = {
  ideas:{status:'nouvelle',visibility:'spsti',network_status:'aucun',data_level:'vert'},
  experiments:{status:'a_etudier',visibility:'spsti',network_status:'aucun',data_level:'vert'},
  prompts:{visibility:'spsti',network_status:'aucun',data_level:'vert',verified_at:new Date().toISOString().slice(0,10)},
  tools:{visibility:'spsti',network_status:'aucun',maturity:'reference'},
  documents:{visibility:'spsti',network_status:'aucun',data_level:'vert'},
  challenges:{active:true}, experiment_logs:{kind:'observation'}, teams:{is_open:true}
};
function demoNormalize(t, r, old){
  if ('visibility' in r) { if (r.visibility!=='reseau') r.network_status='aucun'; else if (!r.network_status || r.network_status==='aucun') r.network_status='en_attente'; }
  if (t==='experiments' && ['validee','partagee'].includes(r.status) && (!r.results || !r.decision)) throw new Error('experiments_validation_documentee');
  if (t==='ideas' && ['validee','partagee'].includes(r.status) && (!old || old.status!==r.status) && !D.experiments.some(e => e.idea_id===r.id && ['validee','partagee'].includes(e.status))) throw new Error('ideas_validation_documentee');
  if (old && old.status!==r.status && r.org_id) D.audit_log.unshift({id:newId(),org_id:r.org_id,actor_id:S.user.id,action:'statut',target_type:t,target_id:r.id,detail:{de:old.status,vers:r.status},created_at:new Date().toISOString()});
  if (old && old.network_status!==r.network_status && r.org_id) D.audit_log.unshift({id:newId(),org_id:r.org_id,actor_id:S.user.id,action:'partage_reseau',target_type:t,target_id:r.id,detail:{de:old.network_status,vers:r.network_status},created_at:new Date().toISOString()});
}
/* Comme en base : le statut de l'idée suit celui de son expérimentation, jamais en arrière */
function demoAfter(t, r){
  if (t!=='experiments' || !r.idea_id) return;
  const v = { selectionnee:'retenue', en_test:'en_test', en_evaluation:'en_test', validee:'validee', partagee:'partagee' }[r.status];
  const RK = ['nouvelle','a_etudier','retenue','en_test','validee','partagee'], i = D.ideas.find(x => x.id===r.idea_id);
  if (v && i && RK.indexOf(i.status) < RK.indexOf(v)) i.status = v;
}
const CONTENT = ['ideas','experiments','prompts','tools','documents'];
function demoVisible(t, rows){
  const myTeams = () => new Set(D.team_members.filter(m => m.user_id===S.user?.id).map(m => m.team_id));
  if (t==='teams') return rows.filter(x => x.org_id===S.org);
  if (t==='direct_messages') return rows.filter(x => x.org_id===S.org && [x.sender_id,x.recipient_id].includes(S.user?.id));
  if (t==='messages') { const mt = myTeams(); return rows.filter(x => x.org_id===S.org && (!x.team_id || mt.has(x.team_id))); }
  if (!CONTENT.includes(t)) return rows;
  return rows.filter(x => x.org_id===S.org || (x.visibility==='reseau' && x.network_status==='approuve'));
}
const match = (x, m) => Object.entries(m).every(([k,v]) => x[k]===v);
