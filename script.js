// ── À COMPLÉTER : vos coordonnées. Laisser '' pour masquer une ligne.
// Tant que l'e-mail et WhatsApp sont vides, le formulaire est masqué (« Contact bientôt disponible »). ──
const CONTACT = {
  email: '',                // ex. 'contact@mondomaine.dz'
  telephone: '',            // ex. '+213 555 12 34 56'
  whatsapp: ''              // chiffres seulement, ex. '213555123456'
};

// ── Prix d'exemple, en dinars hors taxes. À garder identiques aux prix de index.html. ──
const PRIX = {
  pack: { Basic: 450000, 'Avancé': 750000, Complet: 1200000 },
  postesCompris: 5, poste: 25000, session: 30000, android: 150000, migration: 80000,
  toutCompris: 'Complet'    // pack qui comprend déjà Android et la reprise des données
};

const $ = s => document.querySelector(s);
const da = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');

// Menu sur téléphone
const menuBouton = $('.menu-bouton'), menu = $('#menu');
const ouvrirMenu = o => { menu.classList.toggle('ouvert', o); menuBouton.setAttribute('aria-expanded', o); menuBouton.textContent = o ? 'Fermer' : 'Menu'; };
menuBouton.addEventListener('click', () => ouvrirMenu(!menu.classList.contains('ouvert')));
menu.addEventListener('click', e => { if (e.target.closest('a')) ouvrirMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') ouvrirMenu(false); });

const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Les papiers se rangent quand on descend
const tas = $('#tas'), fleche = $('#descend');
function mesurerTas() {
  const cible = tas.clientHeight + 40;
  for (const f of tas.children) {
    f.style.setProperty('--dx', tas.clientWidth / 2 - f.offsetLeft - f.offsetWidth / 2 + 'px');
    f.style.setProperty('--dy', cible - f.offsetTop - f.offsetHeight / 2 + 'px');
  }
}
function rangerTas() {
  const y = fleche.getBoundingClientRect().top / innerHeight;
  tas.style.setProperty('--p', Math.min(1, Math.max(0, (.62 - y) / .42)).toFixed(3));
}
if (!calme) {
  mesurerTas(); rangerTas();
  addEventListener('resize', () => { mesurerTas(); rangerTas(); });
  addEventListener('scroll', rangerTas, { passive: true });
}

// Traçabilité à essayer (données d'exemple)
const LOTS = {
  'BAS-261229-001': [['Acheté', 'Fournisseur B, BC-2026-00042'], ['Contrôlé et accepté', '1 200 kg, dépôt principal'], ['Utilisé dans 2 fabrications', 'Savon liquide et gel lavant'], ['Livré à 3 clients', 'Clients A, C et F'], '3 clients à prévenir', 'En cas de problème, la liste est déjà prête.'],
  'PAR-261227-002': [['Acheté', 'Fournisseur D, BC-2026-00039'], ['Contrôlé et accepté', '150 kg, dépôt principal'], ['Utilisé dans 1 fabrication', 'Savon liquide'], ['Livré à 1 client', 'Client C'], '1 client à prévenir', 'Les autres ne sont pas concernés.'],
  'BOU-261226-004': [['Acheté', 'Fournisseur A, BC-2026-00037'], ['Refusé au contrôle', 'Cartons abîmés', 'stop'], ['Jamais utilisé', 'Lot bloqué', 'vide'], ['Jamais livré', 'Aucun client concerné', 'vide'], 'Aucun client à prévenir', "Le lot a été bloqué avant l'atelier."]
};
const histoire = $('#histoire'), champLot = $('#lot'), inconnu = $('#inconnu');
function retracer(saisie) {
  const code = saisie.trim().toUpperCase(), d = LOTS[code];
  inconnu.hidden = Boolean(d); histoire.hidden = !d;
  document.querySelectorAll('[data-lot]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lot === code));
  if (!d) { inconnu.textContent = 'Ce lot ne fait pas partie de la démonstration. Choisissez un des trois lots proposés.'; return; }
  histoire.querySelectorAll('li').forEach((li, i) => {
    li.className = d[i][2] || '';
    if (i === 1) li.querySelector('use').setAttribute('href', d[i][2] ? '#i-x' : '#i-shield-check');
    li.querySelector('b').textContent = d[i][0]; li.querySelector('small').textContent = d[i][1];
  });
  histoire.querySelector('.bilan b').textContent = d[4]; histoire.querySelector('.bilan span').textContent = d[5];
  histoire.classList.remove('joue'); void histoire.offsetWidth; histoire.classList.add('joue');
}
$('#recherche').addEventListener('submit', e => { e.preventDefault(); retracer(champLot.value); });
$('#lots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { champLot.value = b.dataset.lot; retracer(b.dataset.lot); } });

// Courbe finance (données d'exemple, en milliers de DA)
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const SERIES = [
  ['Ventes', '#6c63f0', [19, 20.5, 22, 25.5, 27, 27.3, 27, 27.4, 25.2, 29.3, 30, 32.3]],
  ['Achats', '#f59e0b', [12.3, 14.8, 14.4, 13.6, 16.6, 15.4, 17.8, 16.3, 14.1, 14.9, 15, 19]],
  ['Marge', '#1aa75c', [8.5, 9, 9.5, 10.3, 11, 11.4, 12, 12.4, 12.9, 13.4, 14, 16.8]]
];
const courbe = $('#courbe'); let mois = 9;
function dessinerCourbe() {
  const L = courbe.clientWidth, H = courbe.clientHeight, g = 48, d = 10, bas = H - 26, haut = 104;
  const X = i => g + i * (L - g - d) / 11, Y = v => bas - v * (bas - haut) / 33, serre = L < 480;
  let s = [10, 20, 30].map(v => `<line x1="${g}" x2="${L - d}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e3e7f0" stroke-dasharray="5 5"/><text x="${g - 8}" y="${Y(v) + 4}" text-anchor="end">${v} 000</text>`).join('');
  s += MOIS.map((m, i) => serre && i % 2 === 0 ? '' : `<text x="${X(i)}" y="${H - 4}" text-anchor="middle">${['jan', 'fév', 'mar', 'avr', 'mai', 'juin', 'juil', 'août', 'sep', 'oct', 'nov', 'déc'][i]}</text>`).join('');
  s += `<line x1="${X(mois)}" x2="${X(mois)}" y1="${haut - 8}" y2="${bas}" stroke="#1b2130" opacity=".4"/>`;
  SERIES.forEach(([, c, v], n) => {
    const pas = (X(1) - X(0)) * .42;
    const t = v.map((y, i) => i ? `C${X(i - 1) + pas} ${Y(v[i - 1])} ${X(i) - pas} ${Y(y)} ${X(i)} ${Y(y)}` : `M${X(0)} ${Y(y)}`).join('');
    if (!n) s += `<path d="${t}L${X(11)} ${bas}L${X(0)} ${bas}Z" fill="${c}" opacity=".12"/>`;
    s += `<path class="e-trait" pathLength="1" d="${t}" fill="none" stroke="${c}" stroke-width="2.6"/><circle cx="${X(mois)}" cy="${Y(v[mois])}" r="5" fill="#fff" stroke="${c}" stroke-width="3"/>`;
  });
  const lignes = SERIES.map(([n, , v]) => [n, da(Math.round(v[mois] * 1000)) + '\u00a0DA']);
  courbe.innerHTML = `<svg viewBox="0 0 ${L} ${H}" aria-hidden="true">${s}</svg><div class="e-bulle" style="left:${Math.min(L - 172, Math.max(0, X(mois) - 86))}px"><b>${MOIS[mois]}</b>${lignes.map(l => `<p><span>${l[0]}</span><span>${l[1]}</span></p>`).join('')}</div>`;
  return lignes;
}
function choisirMois(i, lire) {
  i = Math.min(11, Math.max(0, i)); if (i === mois) return;
  mois = i; const l = dessinerCourbe();
  if (lire) $('#courbe-lecture').textContent = `${MOIS[mois]} : ` + l.map(x => x.join(' ')).join(', ');
}
const viser = e => choisirMois(Math.round((e.clientX - courbe.getBoundingClientRect().left - 48) / ((courbe.clientWidth - 58) / 11)));
courbe.addEventListener('pointermove', viser); courbe.addEventListener('pointerdown', viser);
courbe.addEventListener('keydown', e => { const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (p) { e.preventDefault(); choisirMois(mois + p, true); } });
dessinerCourbe(); addEventListener('resize', dessinerCourbe);

// Les écrans s'animent à leur arrivée
if (!calme && 'IntersectionObserver' in window) {
  const vus = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    vus.unobserve(target); target.classList.remove('attend');
    const debut = performance.now(), nombres = [...target.querySelectorAll('[data-compte]')];
    (function pas(t) {
      const a = Math.min(1, Math.max(0, (t - debut) / 1000)), k = 1 - (1 - a) ** 3;
      nombres.forEach(n => { n.textContent = da(Math.round(n.dataset.compte * k)); });
      if (a < 1) requestAnimationFrame(pas);
    })(debut);
  }), { threshold: .2 });
  document.querySelectorAll('[data-anime]').forEach(e => { e.classList.add('attend'); vus.observe(e); });
}

// Estimation
const calcul = $('#calcul');
const borne = (champ, min, max) => Math.min(max, Math.max(min, Math.round(Number(champ.value)) || min));
function estimer() {
  const f = calcul.elements, pack = f.pack.value, complet = pack === PRIX.toutCompris;
  const postes = borne(f.postes, PRIX.postesCompris, 200), sessions = borne(f.sessions, 0, 50);
  const lignes = [[`Pack ${pack}, ${PRIX.postesCompris} postes`, PRIX.pack[pack]]];
  const plus = postes - PRIX.postesCompris;
  if (plus) lignes.push([`${plus} poste${plus > 1 ? 's' : ''} en plus`, plus * PRIX.poste]);
  if (sessions) lignes.push([`${sessions} formation${sessions > 1 ? 's' : ''} en plus`, sessions * PRIX.session]);
  for (const [nom, titre] of [['android', 'Application Android'], ['migration', 'Reprise des données']]) {
    f[nom].disabled = complet;
    if (complet) f[nom].checked = true;
    else if (calcul.dataset.etait === PRIX.toutCompris) f[nom].checked = false;
    if (f[nom].checked) lignes.push([titre, complet ? 0 : PRIX[nom]]);
    calcul.querySelector(`[data-note=${nom}]`).textContent = complet ? 'Comprise dans le pack Complet' : (nom === 'migration' ? 'À partir de ' : '') + da(PRIX[nom]) + ' DA';
  }
  calcul.dataset.etait = pack;
  const total = lignes.reduce((s, l) => s + l[1], 0);
  $('#total').textContent = da(total);
  $('#detail').replaceChildren(...lignes.map(([t, p]) => {
    const li = document.createElement('li');
    for (const x of [t, p ? da(p) : 'compris']) li.append(Object.assign(document.createElement('span'), { textContent: x }));
    return li;
  }));
  return { pack, lignes, total };
}
calcul.addEventListener('input', estimer);
calcul.addEventListener('submit', e => e.preventDefault());
for (const n of ['postes', 'sessions']) calcul.elements[n].addEventListener('change', e => { e.target.value = n === 'postes' ? borne(e.target, 5, 200) : borne(e.target, 0, 50); estimer(); });
estimer();

// Contact
const form = $('#formulaire');
const choisir = pack => { form.elements.pack.value = pack; };
document.querySelectorAll('[data-choisir]').forEach(a => a.addEventListener('click', () => choisir(a.dataset.choisir)));
$('#envoyer-estimation').addEventListener('click', () => {
  const { pack, lignes, total } = estimer();
  choisir(pack);
  form.elements.message.value = 'Mon estimation :\n' + lignes.map(([t, p]) => `- ${t} : ${p ? da(p) + ' DA' : 'compris'}`).join('\n') + `\nTotal estimé : ${da(total)} DA HT\n\nMon activité : `;
  $('#contact').scrollIntoView();
  form.elements.nom.focus({ preventScroll: true });
});
const lien = (href, texte) => { const li = document.createElement('li'); li.append(Object.assign(document.createElement('a'), { href, textContent: texte })); return li; };
if (CONTACT.telephone) $('#coordonnees').append(lien('tel:' + CONTACT.telephone.replace(/[^+\d]/g, ''), CONTACT.telephone));
if (CONTACT.email) $('#coordonnees').append(lien('mailto:' + CONTACT.email, CONTACT.email));
$('#whatsapp').hidden = !CONTACT.whatsapp;
form.querySelector('[type=submit]').hidden = !CONTACT.email;
$('#etat').hidden = !CONTACT.email;
const joignable = Boolean(CONTACT.email || CONTACT.whatsapp);
form.hidden = !joignable;
$('#envoyer-estimation').hidden = !joignable;
$('#bientot').hidden = joignable || Boolean(CONTACT.telephone);

const texte = () => { const f = form.elements; return `Nom : ${f.nom.value}\nEntreprise : ${f.entreprise.value}\nTéléphone : ${f.telephone.value}\nPack : ${f.pack.value}\n\n${f.message.value}`; };
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!CONTACT.email) return;
  location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Demande de démo, ' + form.elements.entreprise.value)}&body=${encodeURIComponent(texte())}`;
  $('#etat').textContent = `L'e-mail est prêt dans votre messagerie, il reste à l'envoyer. Rien ne s'ouvre ? Écrivez à ${CONTACT.email}.`;
});
$('#whatsapp').addEventListener('click', () => { if (form.reportValidity()) window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(texte())}`, '_blank', 'noopener'); });

// Bouton WhatsApp toujours visible, dès que le numéro est rempli
if (CONTACT.whatsapp) { $('#wa').href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Bonjour, je souhaite une démo de l'ERP.")}`; $('#wa').hidden = false; }
