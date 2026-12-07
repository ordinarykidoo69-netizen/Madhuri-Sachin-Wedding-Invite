/**
 * ============================================================================
 * MADHURI & SACHIN — LUXURY WEDDING INVITATION CONFIGURATION
 * ============================================================================
 * Swap photos, music, or event details below without editing HTML/JS.
 */
window.INVITE_CONFIG = {
  couple: {
    bride: 'Madhuri',
    brideParentLine: 'Daughter of Shri Devidas Gotiram Rathod',
    brideBlurb: 'With grace, warmth & radiant joy',
    groom: 'Sachin',
    groomParentLine: 'Eldest Son of Shri Shantilal Morsing Naik',
    groomBlurb: 'With devotion, strength & lifelong promise',
    monogram: 'M & S',
    tagline: 'Together Begins Forever',
    hashtag: '#SachinKiMadhuri',
    sacredHeader: 'Shri Ganeshaya Namah',
    shloka: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥'
  },

  // Target start of wedding day in Asia/Kolkata (IST, UTC+05:30)
  weddingDateISO: '2026-12-19T00:00:00+05:30',
  weddingDisplayDate: 'Saturday, 19 December 2026',
  weddingMuhurat: 'Goraj Muhurat',
  weddingCity: 'Badlapur East, Thane',

  // --------------------------------------------------------------------------
  // COUPLE PORTRAITS ("MEET THE COUPLE")
  // Replace with your real portrait paths (e.g. 'assets/bride-real.jpg')
  // --------------------------------------------------------------------------
  portraits: {
    bride: 'assets/art/couple-bride.jpg',
    groom: 'assets/art/couple-groom.jpg'
  },

  // --------------------------------------------------------------------------
  // SONG / BACKGROUND AUDIO CONFIGURATION
  // To replace the song:
  //   1. Drop your .mp3 / .m4a / .ogg file in `assets/` (default: `assets/wedding-music.mp3`)
  //      OR paste a direct HTTPS audio file URL below.
  //   2. Update `src`, `title`, and `subtitle`.
  // --------------------------------------------------------------------------
  music: {
    src: 'assets/wedding-music.mp3',
    title: 'Wedding Soundtrack',
    subtitle: 'Madhuri & Sachin Special',
    autoplayOnOpen: true,
    defaultVolume: 0.72,
    fadeInMs: 1400,
    fadeOutMs: 900
  },

  // --------------------------------------------------------------------------
  // FAIRY-LIGHT POLAROID MEMORY STACK (6 CARDS)
  // Swap any `image` path below with your real engagement/couple photos!
  // --------------------------------------------------------------------------
  galleryPhotos: [
    {
      image: 'assets/art/memory-1.jpg',
      caption: 'Hand in hand toward forever',
      alt: 'Couple walking beneath sunlit sandstone arches draped with flowers'
    },
    {
      image: 'assets/art/event-haldi.jpg',
      caption: 'Golden hues of Haldi blessings',
      alt: 'Marigold garlands and brass haldi bowls prepared for the celebration'
    },
    {
      image: 'assets/art/memory-2.jpg',
      caption: 'Twirling beneath twilight lights',
      alt: 'Couple exchanging floral garlands surrounded by glowing chandeliers'
    },
    {
      image: 'assets/art/event-wedding.jpg',
      caption: 'Seven promises at Goraj Muhurat',
      alt: 'Royal floral wedding mandap glowing softly at twilight'
    },
    {
      image: 'assets/art/memory-3.jpg',
      caption: 'Henna, lotuses & timeless vows',
      alt: 'Henna-adorned bridal hands intertwined beside blooming lotuses'
    },
    {
      image: 'assets/art/event-reception.jpg',
      caption: 'An evening of warm celebration',
      alt: 'Lantern-lit courtyard pond glowing with lotus diyas for the reception'
    }
  ],

  // --------------------------------------------------------------------------
  // WEDDING FUNCTIONS (3D PAGE-FLIP BOOK & INTERACTIVE VENUE MAP)
  // --------------------------------------------------------------------------
  events: [
    {
      id: 'haldi',
      chapter: 'Function I • auspicious beginning',
      title: 'Haldi Ceremony',
      shortDate: '18 Dec',
      dateLabel: 'Friday, 18 December 2026',
      timeLabel: '4:00 PM onwards',
      venueName: 'Shreeji Landmark',
      address: 'S-1003, Shreeji Landmark, Opposite Carmel School, Ambernath Road, Badlapur East.',
      note: 'Golden turmeric, fragrant marigolds, and joyful family blessings to begin our wedding festivities.',
      image: 'assets/art/event-haldi.jpg',
      directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Shreeji+Landmark+Ambernath+Road+Badlapur+East',
      mapSearchUrl: 'https://www.google.com/maps/search/?api=1&query=Shreeji+Landmark+Ambernath+Road+Badlapur+East',
      lat: 19.170,
      lng: 73.235,
      calendar: {
        start: '20261218T160000',
        end: '20261218T200000',
        title: 'Haldi Ceremony — Madhuri & Sachin'
      }
    },
    {
      id: 'wedding',
      chapter: 'Function II • Shubh Vivah',
      title: 'Wedding Ceremony',
      shortDate: '19 Dec',
      dateLabel: 'Saturday, 19 December 2026',
      timeLabel: 'Goraj Muhurat',
      venueName: 'S.L. Lawns, Badlapur East',
      address: 'S.L. Lawns, Near Laxmi Market, Chamtoli Bus Stop, Karjat Road, Badlapur East, Thane – 421503.',
      note: 'At twilight’s sacred Goraj Muhurat, join us with your blessings as two families become one.',
      image: 'assets/art/event-wedding.jpg',
      directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=SL+Lawns+Chamtoli+Karjat+Road+Badlapur+East+Thane+421503',
      mapSearchUrl: 'https://www.google.com/maps/search/?api=1&query=SL+Lawns+Badlapur+East',
      lat: 19.146,
      lng: 73.258,
      calendar: {
        start: '20261219T170000',
        end: '20261219T203000',
        title: 'Wedding Ceremony — Madhuri & Sachin'
      }
    },
    {
      id: 'reception',
      chapter: 'Function III • Evening Gala',
      title: 'Welcome & Dinner Reception',
      shortDate: '19 Dec',
      dateLabel: 'Saturday, 19 December 2026',
      timeLabel: '7:00 PM onwards',
      venueName: 'S.L. Lawns, Badlapur East',
      address: 'S.L. Lawns, Near Laxmi Market, Chamtoli Bus Stop, Karjat Road, Badlapur East, Thane – 421503.',
      note: 'Warm welcomes, celebratory feasts, music, and cherished moments together beneath lantern-lit skies.',
      image: 'assets/art/event-reception.jpg',
      directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=SL+Lawns+Chamtoli+Karjat+Road+Badlapur+East+Thane+421503',
      mapSearchUrl: 'https://www.google.com/maps/search/?api=1&query=SL+Lawns+Badlapur+East',
      lat: 19.146,
      lng: 73.258,
      calendar: {
        start: '20261219T190000',
        end: '20261219T230000',
        title: 'Welcome & Dinner Reception — Madhuri & Sachin'
      }
    }
  ],

};
