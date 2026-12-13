"use strict";
/* ---------------- Visuels SVG ---------------- */
function logo(s=34){
  return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 8Q33.5 7.5 37.9 16Q43 24 37.9 32Q33.5 40.5 24 40Q14.5 40.5 10.1 32Q5 24 10.1 16Q14.5 7.5 24 8Z" fill="none" stroke="var(--teal)" stroke-width="1.8"/>
    <g stroke="var(--teal)" stroke-width="1" opacity=".45"><path d="M24 24L24 8M24 24L37.9 32M24 24L10.1 32"/></g>
    <circle cx="24" cy="24" r="9" fill="var(--orange)" opacity=".18"/>
    <g fill="var(--navy)"><circle cx="24" cy="8" r="3.4"/><circle cx="37.9" cy="32" r="3.4"/><circle cx="10.1" cy="32" r="3.4"/></g>
    <g fill="var(--teal)"><circle cx="37.9" cy="16" r="3.4"/><circle cx="24" cy="40" r="3.4"/><circle cx="10.1" cy="16" r="3.4"/></g>
    <circle cx="24" cy="24" r="4.6" fill="var(--orange)"/></svg>`;
}
function constellation(labels=['SPSTI 23/87','SPSTI partenaire','SPSTI partenaire']){
  const C = [[150,150],[410,135],[280,350]], core = [280,225];
  let lines='', nodes='', lbl='', flows='';
  const all = [];
  C.forEach(([cx,cy],k) => {
    const pts = [0,1,2,3,4].map(i => { const a=(i*72-90+k*24)*Math.PI/180; return [cx+Math.cos(a)*54, cy+Math.sin(a)*54]; });
    all.push(pts);
    pts.forEach((p,i) => { const q=pts[(i+1)%5];
      lines += `<line class="ln" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`;
      lines += `<line class="ln thin" x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`; });
    const mx=(cx+core[0])/2+(k-1)*34, my=(cy+core[1])/2-18;
    flows += `<path class="flow" style="animation-delay:-${k*2}s" d="M${cx} ${cy}Q${mx} ${my} ${core[0]} ${core[1]}"/>`;
    nodes += pts.map((p,i) => `<circle class="nd ${(i+k)%2?'nd-t':'nd-n'}" style="animation-delay:-${(i*0.9+k*0.5).toFixed(1)}s" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(6+((i+k)%3)*1.6).toFixed(1)}"/>`).join('');
    nodes += `<circle class="nd-c" cx="${cx}" cy="${cy}" r="9"/>`;
    const ty = k===2 ? cy+86 : cy-78, w = labels[k].length*7.2+22;
    lbl += `<rect class="lbl-bg" x="${cx-w/2}" y="${ty-16}" width="${w}" height="26" rx="13"/><text class="lbl" x="${cx}" y="${ty+2}" text-anchor="middle">${esc(labels[k])}</text>`;
  });
  const cross = [[all[0][1],all[1][4]],[all[1][2],all[2][0]],[all[2][3],all[0][2]]].map(([a,b]) => `<line class="x" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`).join('');
  return `<svg class="const" viewBox="40 40 500 420" role="img" aria-label="Réseau vivant : des professionnels de plusieurs SPSTI reliés, l'IA au centre comme outil de connexion">
    ${cross}${lines}${flows}
    <circle class="halo" cx="${core[0]}" cy="${core[1]}" r="40"/>
    <circle class="core" cx="${core[0]}" cy="${core[1]}" r="20"/>
    <text x="${core[0]}" y="${core[1]+5}" text-anchor="middle" style="font:700 14px var(--font);fill:#fff">IA</text>
    ${nodes}${lbl}</svg>`;
}
function emptyArt(){
  return `<svg width="120" height="70" viewBox="0 0 120 70" aria-hidden="true"><path d="M20 50Q40 15 60 30T100 22" fill="none" stroke="var(--teal)" stroke-width="1.5" stroke-dasharray="3 5"/><circle cx="20" cy="50" r="6" fill="var(--navy)"/><circle cx="60" cy="30" r="8" fill="var(--orange)" opacity=".85"/><circle cx="100" cy="22" r="6" fill="var(--teal)" opacity=".5"/></svg>`;
}
const empty = (txt, cta='') => `<div class="empty">${emptyArt()}<p>${txt}</p>${cta}</div>`;
function cycle(step, big=false, desc=false){
  const L = [['Problème','Une problématique vécue sur le terrain'],['Idée','Une piste, même sans connaître l\'IA'],['Test','Des volontaires expérimentent'],['Bilan','On mesure et on décide'],['Partagé','La solution sert à d\'autres']];
  return `<ol class="cycle ${big?'big':''}" aria-label="Cycle de l'innovation">${L.map(([l,d],i) =>
    `<li class="${i<step?'done':i===step?'cur':''}" ${i===step?'aria-current="step"':''}><span>${i<step?'✓':i+1}</span>${l}${desc?`<small class="d">${d}</small>`:''}</li>`).join('')}</ol>`;
}
const dataBadge = d => DATA[d] ? badge(DATA[d][0]+' '+DATA[d][1], DATA[d][2]) : '';
function visBadge(item){
  const [ic,l] = VIS[item.visibility] || VIS.spsti;
  let b = badge(ic+' '+l, 'b-gray');
  if (item.visibility==='reseau') b += item.network_status==='approuve' ? badge('Partage réseau validé','b-teal') : item.network_status==='refuse' ? badge('Partage réseau refusé','b-red') : badge('En attente de validation réseau','b-orange');
  return b;
}
const demoBadge = it => it.is_demo ? badge('Exemple fictif','b-line') : '';
const fromOther = it => it.org_id && it.org_id !== S.org ? badge('🌐 ' + esc(orgName(it.org_id)),'b-teal') : '';
