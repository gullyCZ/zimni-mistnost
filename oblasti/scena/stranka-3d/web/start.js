/* nejdřív se načte fyzikální knihovna Rapier (je uložená přímo ve stránce) a modely z GLB, pak teprve místnost */
import RAPIER from '@dimforge/rapier3d-compat';
import {nactiModely} from './modely.js';
const modely=nactiModely().then(()=>true,e=>{console.error(e);const c=document.querySelector('#chyba');c.textContent='Modely se nepodařilo načíst. Stránku otevři z webu, po stažení z disku nefunguje.';c.hidden=false;return false});      // hláška se ukáže na načítací obrazovce místo půllitru
Promise.all([RAPIER.init(),modely]).then(([,jsou])=>{if(jsou)return import('./main.js')});
