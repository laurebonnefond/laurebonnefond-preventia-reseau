"use strict";
/* =====================================================================
   PréventIA Réseau — application monofichier
   Données : Supabase (UE, Irlande) protégé par RLS · ou mode démo local
   ===================================================================== */
const CONFIG = {
  url: 'https://vjiryvqyijfljzsaekee.supabase.co',
  key: 'sb_publishable_I7Ao0-YCve34t6qTrhGc7A_M5Fduxg1', // clé publique : la sécurité repose sur la RLS côté base
  /* À COMPLÉTER avec le DPO avant l'ouverture : ces textes s'affichent sur la page « Confidentialité » */
  legal: { responsable:'', contact:'', conservation:'' }
};
let sb = null;
try { if (window.supabase) sb = window.supabase.createClient(CONFIG.url, CONFIG.key); } catch (e) { sb = null; }
