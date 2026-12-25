/**
 * Zet WordPress/ACF-inhoud om naar src/content.
 * Gebruik: node scripts/import-wordpress.mjs <map met JSON-exports> <slugs.csv>
 *
 * Exports (WP-CLI): `post meta list <ID> --format=json` voor diensten en projecten,
 * `post list --post_type=testimonial|faq --fields=... --format=json` voor reviews en vragen.
 * slugs.csv: `post list ... --fields=ID,post_type,post_name,post_title --format=csv` (titel zonder komma's).
 * Bestaande bestanden worden overschreven. Regioteksten (veld `regio`) blijven behouden.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, stringify } from 'yaml';

const [bron, slugsBestand] = process.argv.slice(2);
const items = new Map();
for (const regel of readFileSync(slugsBestand, 'utf8').trim().split('\n').slice(1)) {
  const [id, type, slug, ...titel] = regel.split(',');
  items.set(id, { type, slug, titel: titel.join(',').replace(/^"|"$/g, '') });
}
const tekst = (v) => String(v ?? '').replace(/\r\n/g, '\n').replaceAll('https://billiebranding.be/', '/').trim();
/** ACF-relatie: PHP-geserialiseerde lijst of gewone lijst met ID's */
const ids = (v) => (Array.isArray(v) ? v.map(String) : [...String(v ?? '').matchAll(/s:\d+:"(\d+)"/g)].map((m) => m[1]));

const metas = new Map(), reviews = [], vragen = [];
for (const naam of readdirSync(bron)) {
  let data;
  try { data = JSON.parse(JSON.parse(readFileSync(join(bron, naam), 'utf8')).output); } catch { continue; }
  if (!Array.isArray(data) || !data[0]) continue;
  if (data[0].meta_key) metas.set(String(data[0].post_id), Object.fromEntries(data.map((m) => [m.meta_key, m.meta_value])));
  else if ('review_text' in data[0]) reviews.push(...data);
  else if ('faq_answer' in data[0]) vragen.push(...data);
}

const aanwezig = new Set([...metas.keys(), ...reviews.map((r) => String(r.ID)), ...vragen.map((v) => String(v.ID))]);
const overgeslagen = new Set();
const slugs = (lijst) => [...new Set(lijst)].flatMap((id) => {
  if (aanwezig.has(id) && items.has(id)) return [items.get(id).slug];
  overgeslagen.add(id);
  return [];
});
const herhaler = (m, naam, velden) =>
  Array.from({ length: Number(m[naam]) || 0 }, (_, i) => Object.fromEntries(Object.entries(velden).map(([k, v]) => [k, tekst(m[`${naam}_${i}_${v}`])])));

function bewaar(map, slug, data) {
  const pad = `src/content/${map}/${slug}.md`;
  if (map === 'diensten' && existsSync(pad)) {
    const oud = parse(readFileSync(pad, 'utf8').split(/^---$/m)[1]);
    if (oud.regio) data.regio = oud.regio;
  }
  writeFileSync(pad, `---\n${stringify(data, { lineWidth: 0 })}---\n`);
}
const seo = (m) => ({ titel: tekst(m._seopress_titles_title), omschrijving: tekst(m._seopress_titles_desc) });

const koppeling = new Map(); // review-ID -> { projecten, diensten }
const vanReview = (id) => koppeling.get(id) ?? koppeling.set(id, { projecten: [], diensten: [] }).get(id);
const vraagDienst = new Map();

const VOLGORDE = ['webdesign', 'grafisch-design', 'adverteren', 'copywriting', 'seo', 'fotografie'];
for (const [id, m] of metas) {
  const { type, slug, titel } = items.get(id);
  if (type === 'diensten') {
    ids(m.service_related_testimonial).forEach((r) => vanReview(r).diensten.push(id));
    ids(m.service_related_faqs).forEach((v) => vraagDienst.set(v, [...(vraagDienst.get(v) ?? []), id]));
    bewaar('diensten', slug, {
      titel,
      volgorde: VOLGORDE.indexOf(slug) + 1,
      kop: tekst(m.service_title),
      kort: tekst(m.service_short_description),
      intro: tekst(m.service_description),
      kenmerken: {
        subkop: tekst(m.service_feature_subheading), kop: tekst(m.service_feature_heading), tekst: tekst(m.service_feature_description),
        punten: herhaler(m, 'service_feature_list', { n: 'service_feature_name' }).map((r) => r.n).filter(Boolean),
      },
      doelgroepen: herhaler(m, 'service_feature_blocks', { kop: 'service_block_heading', tekst: 'service_block_description' }).filter((b) => b.kop && b.tekst),
      aanpak: {
        subkop: tekst(m.service_process_subheading), kop: tekst(m.service_process_heading), tekst: tekst(m.service_process_description),
        punten: herhaler(m, 'service_process_features', { n: 'service_process_feature_name' }).map((r) => r.n).filter(Boolean),
        stappen: herhaler(m, 'service_process_steps', { kop: 'service_process_step_heading', tekst: 'service_process_step_description' }).filter((b) => b.kop && b.tekst),
      },
      seo: seo(m),
    });
  } else if (type === 'projecten') {
    ids(m.feedback_received_from_client).forEach((r) => vanReview(r).projecten.push(id));
    const d = m.project_completion_date;
    bewaar('projecten', slug, {
      titel,
      kort: tekst(m.project_short_description),
      datum: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`,
      diensten: slugs(ids(m.services_offered_in_this_project)),
      tags: herhaler(m, 'project_tags', { n: 'project_tag_name' }).map((r) => r.n).filter(Boolean),
      info: herhaler(m, 'project_meta_info', { label: 'project_meta_title', waarde: 'project_meta_value' }).filter((r) => r.label && r.waarde),
      website: tekst(m.project_live_url),
      foto: '', // foto's volgen bij de volledige overzet
      galerij: [],
      onderdelen: herhaler(m, 'project_details', { titel: 'project_detail_title', tekst: 'project_detail_description' }).filter((r) => r.titel && r.tekst),
      seo: seo(m),
    });
  }
}
for (const r of reviews) {
  const k = vanReview(String(r.ID));
  bewaar('reviews', r.post_name, {
    naam: tekst(r.post_title), bedrijf: tekst(r.review_client_role), score: Number(r.review_rating) || 5, datum: r.post_date.slice(0, 10), tekst: tekst(r.review_text),
    projecten: slugs(k.projecten), diensten: slugs([...ids(r.testimonial_for_service || []), ...k.diensten]),
  });
}
vragen.forEach((v, i) => bewaar('faq', v.post_name, {
  vraag: tekst(v.post_title), antwoord: tekst(v.faq_answer), volgorde: i + 1,
  diensten: slugs([...ids(v.faq_for_service || []), ...(vraagDienst.get(String(v.ID)) ?? [])]),
  paginas: String(v.faq_for_page ?? '').includes('contact') ? ['contact'] : [],
}));
console.log(`Klaar: ${metas.size} diensten/projecten, ${reviews.length} reviews, ${vragen.length} vragen.`);
if (overgeslagen.size) console.log(`Koppelingen naar items buiten deze import overgeslagen: ${[...overgeslagen].join(', ')}`);
