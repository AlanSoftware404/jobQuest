// ============================================================
// Icônes 12×12 de l'interface (palette laiton / bois / métal).
// Même principe que les sprites : 1 lettre = 1 couleur, '.' = transparent.
// ============================================================

const IC = {
  o: '#0a0807', // contour
  y: '#e6c47a', Y: '#b08a4a', z: '#5e4626', // laiton, du clair au sombre
  m: '#c8ccd4', M: '#7a808e', n: '#4a4d58', // métal
  w: '#a6692f', W: '#644932', // bois
  r: '#c0442e', R: '#6e1a10', // rouge
  g: '#9c8c36', G: '#5a5422', // herbe sèche, olive
  b: '#3a7fc0', // bleu
  l: '#d8c8a2', L: '#8a7a5e', // toile de lin
  c: '#b0603a', C: '#6a3420', // terre cuite
};

// Teintes : on remplace les couleurs du métal (m, M) ou du bois (w, W) d'une icône
const TINTS = {
  flint: { m: '#a09a8c', M: '#5e584e' },
  copper: { m: '#e8955a', M: '#9a4e24' },
  bronze: { m: '#dcb062', M: '#8e6a2a' },
  iron: { m: '#c8ccd4', M: '#7a808e' },
  silver: { m: '#f2f6fc', M: '#9eacc2' },
  birch: { w: '#d8d0c0', W: '#7e786c' }, // bûche de bouleau : écorce claire
  amber: { y: '#f2b440', Y: '#c27a1e', z: '#7a4410' },
  hot: { r: '#e8c84a', y: '#fff2b0' }, // flamme blanche (Ferveur)
};

// Remonte une grille de 2 lignes (les dessins d'origine étaient calés en haut)
const center = (rows) => rows.map((r, i, a) => a[(i + 10) % 12]);

