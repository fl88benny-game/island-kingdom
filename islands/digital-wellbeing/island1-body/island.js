import { makeWellbeingIsland } from '../kit.js';
import { createPostureChair,createLookoutTelescope,createActiveBikeRack,createMoonHammock,createAlarmClock } from '../landmarks.js';
export const createBodyRestIsland=()=>makeWellbeingIsland('wellbeing-body-island',[createPostureChair,createLookoutTelescope,createActiveBikeRack,createMoonHammock,createAlarmClock]);
