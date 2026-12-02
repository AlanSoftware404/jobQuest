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
  empty: Array(12).fill('............'),
};

/** Dessine une icône sur un canvas (taille = 12 × scale). */
export function drawIcon(cv, name, scale = 3) {
  const g = ICONS[name] ?? ICONS.empty;
  cv.width = 12 * scale; cv.height = 12 * scale;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  g.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '.' && IC[c]) { ctx.fillStyle = IC[c]; ctx.fillRect(x * scale, y * scale, scale, scale); }
  }));
}

/** Attachement Svelte : <canvas {@attach icon('axe')}></canvas> */
export const icon = (name, scale = 3) => (cv) => drawIcon(cv, name, scale);