export const ICONS = {
  corner: ['ooooooooooo.', 'oyyyyyyyyyyo', 'oyYYYYYYYYzo', 'oyYoooooooo.', 'oyYorRo.....', 'oyYoRro.....', 'oyYoooo.....', 'oyYo........', 'oyYo........', 'oyYo........', 'oyzo........', '.oo.........'],

  // Bûcheron
  axe: center(['......ooo...', '.....oMmmo..', '....oMmmmmo.', '...owoMmmmo.', '..owo.oMmo..', '.owo...oo...', 'owo.........', 'oo..........', '............', '............', '............', '............']),
  axe2: center(['.....oooo...', '....oMmmmo..', '...oMmmmmmo.', '..owoMmmmmo.', '.owo.oMmmo..', 'owo...ooo...', 'oo..........', '............', '............', '............', '............', '............']),
  saw: ['............', '............', 'ooooooooooo.', 'oWWWWWWWWWo.', 'oWmmmmmmmmmo', 'oo.mMmMmMmMo', '...oooooooo.', '............', '............', '............', '............', '............'],

  // Paysan
  sickle: ['............', '.....oooo...', '....oMmmmo..', '...oMoooomo.', '...oMo...omo', '...oMo....oo', '...oMo......', '....oMo.....', '.....oMoo...', '.....owwo...', '....owwo....', '....ooo.....'],
  scythe: ['............', '..ooooooo...', '.oMmmmmmmo..', 'oMoooooooMo.', 'oo..ow...oo.', '....ow......', '...ow.......', '...ow.......', '..ow........', '..ow........', '.ow.........', '.oo.........'],
  quern: ['............', '.....oo.....', '.....ow.....', '..ooooWooo..', '.omMMMMMMno.', '.onnnnnnnno.', '..oooooooo..', '.omMMMMMMno.', '.oMnnnnnnno.', '.onnnnnnnno.', '..oooooooo..', '............'],

  // Pêcheur
  hook: ['......o.....', '......y.....', '......y.....', '.....oMo....', '......M.....', '......M.....', '..o...M.....', '.oMo..M.....', '..oM..M.....', '..oMmmMo....', '...oMMo.....', '....oo......'],
  rod: ['..........o.', '.........owo', '........owoy', '.......owo.y', '......owo..y', '.....owo...y', '....owo....y', '...owo....oro', '..owo.....oRo', '.owo.......o.', 'owo.........', 'oo..........'].map((r) => r.slice(0, 12)),
  trap: ['............', '.ooo........', 'oWwWooo.....', 'owWwWwWooo..', 'oWwWwWwWwWoo', 'owWwWwWwWwWo', 'oWwWwWwWwWoo', 'owWwWwWooo..', 'oWwWooo.....', '.ooo........', '............', '............'],

  // Mineur
  pick: ['..ooooooo...', '.oMmmmmmMo..', 'oMo.owo.oMo.', 'oo..owo..oo.', '...owo......', '...owo......', '..owo.......', '..owo.......', '.owo........', '.owo........', 'owo.........', 'oo..........'],
  pick2: ['.ooooooooo..', 'omMmmmmmMmo.', 'oMooyyyooMo.', 'oo..yWy..oo.', '...owo......', '...owo......', '..owo.......', '..owo.......', '.owo........', '.owo........', 'owo.........', 'oo..........'],
  crucible: ['............', '............', '..oooooooo..', '.oyyyYyyYyo.', '.occcccccCo.', '..occcccCo..', '..occcccCo..', '..occccCCo..', '...occcCo...', '...oooooo...', '............', '............'],

  // Ressources
  log: ['............', '............', '............', '..oooooooo..', '.oWwWWwWWoyo', '.owWWWwWWozo', '.oWWwWWWwoyo', '..oooooooo..', '............', '............', '............', '............'],
  plank: ['............', '............', '............', '............', 'oooooooooooo', 'oyyYyyyyYyyo', 'oYYYYzYYYYYo', 'oooooooooooo', 'oyyyyYyyyyYo', 'oYYzYYYYYzYo', 'oooooooooooo', '............'],
  sheaf: ['..o..o.o..o.', '.oyooyoyooyo', '.oyYoyYyoYyo', '..oyYyyYyYo.', '...oyYYyYo..', '...orRRRro..', '...ozYYzYo..', '..ozYzzYzzo.', '.ozYzYYzYzzo', '.ozozoozozo.', '..o.o..o.o..', '............'],
  flour: ['............', '.....oo.....', '....oRRo....', '.....oo.....', '....ollo....', '...olllLo...', '..ollllLLo..', '..olllllLo..', '..ollllLLo..', '..oLlllLLo..', '...oooooo...', '............'],
  fish: ['............', '............', '............', '...oooooo..o', '..ommmmmMoMo', '.omomMmMMMMo', '.ommmMMMMMoo', '..oMMMMMMoMo', '...oooooo..o', '............', '............', '............'],
  eel: ['............', '............', '.........oo.', '........ogGo', '...ooo..ogo.', '..ogggo.ogo.', '.ogGoogoogo.', 'oogo..oggo..', 'oggo...oo...', '.oo.........', '............', '............'],
  ore: ['............', '............', '....oooo....', '...onnnMo...', '..onyMnnMo..', '..oMnnnyMo..', '..onnMnnno..', '..oMynnMMo..', '...oMMMMo...', '....oooo....', '............', '............'],
  ingot: ['............', '............', '............', '............', '...oooooo...', '..oyyyyyYo..', '.oyYYYYYYzo.', '.oYYYYYYzzo.', '.oooooooooo.', '............', '............', '............'],
  coin: ['............', '...oooooo...', '..oyyyyyYo..', '.oyyYYYYyzo.', '.oyYyyyyYzo.', '.oyYyyyyYzo.', '.oyyYYYYzzo.', '..oYzzzzzo..', '...oooooo...', '............', '............', '............'],
  // Trouvailles du bûcheron
  resin: ['............', '.....oo.....', '....oyyo....', '...oyyyYo...', '...oyyYYo...', '..oyyyYYzo..', '..oyYYYzzo..', '..oyYYzzzo..', '...oYzzzo...', '....oooo....', '............', '............'],
  bark: ['............', '..oooooo....', '.ommmmmMo...', 'omMMMMMmMo..', 'omMoooomMo..', 'omo....oMo..', 'omo....omo..', 'omMooooMmo..', '.omMMMMmo...', '..oooooo....', '............', '............'],
  // Talents
  eye: ['............', '............', '...oooooo...', '..oyyyyyyo..', '.oyyooooyyo.', 'oyyoMmmMoyyo', 'oyyoMooMoyyo', '.oyyooooyyo.', '..oyyyyyyo..', '...oooooo...', '............', '............'],
  flame: ['.....o......', '....oro.....', '....oro..o..', '...orrro.oro', '..orryrro.ro', '..oryyyrorro', '.orryyyyrrro', '.oryyyyyyro.', '.oryyyyyyro.', '..oryyyyro..', '...oooooo...', '............'],
  wind: ['............', '......ooo...', '.....oM..o..', '.........o..', 'oooooooooo..', 'oMMMMMMMM...', '............', 'ooooooooooo.', 'oMMMMMMMMMMo', '..........o.', '.......ooo..', '............'],
  empty: Array(12).fill('............'),
};

/** Dessine une icône sur un canvas (taille = 12 × scale). */
export function drawIcon(cv, name, scale = 3, { silhouette = false } = {}) {
  // « axe@copper » : l'icône axe, métal recoloré en cuivre (une icône dessinée, autant de variantes que de teintes)
  const [base, tint] = String(name).split('@');
  const g = ICONS[base] ?? ICONS.empty;
  const pal = { ...IC, ...(TINTS[tint] ?? {}), ...(base === 'resin' ? TINTS.amber : {}) };
  cv.width = 12 * scale; cv.height = 12 * scale;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  g.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '.' && pal[c]) { ctx.fillStyle = silhouette ? (c === 'o' ? '#0a0807' : '#2a211a') : pal[c]; ctx.fillRect(x * scale, y * scale, scale, scale); }
  }));
}

/** Attachement Svelte : <canvas {@attach icon('axe')}></canvas> */
export const icon = (name, scale = 3, opts) => (cv) => drawIcon(cv, name, scale, opts);
