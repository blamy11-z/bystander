// Number to dial for a medical emergency (ambulance), per country.
// Source: Wikipedia, "List of emergency telephone numbers" (revision of 2026-10-16),
// which cites ITU-T E.129 and national authorities. Where a country runs a single
// number that dispatches ambulances (112, 911, 999…), that number is used;
// otherwise the dedicated ambulance number.
const RAW: Record<string, string> = {
  // Africa
  DZ: '14', AO: '112', BJ: '112', BI: '112', BW: '997', BF: '112', CM: '119', CV: '130', CF: '1220',
  CD: '112', DJ: '19', EG: '123', GQ: '115', ER: '114', SZ: '977', ET: '907', GA: '1300', GM: '116',
  GH: '112', GN: '18', GW: '119', CI: '185', LR: '911', KE: '112', LY: '193', LS: '121', MG: '124',
  MW: '998', ML: '15', MR: '101', MU: '114', YT: '15', MA: '15', MZ: '117', NE: '15', NG: '112',
  RE: '15', RW: '912', ST: '112', SN: '18', SC: '151', SL: '999', SO: '999', ZA: '10177', SD: '999',
  SS: '999', TZ: '114', TG: '8200', TN: '190', UG: '911', ZM: '992', ZW: '994', SH: '999',
  // Caribbean
  AI: '911', AG: '911', AW: '911', BS: '911', BB: '511', BM: '911', VG: '911', KY: '911', CU: '104',
  CW: '912', DM: '999', DO: '911', GD: '911', GP: '15', HT: '116', JM: '110', MQ: '15', MS: '911',
  PR: '911', KN: '911', LC: '911', MF: '15', VC: '911', SX: '912', TT: '811', TC: '911', VI: '911',
  BQ: '911',
  // Central & North America
  BZ: '911', CR: '911', SV: '132', GT: '122', HN: '195', NI: '128', PA: '911',
  CA: '911', MX: '911', PM: '15', US: '911',
  // South America
  AR: '107', BO: '118', BR: '192', CL: '131', CO: '123', EC: '911', FK: '999', GF: '15', GY: '913',
  PY: '141', PE: '106', SR: '113', UY: '105', VE: '911',
  // Asia
  AF: '112', BH: '999', BD: '999', BT: '112', BN: '991', KH: '119', CN: '120', TL: '112', HK: '999',
  IN: '112', ID: '112', IR: '115', IQ: '122', IL: '101', JP: '119', JO: '911', KZ: '103', KR: '119',
  KW: '112', KG: '112', LA: '195', LB: '140', MO: '999', MY: '999', MV: '911', MN: '103', MM: '192',
  NP: '102', OM: '9999', PK: '1122', PS: '101', PH: '911', QA: '999', SA: '997', SG: '995', LK: '110',
  SY: '110', TW: '119', TJ: '103', TH: '1669', TR: '112', TM: '03', AE: '998', UZ: '103', VN: '115',
  YE: '191', IO: '112',
  // Europe
  AL: '127', AD: '116', AM: '112', AT: '144', AZ: '112', BY: '103', BE: '112', BA: '124', BG: '112',
  HR: '112', CY: '112', CZ: '155', DK: '112', EE: '112', FO: '112', FI: '112', FR: '15', GE: '112',
  DE: '112', GI: '112', GR: '166', GL: '112', GG: '999', HU: '112', IS: '112', IE: '112', IM: '999',
  IT: '112', JE: '999', LV: '113', LT: '112', LI: '144', LU: '112', MT: '112', MD: '112', MC: '18',
  ME: '124', NL: '112', MK: '194', NO: '113', PL: '112', PT: '112', RO: '112', RU: '112', SM: '118',
  RS: '194', SK: '155', SI: '112', ES: '112', SE: '112', CH: '144', UA: '103', GB: '999', VA: '112',
  AX: '112',
  // Oceania
  AS: '911', AU: '000', CK: '999', FJ: '911', PF: '15', GU: '911', KI: '194', MH: '911', FM: '911',
  NR: '111', NC: '15', NZ: '111', MP: '911', PW: '911', PG: '111', WS: '996', SB: '111', TO: '933',
  TV: '999', VU: '112', WF: '15', CX: '000', CC: '000',
};

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

