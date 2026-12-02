import { anaphylaxis } from './anaphylaxis';
import { bleeding } from './bleeding';
import { burns } from './burns';
import { choking } from './choking';
import { cpr } from './cpr';
import { opioid } from './opioid';
import { recovery } from './recovery';
import { seizure } from './seizure';
import { stroke } from './stroke';
import type { Scenario, ScenarioId } from './types';

export type { L, Scenario, ScenarioId, Step } from './types';

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  cpr, recovery, choking, bleeding, burns, seizure, stroke, anaphylaxis, opioid,
};

/** In the order shown on the "what happened?" screen: most time-critical first. */
export const SCENARIO_IDS: readonly ScenarioId[] = [
  'cpr', 'choking', 'bleeding', 'recovery', 'stroke', 'anaphylaxis', 'seizure', 'burns', 'opioid',
];
