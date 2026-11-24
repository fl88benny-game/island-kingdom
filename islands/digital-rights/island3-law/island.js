import { makeIsland } from '../kit.js';
import { createGlobalCourt } from './globalCourt.js';
import { createHelpDesk } from './helpDesk.js';
import { createWatchtower } from './watchtower.js';
import { createTruthBell } from './truthBell.js';
export function createCyberLawIsland() { return makeIsland('rights-law-island',[createGlobalCourt,createHelpDesk,createWatchtower,createTruthBell], '#CCBBE6'); }
