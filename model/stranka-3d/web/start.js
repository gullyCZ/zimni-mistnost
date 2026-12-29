/* nejdřív se načte fyzikální knihovna Rapier (je uložená přímo ve stránce), pak teprve místnost */
import RAPIER from '@dimforge/rapier3d-compat';
RAPIER.init().then(()=>import('./main.js'));
