import { makeIsland } from '../kit.js';
import { createCreatorStudio } from './creatorStudio.js';
import { createCitationLibrary } from './citationLibrary.js';
import { createOriginalityDesk } from './originalityDesk.js';
import { createLegalKiosk } from './legalKiosk.js';
export function createCopyrightIsland() { return makeIsland('rights-copyright-island',[createCreatorStudio,createCitationLibrary,createOriginalityDesk,createLegalKiosk], '#DFD4F2'); }
