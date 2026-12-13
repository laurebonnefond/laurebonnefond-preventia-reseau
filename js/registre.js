"use strict";
/* ================= Registre des actions et formulaires =================
   ACTS  : ce que fait un bouton  <button data-act="nom">  (voir js/app.js, écouteur "click")
   FORMS : ce que fait un formulaire  <form data-form="nom">  (voir js/app.js, écouteur "submit")
   Les deux objets sont vides ici : chaque rubrique (js/modules/*.js) y ajoute les siens avec Object.assign.
   Pour réparer un bouton : chercher  data-act="nom"  → la fonction  nom(...)  est dans le même fichier. */
const ACTS = {};
const FORMS = {};
