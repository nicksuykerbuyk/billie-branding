/**
 * Alle klantgegevens op één plek.
 * Per klant: dit bestand invullen + src/styles/tokens.css aanpassen.
 */
export const site = {
  /** Volledige URL zonder slash op het einde (nodig voor sitemap en canonical links) */
  url: 'https://billiebranding.be',
  /** false = proefversie: elke pagina op noindex en de klikronde test previewUrl. Op true zetten bij de livegang. */
  live: false,
  /** workers.dev-adres van de Worker; de automatische klikronde test hier zolang de site niet live is */
  previewUrl: 'https://billie-branding.nick-c6f.workers.dev',
  name: 'Billie Branding',
  /** Standaard SEO-omschrijving, per pagina te overschrijven */
  description: 'Billie Branding biedt op maat gemaakte websites die bedrijven helpen groeien met professioneel ontwerp en ondersteuning.',
  locale: 'nl-BE',
  /** Standaard deelafbeelding (1200×630) in /public */
  ogImage: '/og-image.jpg',

  contact: {
    email: 'info@billiebranding.be',
    phone: '',
    /** Laat leeg wat niet van toepassing is */
    address: {
      street: '',
      postalCode: '',
      city: '',
      country: 'BE',
    },
    vat: '', // BE0123.456.789
  },

  /** Hoofdmenu. Volgorde = volgorde in de header. */
  nav: [
    { label: 'Wat we doen', href: '/diensten/' },
    { label: 'Ons werk', href: '/projecten/' },
    // Nog geen pagina op de nieuwe site: voorlopig naar de huidige website
    { label: 'Wie we zijn', href: 'https://billiebranding.be/over-ons/' },
    { label: 'Klantportaal', href: 'https://bb-portaal.be' },
  ],

  /** Knop rechts in de header (optioneel, zet op null om te verbergen) */
  headerCta: { label: 'Zeg eens hallo', href: '/#contact' } as { label: string; href: string } | null,

  socials: {
    facebook: 'https://www.facebook.com/profile.php?id=61554742809871',
    instagram: 'https://www.instagram.com/billiebranding/',
    linkedin: 'https://be.linkedin.com/company/billiebranding',
  },

  /** Contactformulier */
  form: {
    /** Waar de aanvragen naartoe gaan */
    to: 'info@billiebranding.be',
    /**
     * Hoe de mail verstuurd wordt:
     * - 'smtp':  via de eigen mailbox van de klant (bv. MXroute). Wachtwoord = Secret SMTP_PASSWORD.
     * - 'brevo': via Brevo. API-sleutel = Secret BREVO_API_KEY.
     */
    provider: 'smtp' as 'smtp' | 'brevo',
    /**
     * Afzender. Bij smtp: het adres van de mailbox zelf (anders faalt SPF/DKIM).
     * Bij brevo: een geverifieerde afzender in Brevo.
     */
    from: { email: 'website@example.be', name: 'Website' },
    smtp: {
      /** Bij MXroute: de servernaam uit het MXroute-panel (bv. xxx.mxrouting.net) */
      host: 'mail.example.be',
      /** 465 = TLS (aanbevolen), 587 = STARTTLS */
      port: 465,
      username: 'website@example.be',
      /** Naam van de mailprovider voor de privacyverklaring (bv. 'MXroute') */
      providerName: 'MXroute',
    },
    /**
     * Turnstile site key (publiek). Dit is de testsleutel van Cloudflare,
     * die altijd slaagt: vervangen door de echte sleutel per site.
     */
    turnstileSiteKey: '1x00000000000000000000AA',
  },

  /**
   * Bezoekersstatistieken gebeuren standaard via Cloudflare Web Analytics (zonder cookies,
   * automatisch ingevoegd door Cloudflare, aan te zetten per zone in het dashboard).
   * Google Analytics 4 en de Meta-pixel alleen als de klant het echt nodig heeft.
   * Allebei leeg = geen trackers en geen cookiebanner (standaard).
   * Eén ingevuld = cookiebanner verschijnt, het script laadt pas na toestemming.
   */
  analytics: {
    ga4Id: '',
    /** Meta-pixel-id. Ook de CSP in public/_headers aanvullen (zie CookieBanner.astro). */
    metaPixelId: '',
  },

  /**
   * Privacyverklaring: wordt automatisch opgebouwd uit de instellingen hierboven.
   * Hier alleen aanvullen wat niet af te leiden is.
   */
  privacy: {
    /** Datum van de laatste wijziging (JJJJ-MM-DD) */
    updated: '2026-12-03',
    /** Hoe lang berichten via het formulier bewaard worden. Afstemmen met de klant. */
    retention: 'zolang nodig is om je vraag te behandelen en eventuele opvolging te verzorgen',
    /** Ingesloten inhoud via <Embed> (laadt pas na een klik): 'youtube' en/of 'maps' */
    embeds: [] as ('youtube' | 'maps')[],
    /** Extra diensten die persoonsgegevens verwerken (bv. een boekingstool of een andere <Embed type="iframe">) */
    extraProcessors: [] as { name: string; purpose: string; url: string }[],
  },
};

export type Site = typeof site;
