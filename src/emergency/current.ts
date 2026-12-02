import { getSettings } from '../settings';
import { detectCountry, emergencyNumber } from './numbers';

export function currentCountry(): string | null {
  const saved = getSettings().country;
  if (saved) return saved;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  return detectCountry(navigator.languages ?? [navigator.language], tz);
}

export function currentNumber(): { number: string; verified: boolean } {
  return emergencyNumber(currentCountry());
}
