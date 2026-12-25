/**
 * Inhoudstypes van billiebranding.be (vroeger: custom post types + ACF).
 *
 * Koppelingen leg je op ÉÉN plek, de site toont ze langs beide kanten:
 *   project  -> diensten            (veld `diensten` bij het project)
 *   review   -> projecten, diensten (velden bij de review; diensten van het project volgen vanzelf)
 *   faq      -> diensten, paginas   (velden bij de vraag)
 *   gemeente -> regiopagina's       (één gemeente = een pagina per dienst met regioteksten)
 * De logica staat in src/lib/inhoud.ts.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tekst = z.string().trim().min(1);
/** Pages CMS bewaart lege velden als null of "": behandel dat als "niet ingevuld" */
const optioneel = z.string().trim().nullish().transform((v) => v || undefined);
const lijst = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((v) => v ?? []);
/** Koppeling: "mien-wol", "mien-wol.md" of een volledig pad worden allemaal "mien-wol" */
const koppelingen = lijst(z.string().transform((v) => v.split('/').pop()!.replace(/\.md$/, '')));
const blok = z.object({ kop: tekst, tekst });
const seo = z.object({ titel: optioneel, omschrijving: optioneel }).nullish().transform((v) => ({ titel: v?.titel, omschrijving: v?.omschrijving }));

const map = (naam: string) => glob({ base: `./src/content/${naam}`, pattern: '**/[^_]*.md' });

const diensten = defineCollection({
  loader: map('diensten'),
  schema: z.object({
    titel: tekst,
    volgorde: z.number().default(99),
    kop: tekst,
    kort: tekst,
    intro: tekst,
    kenmerken: z.object({ subkop: optioneel, kop: optioneel, tekst: optioneel, punten: lijst(tekst) }),
    doelgroepen: lijst(blok),
    aanpak: z.object({ subkop: optioneel, kop: optioneel, tekst: optioneel, punten: lijst(tekst), stappen: lijst(blok) }),
    /** Regioteksten; {plaats} wordt vervangen door de gemeente. Leeg = geen regiopagina's voor deze dienst. */
    regio: z
      .object({
        intro: tekst,
        blokken: z.array(z.object({ subkop: optioneel, kop: tekst, tekst, punten: lijst(tekst) })),
        seo,
      })
      .nullish(),
    seo,
  }),
});

const projecten = defineCollection({
  loader: map('projecten'),
  schema: z.object({
    titel: tekst,
    kort: tekst,
    datum: z.coerce.date(),
    diensten: koppelingen,
    tags: lijst(tekst),
    info: lijst(z.object({ label: tekst, waarde: tekst })),
    website: optioneel,
    foto: optioneel,
    galerij: lijst(z.string()),
    onderdelen: lijst(z.object({ titel: tekst, tekst })),
    seo,
  }),
});

const reviews = defineCollection({
  loader: map('reviews'),
  schema: z.object({
    naam: tekst,
    bedrijf: optioneel,
    score: z.coerce.number().min(1).max(5).default(5),
    datum: z.coerce.date(),
    tekst,
    projecten: koppelingen,
    diensten: koppelingen,
  }),
});

const faq = defineCollection({
  loader: map('faq'),
  schema: z.object({
    vraag: tekst,
    antwoord: tekst,
    volgorde: z.number().default(99),
    diensten: koppelingen,
    paginas: lijst(z.enum(['home', 'contact'])),
  }),
});

const gemeentes = defineCollection({ loader: map('gemeentes'), schema: z.object({ naam: tekst }) });

export const collections = { diensten, projecten, reviews, faq, gemeentes };