export type Country = { code: string; name: string; number: string };

export const COUNTRIES: Country[] = Object.entries(RAW)
  .map(([code, number]) => ({ code, number, name: regionNames.of(code) ?? code }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function countryName(code: string, lang: string): string {
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function emergencyNumber(country: string | null): { number: string; verified: boolean } {
  const n = country ? RAW[country.toUpperCase()] : undefined;
  return n ? { number: n, verified: true } : { number: '112', verified: false };
}

// Time zone → country, for when the browser language carries no region.
// Covers the zones of the most populous countries; anything else returns null.
const TZ: Record<string, string> = {
  'Europe/Warsaw': 'PL', 'Europe/Moscow': 'RU', 'Europe/London': 'GB', 'Europe/Dublin': 'IE',
  'Europe/Berlin': 'DE', 'Europe/Paris': 'FR', 'Europe/Madrid': 'ES', 'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH',
  'Europe/Prague': 'CZ', 'Europe/Bratislava': 'SK', 'Europe/Budapest': 'HU', 'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG', 'Europe/Athens': 'GR', 'Europe/Istanbul': 'TR', 'Europe/Kiev': 'UA',
  'Europe/Kyiv': 'UA', 'Europe/Minsk': 'BY', 'Europe/Vilnius': 'LT', 'Europe/Riga': 'LV',
  'Europe/Tallinn': 'EE', 'Europe/Helsinki': 'FI', 'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK', 'Europe/Lisbon': 'PT', 'Europe/Belgrade': 'RS', 'Europe/Zagreb': 'HR',
  'Europe/Ljubljana': 'SI', 'Europe/Chisinau': 'MD', 'Europe/Samara': 'RU', 'Europe/Kaliningrad': 'RU',
  'Asia/Yekaterinburg': 'RU', 'Asia/Novosibirsk': 'RU', 'Asia/Krasnoyarsk': 'RU', 'Asia/Irkutsk': 'RU',
  'Asia/Vladivostok': 'RU', 'Asia/Almaty': 'KZ', 'Asia/Tashkent': 'UZ', 'Asia/Bishkek': 'KG',
  'Asia/Dushanbe': 'TJ', 'Asia/Tbilisi': 'GE', 'Asia/Yerevan': 'AM', 'Asia/Baku': 'AZ',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Phoenix': 'US',
  'America/Los_Angeles': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Detroit': 'US',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA',
  'America/Halifax': 'CA', 'America/Mexico_City': 'MX', 'America/Sao_Paulo': 'BR', 'America/Bogota': 'CO',
  'America/Lima': 'PE', 'America/Santiago': 'CL', 'America/Argentina/Buenos_Aires': 'AR',
  'America/Buenos_Aires': 'AR', 'America/Caracas': 'VE', 'America/Guayaquil': 'EC', 'America/La_Paz': 'BO',
  'America/Montevideo': 'UY', 'America/Asuncion': 'PY',
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK',
  'Asia/Taipei': 'TW', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY', 'Asia/Jakarta': 'ID', 'Asia/Manila': 'PH', 'Asia/Bangkok': 'TH',
  'Asia/Ho_Chi_Minh': 'VN', 'Asia/Saigon': 'VN', 'Asia/Dhaka': 'BD', 'Asia/Karachi': 'PK',
  'Asia/Kathmandu': 'NP', 'Asia/Colombo': 'LK', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Tehran': 'IR', 'Asia/Baghdad': 'IQ',
  'Asia/Jerusalem': 'IL', 'Asia/Amman': 'JO', 'Asia/Beirut': 'LB',
  'Africa/Cairo': 'EG', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA',
  'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN', 'Africa/Accra': 'GH',
  'Africa/Addis_Ababa': 'ET', 'Africa/Dar_es_Salaam': 'TZ', 'Africa/Kampala': 'UG',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU', 'Australia/Hobart': 'AU', 'Australia/Darwin': 'AU',
  'Pacific/Auckland': 'NZ',
};

export function detectCountry(navLangs: readonly string[], timeZone: string): string | null {
  for (const l of navLangs) {
    const region = l.split(/[-_]/)[1]?.toUpperCase();
    if (region && RAW[region]) return region;
  }
  return TZ[timeZone] ?? null;
}
