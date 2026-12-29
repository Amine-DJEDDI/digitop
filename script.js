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

// Écrans de l'ERP
const onglets = [...document.querySelectorAll('[role=tab]')], ecran = $('#ecran'), image = $('#ecran img');
const sources = window.IMAGES || {};
function montrer(o) {
  onglets.forEach(x => { x.setAttribute('aria-selected', x === o); x.tabIndex = x === o ? 0 : -1; });
  image.src = sources[o.dataset.img] || `images/${o.dataset.img}.webp`;
  image.alt = o.dataset.alt;
  ecran.setAttribute('aria-labelledby', o.id);
}
onglets.forEach((o, i) => {
  o.addEventListener('click', () => montrer(o));
  o.addEventListener('keydown', e => {
    const pas = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!pas) return;
    e.preventDefault();
    const s = onglets[(i + pas + onglets.length) % onglets.length];
    montrer(s); s.focus();
  });
});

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
