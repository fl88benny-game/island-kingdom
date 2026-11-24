import { makeIsland } from '../kit.js';
import { createOpenMic } from './openMic.js';
import { createDebateBench } from './debateBench.js';
import { createNoHateShield } from './noHateShield.js';
import { createNoSpreadShredder } from './noSpreadShredder.js';
export function createFreeSpeechIsland() { return makeIsland('rights-speech-island',[createOpenMic,createDebateBench,createNoHateShield,createNoSpreadShredder], '#B5A2D6'); }
