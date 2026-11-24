import { makeIsland } from '../kit.js';
import { createCitizenPlaza } from './citizenPlaza.js';
import { createBalanceScale } from './balanceScale.js';
import { createFilterDome } from './filterDome.js';
import { createExitBeacon } from './exitBeacon.js';
export function createRightsFilterIsland() { return makeIsland('rights-filter-island',[createCitizenPlaza,createBalanceScale,createFilterDome,createExitBeacon], '#9E8AC2'); }
