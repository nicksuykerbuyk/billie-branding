/** Haalt inhoud op en volgt de koppelingen, langs beide kanten. */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

export type Dienst = CollectionEntry<'diensten'>;
export type Project = CollectionEntry<'projecten'>;
export type Review = CollectionEntry<'reviews'>;
export type Vraag = CollectionEntry<'faq'>;

export const alleDiensten = async () => (await getCollection('diensten')).sort((a, b) => a.data.volgorde - b.data.volgorde);
export const alleProjecten = async () => (await getCollection('projecten')).sort((a, b) => +b.data.datum - +a.data.datum);
export const alleReviews = async () => (await getCollection('reviews')).sort((a, b) => +b.data.datum - +a.data.datum);
export const alleGemeentes = async () => (await getCollection('gemeentes')).sort((a, b) => a.data.naam.localeCompare(b.data.naam, 'nl'));
const alleVragen = async () => (await getCollection('faq')).sort((a, b) => a.data.volgorde - b.data.volgorde);

/** Zoekt gekoppelde items op. Een koppeling naar iets dat niet (meer) bestaat, wordt overgeslagen met een waarschuwing. */
function volg<T extends { id: string }>(ids: string[], items: T[], bron: string): T[] {
  return ids.flatMap((id) => {
    const item = items.find((i) => i.id === id);
    if (!item) console.warn(`[koppeling] ${bron} verwijst naar "${id}", maar dat bestaat niet.`);
    return item ? [item] : [];
  });
}

export const dienstenVanProject = async (p: Project) => volg(p.data.diensten, await alleDiensten(), `project ${p.id}`);
export const projectenVanDienst = async (id: string) => (await alleProjecten()).filter((p) => p.data.diensten.includes(id));
export const reviewsVanProject = async (id: string) => (await alleReviews()).filter((r) => r.data.projecten.includes(id));
export const projectenVanReview = async (r: Review) => volg(r.data.projecten, await alleProjecten(), `review ${r.id}`);

/** Reviews die rechtstreeks bij de dienst horen, of via een project met die dienst */
export async function reviewsVanDienst(id: string) {
  const projecten = new Set((await projectenVanDienst(id)).map((p) => p.id));
  return (await alleReviews()).filter((r) => r.data.diensten.includes(id) || r.data.projecten.some((p) => projecten.has(p)));
}

const alsFaq = (v: Vraag) => ({ question: v.data.vraag, answer: alineas(v.data.antwoord) });
export const vragenVanDienst = async (id: string) => (await alleVragen()).filter((v) => v.data.diensten.includes(id)).map(alsFaq);
export const vragenVanPagina = async (pagina: 'home' | 'contact') =>
  (await alleVragen()).filter((v) => v.data.paginas.includes(pagina)).map(alsFaq);

/** Tekst uit een CMS-veld naar alinea's. Links en vet mogen erin staan. */
export const alineas = (tekst: string) =>
  tekst.split(/\r?\n+/).map((r) => r.trim()).filter(Boolean).map((r) => (/^<(p|ul|ol|h\d)\b/.test(r) ? r : `<p>${r}</p>`)).join('\n');

export const metPlaats = (tekst: string, plaats: string) => tekst.replaceAll('{plaats}', plaats);

const fotos = import.meta.glob<{ default: ImageMetadata }>('/src/assets/projecten/*.{jpg,jpeg,png,webp,avif}', { eager: true });
/** Bestandsnaam of pad uit het CMS naar een afbeelding die Astro optimaliseert */
export function foto(pad?: string): ImageMetadata | undefined {
  if (!pad) return;
  const naam = pad.split('/').pop()!;
  const gevonden = fotos[`/src/assets/projecten/${naam}`]?.default;
  if (!gevonden) console.warn(`[foto] "${naam}" staat niet in src/assets/projecten.`);
  return gevonden;
}
