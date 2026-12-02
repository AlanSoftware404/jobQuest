// Les 4 scènes : build(t, vue) → Frame, lights(t), step(vue), impact(vue)
import * as bucheron from './bucheron.js';
import * as paysan from './paysan.js';
import * as pecheur from './pecheur.js';
import * as mineur from './mineur.js';

export { W, H } from '../decor.js';
// La lumière doit venir du même moteur que les scènes (mêmes numéros de matières) : on la réexporte ici
export { light, S } from '../engine.js';
export const SCENES = { bucheron, paysan, pecheur, mineur };

/**
 * État visuel d'une scène, hors réactif : temps écoulé dans le geste (ms), pose de départ (from),
 * particules, et tas affichés.
 */
export const newView = () => ({ ms: Infinity, start: null, from: null, embers: [], chips: [], leaves: [], dust: [], birds: [], stock: 0, by: 0, tier: 1, tree: null, landed: 0 });
