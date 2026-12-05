/* Image, nom et couleur d'un iPhone d'après son rapport.
   Généré par outils/generer-visuels-site.mjs (dépôt phonescore54) : ne pas
   modifier à la main. */
const VISUEL_APPAREIL = (() => {
// Sickw renvoie le modele sous une forme brute, faite pour une machine :
//   "IPHONE 16 PRO,NAJP,256GB,DESERT TTNM"
// On y trouve, separes par des virgules, le modele, un code region, la
// capacite, puis la couleur suivie d'un code interne. Affichee telle quelle,
// cette chaine fait desordre dans l'historique.
//
// Regle de prudence : si la chaine ne ressemble pas a ce qu'on attend, on la
// rend inchangee. Mieux vaut un titre brut qu'un titre faux ou ampute.

/** Mots dont la casse ne suit pas la regle generale (premiere lettre en majuscule). */
const CASSE_SPECIALE                         = {
  IPHONE: 'iPhone',
  IPAD: 'iPad',
  IPOD: 'iPod',
  MACBOOK: 'MacBook',
  IMAC: 'iMac',
  MAC: 'Mac',
  WATCH: 'Watch',
  SE: 'SE',
  XS: 'XS',
  XR: 'XR',
  MINI: 'mini',
  TV: 'TV',
};

/** Un code interne : quatre a six majuscules/chiffres sans espace, type NAJP, TTNM. */
const CODE_INTERNE = /^[A-Z0-9]{4,6}$/;

/** Capacite : 256GB, 1TB, 512 GB... */
const CAPACITE = /^(\d+)\s*(GB|TB|MB)$/i;

function motEnCasseLisible(mot        )         {
  const cle = mot.toUpperCase();
  if (CASSE_SPECIALE[cle]) return CASSE_SPECIALE[cle];
  return cle.charAt(0) + cle.slice(1).toLowerCase();
}

function formaterCapacite(valeur        , unite        )         {
  // Le francais dit « Go » et « To », pas « GB » et « TB ».
  const suffixe = unite.toUpperCase() === 'TB' ? 'To' : unite.toUpperCase() === 'MB' ? 'Mo' : 'Go';
  return `${valeur} ${suffixe}`;
}

/**
 * Compose un titre lisible a partir du modele brut renvoye par le fournisseur.
 * Rend la chaine d'origine si elle ne se laisse pas analyser.
 */
function formatDeviceModel(brut                           )         {
  if (!brut) return '';
  const chaine = brut.trim();
  if (!chaine) return '';
  // Nouveau format de Sickw, sans virgule : « IPHONE 17 PRO MAX DBLUE 256GB-CAF »
  // (modèle, code couleur, capacité, code région).
  const espaces = decrireFormatEspaces(chaine);
  if (espaces) return `${espaces.nom} — ${formaterCapacite(espaces.capacite.valeur, espaces.capacite.unite)}`;

  if (!chaine.includes(',')) {
    // Pas de structure a exploiter : on se contente de la casse.
    return chaine.split(/\s+/).map(motEnCasseLisible).join(' ');
  }

  const morceaux = chaine.split(',').map(m => m.trim()).filter(Boolean);
  if (morceaux.length === 0) return chaine;

  // Le modele est toujours le premier morceau.
  const modele = morceaux[0].split(/\s+/).map(motEnCasseLisible).join(' ');

  let capacite = '';
  for (const morceau of morceaux.slice(1)) {
    const m = morceau.match(CAPACITE);
    if (m) {
      capacite = formaterCapacite(m[1], m[2]);
      break;
    }
  }

  // La couleur precede un code interne : "DESERT TTNM" -> "Desert".
  //
  // On ne peut pas reconnaitre le code a sa seule forme : "DESERT", "SPACE" et
  // "BLACK" ressemblent autant a un code que "TTNM". La regularite exploitable
  // est sa POSITION -- il ferme le morceau.
  let couleur = '';
  for (const [rang, morceau] of morceaux.slice(1).entries()) {
    if (CAPACITE.test(morceau)) continue;
    const mots = morceau.split(/\s+/);

    if (mots.length === 1) {
      // Un morceau reduit a un seul jeton est un code region, pas une couleur.
      if (CODE_INTERNE.test(mots[0])) continue;
      // Les codes region courts (NA, ROW, LLA) suivent directement le modele.
      if (rang === 0 && mots[0].length <= 3) continue;
    } else if (CODE_INTERNE.test(mots[mots.length - 1])) {
      mots.pop();
    }

    if (mots.length > 0) {
      couleur = mots.map(motEnCasseLisible).join(' ');
      break;
    }
  }

  const details = [capacite, couleur].filter(Boolean).join(' · ');
  return details ? `${modele} — ${details}` : modele;
}

/**
 * Découpe le modèle brut du fournisseur en ses deux champs utiles au stock :
 * le nom du modèle (« iPhone 16 Pro ») et la capacité en Go (256), pour
 * préremplir l'ajout au stock depuis un rapport. Même règle de prudence que
 * `formatDeviceModel` : sans capacité reconnaissable, `capaciteGo` vaut null.
 */
function parseDeviceModel(brut                           )                                                {
  const chaine = (brut ?? '').trim();
  if (!chaine) return { modele: '', capaciteGo: null };
  const morceaux = chaine.split(',').map(m => m.trim()).filter(Boolean);
  const modele = morceaux[0].split(/\s+/).map(motEnCasseLisible).join(' ');

  let capaciteGo                = null;
  for (const morceau of morceaux.slice(1)) {
    const m = morceau.match(CAPACITE);
    if (!m) continue;
    const n = parseInt(m[1], 10);
    const unite = m[2].toUpperCase();
    capaciteGo = unite === 'TB' ? n * 1024 : unite === 'MB' ? null : n;
    break;
  }
  return { modele, capaciteGo };
}

// ---------------------------------------------------------------------------
// Description structurée d'un appareil, pour la carte « Appareil » du rapport.

/** Capacité lue dans le libellé (unité d'origine : GB, TB ou MB). */



                           


                                 

                                                                     



// Codes couleur de Sickw -> clé de traduction (report.couleurs). Un code absent
// de cette table n'est jamais affiché : mieux vaut « Non disponible » qu'un
// code illisible ou une couleur devinée.
const COULEURS_APPAREIL                         = {
  DBLUE: 'deepBlue',
  CORANGE: 'cosmicOrange',
  SILVER: 'silver',
  GOLD: 'gold',
  WHT: 'white',
  WHITE: 'white',
  BLK: 'black',
  BLACK: 'black',
  BLU: 'blue',
  BLUE: 'blue',
  GRN: 'green',
  GREEN: 'green',
  PNK: 'pink',
  PINK: 'pink',
  YLW: 'yellow',
  YELLOW: 'yellow',
  RED: 'red',
  PRP: 'purple',
  PURPLE: 'purple',
  MIDNIGHT: 'midnight',
  STARLIGHT: 'starlight',
};

/** Clé de traduction d'une couleur connue (« WHT », « DBLUE », « Silver »), sinon undefined. */
function cleCouleurAppareil(code                           )                     {
  return COULEURS_APPAREIL[(code ?? '').trim().toUpperCase()];
}

const FORMAT_ESPACES = /^(IPHONE\s+.+?)\s+([A-Z]{3,})\s+(\d+)\s*(GB|TB)(?:-([A-Z]{2,5}))?$/i;

function decrireFormatEspaces(chaine        )                                                                       {
  const m = chaine.match(FORMAT_ESPACES);
  if (!m) return null;
  return {
    nom: m[1].split(/\s+/).map(motEnCasseLisible).join(' '),
    capacite: { valeur: m[3], unite: m[4].toUpperCase()                },
    couleurCle: cleCouleurAppareil(m[2]),
  };
}

// « iPhone 12 64GB Blue [A2402] [iPhone13,2] » : la virgule est dans l'identifiant, pas
// un séparateur (elle donnait le nom « iPhone 12 64gb Blue [a2402] [iphone13 »).
const FORMAT_CROCHETS = /^(IPHONE\s+.+?)\s+(\d+)\s*(GB|TB)\s+([^[]*?)\s*\[/i;

const DEBUT_APPAREIL = /^(IPHONE|IPAD|IPOD|MACBOOK|IMAC|MAC|APPLE WATCH|WATCH)\b/i;

/**
 * Lit le libellé de modèle d'un iPhone ou d'un iPad, dans l'un des deux formats
 * de Sickw. Rend null quand rien d'exploitable n'y figure : l'appelant affiche
 * alors le texte d'origine.
 */
function decrireAppareil(brut                           )                             {
  const chaine = (brut ?? '').trim();
  if (!chaine) return null;

  const espaces = decrireFormatEspaces(chaine);
  if (espaces) return { nom: espaces.nom, capacite: espaces.capacite, couleurCle: espaces.couleurCle };

  const crochets = chaine.match(FORMAT_CROCHETS);
  if (crochets) {
    return {
      nom: crochets[1].split(/\s+/).map(motEnCasseLisible).join(' '),
      capacite: { valeur: crochets[2], unite: crochets[3].toUpperCase()                },
      couleurCle: cleCouleurAppareil(crochets[4]),
    };
  }

  if (!chaine.includes(',')) return null;
  const morceaux = chaine.split(',').map(m => m.trim()).filter(Boolean);
  // Le code région précède parfois le modèle (« VIN,IPHONE XS MAX,NA,512GB,GOLD »).
  const nomBrut = morceaux.find(m => DEBUT_APPAREIL.test(m));
  if (!nomBrut) return null;

  const description                      = { nom: nomBrut.split(/\s+/).map(motEnCasseLisible).join(' ') };
  for (const morceau of morceaux) {
    const c = morceau.match(CAPACITE);
    if (c && !description.capacite) description.capacite = { valeur: c[1], unite: c[2].toUpperCase()                       };
  }

  // Couleur : un morceau qui est un code connu, ou un nom suivi d'un code interne.
  for (const morceau of morceaux) {
    if (morceau === nomBrut || CAPACITE.test(morceau)) continue;
    const cle = cleCouleurAppareil(morceau);
    if (cle) {
      description.couleurCle = cle;
      break;
    }
  }
  if (!description.couleurCle) {
    const formate = formatDeviceModel(chaine);
    const couleur = formate.split(' · ')[1];
    if (couleur) description.couleur = couleur;
  }
  return description;
}

/** « 256GB » ou « 256 Go » -> « 256 Go » en français, « 256 GB » ailleurs. Le reste est rendu tel quel. */
function capaciteLisible(valeur                           , langue        )                     {
  const v = (valeur ?? '').trim();
  if (!v) return undefined;
  const m = v.match(/^(\d+)\s*(GB|GO|TB|TO|MB|MO)$/i);
  if (!m) return v;
  const unite = m[2].toUpperCase();
  const code = unite === 'TB' || unite === 'TO' ? 'TB' : unite === 'MB' || unite === 'MO' ? 'MB' : 'GB';
  if (langue === 'fr') return `${m[1]} ${code === 'TB' ? 'To' : code === 'MB' ? 'Mo' : 'Go'}`;
  return `${m[1]} ${code}`;
}

// Image du dos de l'iPhone affichée en tête du rapport (25 nov. 2026).
//
// Les images sont des rendus réalistes faits pour PhoneScore (sans logo Apple),
// un par modèle et par couleur. Ce module lit le modèle et la couleur dans le
// rapport et rend la clé de l'image : « iphone-15-pro/titane-naturel ». Le
// Pro Max a le même dos que le Pro, le Plus le même que le modèle de base.
//
// Règle : jamais une autre couleur que celle du rapport. Sans couleur reconnue,
// ou sans image pour cette combinaison, l'appelant affiche une silhouette neutre.
// Pur (aucune dépendance React Native) : testé avec le runner natif de Node.

/** « iPhone 17 Pro Max » -> « iphone-17-pro » ; « iPhone 16 Plus » -> « iphone-16 ». */
function familleIphone(modele                           )                {
  const m = (modele ?? '').toUpperCase().match(/IPHONE\s+(\d{1,2}E?|XS|XR|X|SE|AIR|DUO)\b(?:\s+(PRO))?/);
  if (!m) return null;
  const base = m[1].toLowerCase();
  return `iphone-${base}${m[2] ? '-pro' : ''}`;
}

// Codes et noms de couleur de Sickw -> couleur de l'image. Les plus précis
// d'abord (« WHITE TTNM » avant « WHITE »).
const COULEURS                     = [
  [/\bNAT(URAL)?\s*(TTNM|TITANIUM)\b/, 'titane-naturel'],
  [/\bDESERT(\s*(TTNM|TITANIUM))?\b/, 'titane-desert'],
  [/\bWHITE\s*(TTNM|TITANIUM)\b/, 'titane-blanc'],
  [/\bBLACK\s*(TTNM|TITANIUM)\b/, 'titane-noir'],
  [/\bBLUE\s*(TTNM|TITANIUM)\b/, 'titane-bleu'],
  [/\b(LVNDR|LAVENDER)\b/, 'lavande'],
  [/\b(SAGE)\b/, 'sauge'],
  [/\b(TEAL|TEL)\b/, 'sarcelle'],
  [/\b(BUR|BURGUNDY)\b/, 'bordeaux'],
  [/\b(GLACIER|GLCR|GLA)\b/, 'glacier'],
  [/\b(NSKY|NIGHT\s*SKY)\b/, 'ciel-nocturne'],
  [/\bCORAL\b/, 'corail'],
  [/\bROSE\s*GOLD\b/, 'or-rose'],
  [/\bMIDNIGHT\s*GREEN\b/, 'vert'],
  [/\b(CORANGE|COSMIC\s*ORANGE|ORN|ORG|ORANGE)\b/, 'orange'],
  [/\b(DBLUE|DEEP\s*BLUE)\b/, 'bleu-profond'],
  [/\b(UMRN|ULTRAMARINE)\b/, 'outremer'],
  [/\bPACIFIC\s*BLUE\b|\bPACIFICBLUE\b/, 'bleu-pacifique'],
  [/\bSIERRA\s*BLUE\b/, 'bleu-sierra'],
  [/\bDEEP\s*PURPLE\b/, 'violet-intense'],
  [/\bSPACE\s*(BLACK|GRAY|GREY)\b/, 'noir-sideral'],
  [/\bGRAPHITE\b/, 'graphite'],
  [/\bMIDNIGHT\b/, 'minuit'],
  [/\bSTARLIGHT\b/, 'lumiere-stellaire'],
  [/\b(SOFT\s*PINK|PINK|PNK)\b/, 'rose'],
  [/\b(SLV|SILVER)\b/, 'argent'],
  [/\b(GOLD|GLD)\b/, 'or'],
  [/\b(WHITE|WHT)\b/, 'blanc'],
  [/\b(BLACK|BLK)\b/, 'noir'],
  [/\b(BLUE|BLU)\b/, 'bleu'],
  [/\b(GREEN|GRN)\b/, 'vert'],
  [/\b(PURPLE|PRP)\b/, 'violet'],
  [/\b(YELLOW|YLW)\b/, 'jaune'],
  [/\b(RED|PRODUCT\s*RED)\b/, 'rouge'],
  [/\b(GRAY|GREY|GRY)\b/, 'noir-sideral'],
];

/** Couleur lue dans le champ couleur du rapport, sinon dans le libellé du modèle. */
function couleurVisuelle(couleur                           , modele                           )                {
  for (const source of [couleur, modele]) {
    const texte = (source ?? '').toUpperCase().replace(/[_,]/g, ' ');
    if (!texte.trim()) continue;
    const trouve = COULEURS.find(([motif]) => motif.test(texte));
    if (trouve) return trouve[1];
  }
  return null;
}

// Nom court donné par le fournisseur -> la seule teinte de ce nom dans la famille
// (un 17 Pro « BLUE » ne peut être que bleu profond).
const NOM_COURT                                         = {
  'iphone-x': { noir: 'noir-sideral', blanc: 'argent' },
  'iphone-xs': { noir: 'noir-sideral', blanc: 'argent' },
  'iphone-11-pro': { noir: 'noir-sideral', blanc: 'argent' },
  'iphone-12-pro': { bleu: 'bleu-pacifique', noir: 'graphite', 'noir-sideral': 'graphite', blanc: 'argent' },
  'iphone-13': { noir: 'minuit', blanc: 'lumiere-stellaire' },
  'iphone-13-pro': { bleu: 'bleu-sierra', noir: 'graphite', 'noir-sideral': 'graphite', blanc: 'argent' },
  'iphone-14': { noir: 'minuit', blanc: 'lumiere-stellaire' },
  'iphone-14-pro': { noir: 'noir-sideral', violet: 'violet-intense', blanc: 'argent' },
  'iphone-15-pro': { noir: 'titane-noir', blanc: 'titane-blanc', bleu: 'titane-bleu' },
  'iphone-16': { bleu: 'outremer' },
  'iphone-16-pro': { noir: 'titane-noir', blanc: 'titane-blanc', or: 'titane-desert' },
  'iphone-17': { violet: 'lavande', vert: 'sauge' },
  'iphone-17-pro': { bleu: 'bleu-profond', blanc: 'argent' },
  'iphone-18-pro': { rouge: 'bordeaux', bleu: 'glacier', blanc: 'argent' },
};

/** Clé de l'image du dos (« iphone-17-pro/orange »), ou null si modèle ou couleur inconnus. */
function cleVisuelle(report                                                  , nomLisible                )                {
  const famille = familleIphone(nomLisible) ?? familleIphone(report.model);
  const couleur = couleurVisuelle(report.color, report.model);
  return famille && couleur ? `${famille}/${NOM_COURT[famille]?.[couleur] ?? couleur}` : null;
}

// Teinte de la silhouette quand l'image du modèle n'existe pas encore (pastilles
// des articles Wikipédia de chaque modèle, 3 déc. 2026).
const TEINTES                         = {
  noir: '#3C4042', blanc: '#FAFAFA', argent: '#F0F2F2', or: '#FAE7CF', 'or-rose': '#ECC6C1', rose: '#FADDD7',
  bleu: '#A3B6C7', vert: '#CFD9C9', violet: '#D1CDDA', jaune: '#FFE681', rouge: '#BF0013', corail: '#FF6E5A',
  'noir-sideral': '#403E3D', graphite: '#54524F', minuit: '#232A31', 'lumiere-stellaire': '#FAF6F2',
  'violet-intense': '#594F63', 'bleu-pacifique': '#2D4E5C', 'bleu-sierra': '#A7C1D9', outremer: '#9AADF6',
  'bleu-profond': '#32374A', orange: '#F77E2D', 'titane-naturel': '#C2BCB2', 'titane-desert': '#BFA48F',
  'titane-blanc': '#F2F1ED', 'titane-noir': '#3C3C3D', 'titane-bleu': '#3D4555', lavande: '#DFCEEA',
  sauge: '#A9B689', sarcelle: '#B0D4D2', bordeaux: '#4D1821', glacier: '#E8F2FF', 'ciel-nocturne': '#3C4042',
  'iphone-11/vert': '#AEE1CD', 'iphone-11-pro/vert': '#4E5851', 'iphone-15/bleu': '#D5DDE0',
  'iphone-15/jaune': '#ECE6C6', 'iphone-15/rose': '#EBD0D2', 'iphone-16/rose': '#F2ADDA',
  'iphone-17/bleu': '#96AED1', 'iphone-17e/rose': '#FCE7E6', 'iphone-air/bleu': '#D3E9F7',
  'iphone-air/or': '#FFFAF4', 'iphone-air/noir': '#262631',
};

/** Teinte réelle (« #594F63 ») d'une clé « famille/couleur », ou null si inconnue. */
function teinteAppareil(cle               )                {
  return cle ? TEINTES[cle] ?? TEINTES[cle.split('/')[1]] ?? null : null;
}

const IMAGES = {
  "iphone-15-pro/titane-naturel": "iphone-15-pro-titane-naturel.jpg?v=6b9fd260",
  "iphone-13/rose": "iphone-13-rose.jpg?v=310af590",
  "iphone-17-pro/orange": "iphone-17-pro-orange.jpg?v=694cf5cd",
  "iphone-13-pro/graphite": "iphone-13-pro-graphite.jpg?v=cee11a8d",
  "iphone-12/bleu": "iphone-12-bleu.jpg?v=882906bc",
  "iphone-17-pro/argent": "iphone-17-pro-argent.jpg?v=53236320",
  "iphone-xr/bleu": "iphone-xr-bleu.jpg?v=99e23b38",
  "iphone-13/minuit": "iphone-13-minuit.jpg?v=399443b8",
  "iphone-17-pro/bleu-profond": "iphone-17-pro-bleu-profond.jpg?v=bc44753d",
  "iphone-16-pro/titane-desert": "iphone-16-pro-titane-desert.jpg?v=0fe619f2",
  "iphone-12-pro/graphite": "iphone-12-pro-graphite.jpg?v=86245989",
  "iphone-xs/or": "iphone-xs-or.jpg?v=420dc152",
  "iphone-14/lumiere-stellaire": "iphone-14-lumiere-stellaire.jpg?v=a548db46",
  "iphone-11/noir": "iphone-11-noir.jpg?v=43623271",
  "iphone-11/blanc": "iphone-11-blanc.jpg?v=32143147",
  "iphone-11/violet": "iphone-11-violet.jpg?v=e5b709d4",
  "iphone-11/jaune": "iphone-11-jaune.jpg?v=b11f181f",
  "iphone-11/vert": "iphone-11-vert.jpg?v=0c84c7ef",
  "iphone-11/rouge": "iphone-11-rouge.jpg?v=ab820d2b",
  "iphone-11-pro/argent": "iphone-11-pro-argent.jpg?v=1eb6bcc1",
  "iphone-11-pro/noir-sideral": "iphone-11-pro-noir-sideral.jpg?v=6000c00e",
  "iphone-11-pro/or": "iphone-11-pro-or.jpg?v=19e216a1",
  "iphone-11-pro/vert": "iphone-11-pro-vert.jpg?v=2279b17f",
  "iphone-14-pro/violet-intense": "iphone-14-pro-violet-intense.jpg?v=80aaca92",
  "iphone-14-pro/or": "iphone-14-pro-or.jpg?v=e918e06a",
  "iphone-14-pro/argent": "iphone-14-pro-argent.jpg?v=13806f26",
  "iphone-14-pro/noir-sideral": "iphone-14-pro-noir-sideral.jpg?v=b301ee5b",
  "iphone-15/rose": "iphone-15-rose.jpg?v=f6168cda",
  "iphone-15/bleu": "iphone-15-bleu.jpg?v=84474944",
  "iphone-15/jaune": "iphone-15-jaune.jpg?v=0289d4f5",
  "iphone-15/vert": "iphone-15-vert.jpg?v=a21f1d3b",
  "iphone-15/noir": "iphone-15-noir.jpg?v=c8298816",
  "iphone-18-pro/bordeaux": "iphone-18-pro-bordeaux.jpg?v=b6fc039f",
  "iphone-18-pro/glacier": "iphone-18-pro-glacier.jpg?v=e42fd48e",
  "iphone-18-pro/argent": "iphone-18-pro-argent.jpg?v=44d38523",
  "iphone-18-pro/noir": "iphone-18-pro-noir.jpg?v=c3f7626a",
  "iphone-xr/noir": "iphone-xr-noir.jpg?v=04ac4936",
  "iphone-xr/blanc": "iphone-xr-blanc.jpg?v=c6364ed6",
  "iphone-xr/jaune": "iphone-xr-jaune.jpg?v=4baaab01",
  "iphone-xr/corail": "iphone-xr-corail.jpg?v=58dc64fd",
  "iphone-xr/rouge": "iphone-xr-rouge.jpg?v=31a427c1",
  "iphone-xs/argent": "iphone-xs-argent.jpg?v=d4323b5d",
  "iphone-xs/noir-sideral": "iphone-xs-noir-sideral.jpg?v=2a1e26ff",
  "iphone-x/argent": "iphone-x-argent.jpg?v=ee56510e",
  "iphone-x/noir-sideral": "iphone-x-noir-sideral.jpg?v=2a1e26ff",
  "iphone-12/noir": "iphone-12-noir.jpg?v=15dd5f5b",
  "iphone-12/blanc": "iphone-12-blanc.jpg?v=7c035298",
  "iphone-12/rouge": "iphone-12-rouge.jpg?v=bc8ed038",
  "iphone-12/vert": "iphone-12-vert.jpg?v=d4cfc266",
  "iphone-12/violet": "iphone-12-violet.jpg?v=85b1b78d",
  "iphone-12-pro/argent": "iphone-12-pro-argent.jpg?v=55face24",
  "iphone-12-pro/or": "iphone-12-pro-or.jpg?v=78284567",
  "iphone-12-pro/bleu-pacifique": "iphone-12-pro-bleu-pacifique.jpg?v=3e081b6c",
  "iphone-13/bleu": "iphone-13-bleu.jpg?v=0b99b055",
  "iphone-13/vert": "iphone-13-vert.jpg?v=b56b95cb",
  "iphone-13/rouge": "iphone-13-rouge.jpg?v=aaa604f1",
  "iphone-13/lumiere-stellaire": "iphone-13-lumiere-stellaire.jpg?v=d06f37df",
  "iphone-13-pro/bleu-sierra": "iphone-13-pro-bleu-sierra.jpg?v=b3d10046",
  "iphone-13-pro/or": "iphone-13-pro-or.jpg?v=cdd4c555",
  "iphone-13-pro/argent": "iphone-13-pro-argent.jpg?v=0bf0d412",
  "iphone-13-pro/vert": "iphone-13-pro-vert.jpg?v=c1e2e52a",
  "iphone-14/bleu": "iphone-14-bleu.jpg?v=07639015",
  "iphone-14/violet": "iphone-14-violet.jpg?v=b0838aa0",
  "iphone-14/minuit": "iphone-14-minuit.jpg?v=bc3201b4",
  "iphone-14/jaune": "iphone-14-jaune.jpg?v=da50b1e8",
  "iphone-14/rouge": "iphone-14-rouge.jpg?v=c1ce7860",
  "iphone-15-pro/titane-bleu": "iphone-15-pro-titane-bleu.jpg?v=ba09bed9",
  "iphone-15-pro/titane-blanc": "iphone-15-pro-titane-blanc.jpg?v=1c4a67a0",
  "iphone-15-pro/titane-noir": "iphone-15-pro-titane-noir.jpg?v=f17a1d1f",
  "iphone-16-pro/titane-naturel": "iphone-16-pro-titane-naturel.jpg?v=1aafcacc",
  "iphone-16-pro/titane-blanc": "iphone-16-pro-titane-blanc.jpg?v=6a616f95",
  "iphone-16-pro/titane-noir": "iphone-16-pro-titane-noir.jpg?v=9e78c78b",
  "iphone-16/outremer": "iphone-16-outremer.jpg?v=de61be31",
  "iphone-16/sarcelle": "iphone-16-sarcelle.jpg?v=fb5c2bed",
  "iphone-16/rose": "iphone-16-rose.jpg?v=224a98eb",
  "iphone-16/blanc": "iphone-16-blanc.jpg?v=8746f5b5",
  "iphone-16/noir": "iphone-16-noir.jpg?v=eb06760e",
  "iphone-17/lavande": "iphone-17-lavande.jpg?v=6936f4e2",
  "iphone-17/sauge": "iphone-17-sauge.jpg?v=d58cee17",
  "iphone-17/bleu": "iphone-17-bleu.jpg?v=838ebf1d",
  "iphone-17/blanc": "iphone-17-blanc.jpg?v=8746f5b5",
  "iphone-17/noir": "iphone-17-noir.jpg?v=eb06760e",
  "iphone-16e/blanc": "iphone-16e-blanc.jpg?v=1ce14639",
  "iphone-16e/noir": "iphone-16e-noir.jpg?v=a8cf798a",
  "iphone-17e/rose": "iphone-17e-rose.jpg?v=e0ae5c64",
  "iphone-17e/blanc": "iphone-17e-blanc.jpg?v=823097a7",
  "iphone-17e/noir": "iphone-17e-noir.jpg?v=0eca2aa4",
  "iphone-air/noir": "iphone-air-noir.jpg?v=42a87efc",
  "iphone-air/bleu": "iphone-air-bleu.jpg?v=4c489a9e",
  "iphone-air/or": "iphone-air-or.jpg?v=4ec97136",
  "iphone-air/blanc": "iphone-air-blanc.jpg?v=7ad0969f"
};
const NOMS_COULEURS = {
  "fr": {
    "deepBlue": "Bleu profond",
    "cosmicOrange": "Orange cosmique",
    "silver": "Argent",
    "gold": "Or",
    "white": "Blanc",
    "black": "Noir",
    "blue": "Bleu",
    "green": "Vert",
    "pink": "Rose",
    "yellow": "Jaune",
    "red": "Rouge",
    "purple": "Violet",
    "midnight": "Minuit",
    "starlight": "Lumière stellaire",
    "lavande": "Lavande",
    "sauge": "Sauge",
    "sarcelle": "Sarcelle",
    "bordeaux": "Bordeaux",
    "glacier": "Glacier",
    "ciel-nocturne": "Ciel nocturne",
    "corail": "Corail",
    "or-rose": "Or rose",
    "titane-naturel": "Titane naturel",
    "titane-desert": "Titane désert",
    "titane-blanc": "Titane blanc",
    "titane-noir": "Titane noir",
    "titane-bleu": "Titane bleu",
    "orange": "Orange cosmique",
    "bleu-profond": "Bleu profond",
    "outremer": "Outremer",
    "bleu-pacifique": "Bleu Pacifique",
    "bleu-sierra": "Bleu alpin",
    "violet-intense": "Violet intense",
    "noir-sideral": "Noir sidéral",
    "graphite": "Graphite",
    "minuit": "Minuit",
    "lumiere-stellaire": "Lumière stellaire",
    "rose": "Rose",
    "argent": "Argent",
    "or": "Or",
    "blanc": "Blanc",
    "noir": "Noir",
    "bleu": "Bleu",
    "vert": "Vert",
    "violet": "Violet",
    "jaune": "Jaune",
    "rouge": "Rouge"
  },
  "en": {
    "deepBlue": "Deep Blue",
    "cosmicOrange": "Cosmic Orange",
    "silver": "Silver",
    "gold": "Gold",
    "white": "White",
    "black": "Black",
    "blue": "Blue",
    "green": "Green",
    "pink": "Pink",
    "yellow": "Yellow",
    "red": "Red",
    "purple": "Purple",
    "midnight": "Midnight",
    "starlight": "Starlight",
    "lavande": "Lavender",
    "sauge": "Sage",
    "sarcelle": "Teal",
    "bordeaux": "Burgundy",
    "glacier": "Glacier",
    "ciel-nocturne": "Night Sky",
    "corail": "Coral",
    "or-rose": "Rose Gold",
    "titane-naturel": "Natural Titanium",
    "titane-desert": "Desert Titanium",
    "titane-blanc": "White Titanium",
    "titane-noir": "Black Titanium",
    "titane-bleu": "Blue Titanium",
    "orange": "Cosmic Orange",
    "bleu-profond": "Deep Blue",
    "outremer": "Ultramarine",
    "bleu-pacifique": "Pacific Blue",
    "bleu-sierra": "Sierra Blue",
    "violet-intense": "Deep Purple",
    "noir-sideral": "Space Black",
    "graphite": "Graphite",
    "minuit": "Midnight",
    "lumiere-stellaire": "Starlight",
    "rose": "Pink",
    "argent": "Silver",
    "or": "Gold",
    "blanc": "White",
    "noir": "Black",
    "bleu": "Blue",
    "vert": "Green",
    "violet": "Purple",
    "jaune": "Yellow",
    "rouge": "Red"
  }
};

/** { nom, couleur, capacite, image, teinte } ; image et teinte valent null si inconnues. */
return function (r, langue) {
  const desc = decrireAppareil(r.model);
  const cle = cleVisuelle(r, desc ? desc.nom : r.model);
  const cleNom = cleCouleurAppareil(r.color) ?? (desc && desc.couleurCle) ?? couleurVisuelle(r.color, r.model);
  return {
    nom: (desc && desc.nom) || r.model || 'iPhone',
    couleur: (cleNom && NOMS_COULEURS[langue === 'en' ? 'en' : 'fr'][cleNom]) || r.color || (desc && desc.couleur) || '',
    capacite: capaciteLisible(r.capacity, langue)
      ?? (desc && desc.capacite ? capaciteLisible(desc.capacite.valeur + desc.capacite.unite, langue) : '') ?? '',
    image: cle && IMAGES[cle] ? '/img/appareils/' + IMAGES[cle] : null,
    teinte: teinteAppareil(cle),
  };
};
})();
// Pour functions/r/[id].js, qui importe ce fichier comme module.
globalThis.VISUEL_APPAREIL = VISUEL_APPAREIL;
