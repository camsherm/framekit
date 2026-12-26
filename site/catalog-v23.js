/* v23 Framekit films: modeled 3D products and a typographic specimen. Source and rebuild prompts are included in each kit. */
(function (global) {
  const film = (id, fields) => ({
    id,
    slug: id,
    collection: 'Films',
    fps: 60,
    featured: true,
    isNew: true,
    format: '16:9',
    poster: 'media/' + id + '.jpg',
    video: 'media/' + id + '.mp4',
    ...fields,
  });
  const films = [
    film('vessel-fragrance', {
      name: 'Vessel Fragrance',
      family: 'filmVessel',
      category: 'Product launches',
      brand: 'Vessel',
      color: '#C8893E',
      bg: '#E9E2D6',
      duration: 16,
      posterTime: 9.2,
      headline: 'Warmth, held in glass.',
      subline: 'Eau de parfum, 50 ml.',
      description:
        'A modeled octagonal glass bottle with refracting type, a fluted brass cap, and a travertine plinth, shot like a fragrance campaign.',
      tags: ['3D', 'Product', 'Glass', 'Luxury'],
      beats: [
        {
          time: 0,
          title: 'The cap, up close',
          description: 'Light travels across a fluted brass cap in a slow macro move.',
        },
        {
          time: 3.4,
          title: 'Through the glass',
          description: 'The bottle turns and its facets refract the oversized brand name behind it.',
        },
        {
          time: 7.4,
          title: 'On stone',
          description:
            'A wide shot places the bottle on travertine with soft daylight and the scent notes.',
        },
        {
          time: 11,
          title: 'The signature',
          description: 'A centered hero frame settles with the brand, message, and size.',
        },
      ],
    }),
    film('meridian-watch', {
      name: 'Meridian Watch',
      family: 'filmMeridian',
      category: 'Product launches',
      brand: 'Meridian',
      color: '#2F6F5E',
      bg: '#0E0F10',
      duration: 16,
      posterTime: 7.6,
      headline: 'Made to be worn for a lifetime.',
      subline: 'Automatic, 39 mm.',
      description:
        'A modeled steel watch with a sunburst dial, sapphire crystal, applied indices, and a knurled crown, lit like a studio watch campaign.',
      tags: ['3D', 'Product', 'Watch', 'Dark'],
      beats: [
        {
          time: 0,
          title: 'The crown',
          description: 'A raking light reveals the knurled crown and polished case flank.',
        },
        {
          time: 3.4,
          title: 'The dial',
          description: 'The camera glides over a sunburst dial as the seconds hand sweeps.',
        },
        {
          time: 7.2,
          title: 'The whole piece',
          description: 'The watch turns in space to show the case, lugs, and strap.',
        },
        {
          time: 11,
          title: 'Signed',
          description: 'The watch settles beside the brand and message on a dark stage.',
        },
      ],
    }),
    film('aura-device', {
      name: 'Aura Device',
      family: 'filmAuraDevice',
      category: 'App promos',
      brand: 'Aura',
      color: '#6E7BFF',
      bg: '#F3F3F5',
      duration: 16,
      posterTime: 8.4,
      headline: 'Your day, in focus.',
      subline: 'Designed for your phone.',
      description:
        'A modeled phone with a titanium frame turns from its camera to a live app interface, then splits into a three-screen product story.',
      tags: ['3D', 'Phone', 'Product UI', 'App promo'],
      beats: [
        {
          time: 0,
          title: 'From the back',
          description: 'The phone drifts into frame showing its camera module and brushed frame.',
        },
        {
          time: 3.2,
          title: 'Turn to the screen',
          description: 'The device rotates and the app interface wakes up with live data.',
        },
        {
          time: 7.4,
          title: 'Three moments',
          description: 'Three devices fan out, each showing a different screen of the product.',
        },
        {
          time: 11.4,
          title: 'Download',
          description: 'One device returns to center beside the brand, message, and store line.',
        },
      ],
    }),
    film('flux-identity', {
      name: 'Flux Identity',
      family: 'filmFlux',
      category: 'Logo reveals',
      brand: 'Flux',
      color: '#8E7CFF',
      bg: '#07070A',
      duration: 14,
      posterTime: 6.2,
      headline: 'Always in motion.',
      subline: 'A studio for what comes next.',
      description:
        'A liquid-metal form with iridescent reflections slowly morphs, splits into a mark, and resolves into a quiet wordmark.',
      tags: ['3D', 'Abstract', 'Iridescent', 'Dark'],
      beats: [
        {
          time: 0,
          title: 'A living surface',
          description: 'A chrome form breathes in darkness as colored light travels across it.',
        },
        {
          time: 3.6,
          title: 'Change of state',
          description: 'The form ripples and stretches through oversized type.',
        },
        {
          time: 7.2,
          title: 'The mark',
          description: 'The liquid condenses into a smooth torus-like mark.',
        },
        {
          time: 10,
          title: 'The name',
          description: 'The wordmark and message settle beneath the mark.',
        },
      ],
    }),
    film('titan-card', {
      name: 'Titan Card',
      family: 'filmTitanCard',
      category: 'App promos',
      brand: 'Titan',
      color: '#D7C3A0',
      bg: '#0F1012',
      duration: 15,
      posterTime: 7.4,
      headline: 'Built to last. Made to spend.',
      subline: 'The metal card for everyday life.',
      description:
        'A brushed titanium card with an etched mark and chip catches light, flips, taps, and lands beside a glass transaction panel.',
      tags: ['3D', 'Finance', 'Card', 'Metal'],
      beats: [
        {
          time: 0,
          title: 'An edge of light',
          description: 'A slow pass along the card edge reveals brushed metal grain.',
        },
        {
          time: 3.2,
          title: 'The face',
          description: 'The card flips to its etched front with chip and name.',
        },
        {
          time: 7,
          title: 'A tap',
          description: 'The card tilts toward a terminal glow and a payment confirms.',
        },
        {
          time: 10.4,
          title: 'In your pocket',
          description: 'The card rests at an angle beside the brand and message.',
        },
      ],
    }),
    film('specimen-type', {
      name: 'Specimen Type',
      family: 'filmSpecimen',
      category: 'Typography',
      brand: 'Specimen',
      color: '#FF4D2E',
      bg: '#F1EEE7',
      duration: 14,
      posterTime: 6.6,
      headline: 'Every letter, considered.',
      subline: 'A typeface in six weights.',
      description:
        'A type-foundry specimen: construction lines draw a glyph, the weight axis sweeps from hairline to black, and a full character set cascades into place.',
      tags: ['Kinetic type', 'Editorial', 'Specimen', 'Swiss'],
      beats: [
        {
          time: 0,
          title: 'Construction',
          description: 'Metric lines and guides draw before an oversized glyph appears.',
        },
        {
          time: 3.2,
          title: 'The weight axis',
          description: 'A single word sweeps from hairline to black along a precise slider.',
        },
        {
          time: 6.6,
          title: 'The character set',
          description: 'Letters, figures, and punctuation cascade into a ruled grid.',
        },
        {
          time: 10,
          title: 'The specimen',
          description: 'A composed specimen page settles with the name and message.',
        },
      ],
    }),
  ];
  global.FRAMEKIT_V23_FILMS = films;
  global.FRAMEKIT_TEMPLATES = [
    ...films,
    ...(global.FRAMEKIT_TEMPLATES || []).filter((item) => !films.some((f) => f.id === item.id)),
  ];
  global.FRAMEKIT_FEATURE_FILMS = [
    ...films,
    ...(global.FRAMEKIT_FEATURE_FILMS || []).filter((item) => !films.some((f) => f.id === item.id)),
  ];
})(typeof window !== 'undefined' ? window : globalThis);
