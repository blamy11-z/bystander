import { SIGN_PARTS } from '../src/ui/signs';
import { chromium } from '@playwright/test';
const svg = (parts: any[], size: number) => `<svg viewBox="0 0 48 48" width="${size}" height="${size}" style="color:#fff">${parts.map(p => p.w ? `<path d="${p.w}" fill="currentColor"/>` : `<path d="${p.s ?? p.c}" fill="none" stroke="${p.s ? 'currentColor' : 'var(--sign)'}" stroke-width="${p.sw ?? 3}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
const cells = Object.entries(SIGN_PARTS).map(([id, parts]) => `<div><div class="pl ${id === 'cpr' ? 'r' : ''}">${svg(parts as any[], 150)}</div><div class="pl ${id === 'cpr' ? 'r' : ''} sm">${svg(parts as any[], 40)}</div><p>${id}</p></div>`).join('');
const html = `<style>body{margin:20px;font:16px sans-serif;display:grid;grid-template-columns:repeat(5,220px);gap:16px;--sign:#00754A}.pl{background:var(--sign);border-radius:12px;padding:16px;display:inline-grid}.r{background:#C8102E;--sign:#C8102E}.sm{padding:6px;border-radius:6px;margin-left:8px;vertical-align:bottom}</style>${cells}`;
const b = await chromium.launch({ channel: 'chromium' }); const p = await b.newPage({ viewport: { width: 1200, height: 520 } });
await p.setContent(html); await p.screenshot({ path: process.argv[2] }); await b.close();
