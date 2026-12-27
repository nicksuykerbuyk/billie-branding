/** De drie stijlen van de getekende winkel op de homepage. */
export const stijlen = [
  { id: 'strak', label: 'Strak', font: 'var(--font-heading)', weight: 800, em: 0.56, main: '#17243a', on: '#ffffff', acc: '#f4c84a', accink: '#17243a', wall: '#f5f8fc', van: '#ffffff', vant: '#17243a', vanb: '#f4c84a' },
  { id: 'warm', label: 'Warm', font: 'var(--font-stijl-warm)', weight: 400, em: 0.6, main: '#a83a28', on: '#fff4e2', acc: '#f3c9a5', accink: '#17243a', wall: '#fbeedd', van: '#fbeedd', vant: '#a83a28', vanb: '#a83a28' },
  { id: 'speels', label: 'Speels', font: 'var(--font-stijl-speels)', weight: 400, em: 0.68, main: '#1f5a4d', on: '#ffe27a', acc: '#f7a8c4', accink: '#17243a', wall: '#fff6cf', van: '#f7a8c4', vant: '#1f5a4d', vanb: '#1f5a4d' },
];

/** CSS-variabelen voor de tekening; de letters krimpen mee met de lengte van de naam. */
export function stijlVariabelen(s: (typeof stijlen)[number], naam: string) {
  const pas = (breedte: number, max: number) => `${Math.min(max, breedte / (Math.max(naam.length, 3) * s.em)).toFixed(1)}px`;
  const v = { main: s.main, on: s.on, acc: s.acc, accink: s.accink, wall: s.wall, van: s.van, vant: s.vant, vanb: s.vanb, font: s.font, weight: s.weight, f1: pas(380, 60), f2: pas(136, 32), f3: pas(130, 25) };
  return Object.entries(v).map(([k, w]) => `--k-${k}: ${w}`).join('; ');
}
