// TicketRush domain-aligned data: Events, Multiple Venues/Theaters per Event, and Per-Show Tier Pricing

export const CITIES = ["Mumbai", "Bengaluru", "Delhi NCR", "Pune", "Hyderabad"];

export const NAV_CATEGORIES = [
  { id: "ALL", label: "Explore All" },
  { id: "MOVIE", label: "Movies" },
  { id: "CONCERT", label: "Concerts" },
  { id: "COMEDY", label: "Comedy" },
  { id: "SPORTS", label: "Sports" },
  { id: "THEATRE", label: "Plays" },
];

export const HERO_SLIDES = [
  {
    id: "evt-elevate-fest",
    eyebrow: "UPCOMING FESTIVAL",
    title: "ELEVATE MUSIC FEST",
    subtitle: "Sunday, 11 May • Multiple Stages & Zones",
    venueLine: "Jio World Garden & Partner Arenas • Mumbai",
    ctaLabel: "Explore Venues",
    countdownInitial: { days: 7, hours: 14, mins: 35, secs: 36 },
    theme: "elevate",
    badge: "Headliner Live",
  },
  {
    id: "mov-ramayana",
    eyebrow: "IMAX & DOLBY ATMOS",
    title: "RAMAYANA: PART I",
    subtitle: "In Cinemas Across 42 Screens",
    venueLine: "PVR ICON, INOX Megaplex, Cinepolis & More",
    ctaLabel: "Select Cinema",
    countdownInitial: { days: 2, hours: 8, mins: 19, secs: 45 },
    theme: "ramayana",
    badge: "9.1/10 • 595K+ Votes",
  },
  {
    id: "mov-avengers",
    eyebrow: "GLOBAL BLOCKBUSTER",
    title: "AVENGERS: DOOMSDAY",
    subtitle: "3D, IMAX 3D & 4DX Formats",
    venueLine: "Available across Mumbai, Bengaluru & Delhi NCR",
    ctaLabel: "Book Showtimes",
    countdownInitial: { days: 5, hours: 11, mins: 42, secs: 10 },
    theme: "avengers",
    badge: "1.4M+ Likes",
  },
  {
    id: "evt-royal-theatre",
    eyebrow: "LIMITED EDITION STAGE RUN",
    title: "THE VELVET CURTAIN GALA",
    subtitle: "Friday, 16 May • 19:30 IST",
    venueLine: "NCPA & Prithvi Partner Venues, Mumbai",
    ctaLabel: "Reserve Boxes",
    countdownInitial: { days: 6, hours: 5, mins: 28, secs: 52 },
    theme: "theatre",
    badge: "Theater Play",
  },
];

// Matches "The Best Of Live Events" 5-card collection strip
export const LIVE_EVENT_COLLECTIONS = [
  {
    id: "col-comedy",
    title: "COMEDY SHOWS",
    countLabel: "15+ Events",
    categoryFilter: "COMEDY",
    artType: "comedy",
    accent: "#AF734A",
  },
  {
    id: "col-music",
    title: "MUSIC SHOWS",
    countLabel: "15+ Events",
    categoryFilter: "CONCERT",
    artType: "concert",
    accent: "#7A5A44",
  },
  {
    id: "col-theatre",
    title: "THEATRE SHOWS",
    countLabel: "8 Events",
    categoryFilter: "THEATRE",
    artType: "theatre",
    accent: "#3B271D",
  },
  {
    id: "col-sports",
    title: "SPORTS & ARENAS",
    countLabel: "6 Events",
    categoryFilter: "SPORTS",
    artType: "sports",
    accent: "#C7934E",
  },
  {
    id: "col-festivals",
    title: "FESTIVALS & LIVE",
    countLabel: "12+ Events",
    categoryFilter: "CONCERT",
    artType: "elevate",
    accent: "#8E5734",
  },
];

// Each event can run across MULTIPLE theaters/venues, and EACH show has its own distinct seat tier pricing
export const EVENTS = [
  {
    id: "mov-eetha",
    title: "Eetha",
    category: "MOVIE",
    badge: "Trending",
    metricType: "rating",
    metricPrimary: "9.4/10",
    metricSecondary: "32.2K+ Votes",
    genres: ["Drama", "Musical"],
    language: ["Marathi", "Hindi"],
    durationMinutes: 142,
    formats: ["2D", "Dolby Atmos"],
    city: "Mumbai",
    artType: "eetha",
    description:
      "A sweeping musical drama celebrating traditional folk theatre, resilience, and unforgettable stage melodies.",
    venues: [
      {
        venueId: "ven-pvr-palladium",
        venueName: "PVR ICON: Phoenix Palladium",
        area: "Lower Parel, Mumbai",
        amenities: ["M-Ticket", "Dolby Atmos", "Recliner"],
        shows: [
          {
            id: "sh-eetha-pvr-1",
            dateLabel: "Today",
            time: "16:15",
            format: "Dolby Atmos",
            screen: "Audi 2 • Luxe",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Luxe Recliner", finalPrice: 980 },
              { tierName: "Prime Plus", finalPrice: 540 },
              { tierName: "Classic", finalPrice: 360 },
              { tierName: "Front Row", finalPrice: 240 },
            ],
          },
          {
            id: "sh-eetha-pvr-2",
            dateLabel: "Today",
            time: "20:00",
            format: "Dolby Atmos",
            screen: "Audi 1 • IMAX",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "Luxe Recliner", finalPrice: 1150 },
              { tierName: "Prime Plus", finalPrice: 650 },
              { tierName: "Classic", finalPrice: 440 },
              { tierName: "Front Row", finalPrice: 290 },
            ],
          },
        ],
      },
      {
        venueId: "ven-plaza-dadar",
        venueName: "Plaza Cinema: Dadar",
        area: "Dadar West, Mumbai",
        amenities: ["M-Ticket", "Food & Beverage"],
        shows: [
          {
            id: "sh-eetha-plaza-1",
            dateLabel: "Today",
            time: "14:30",
            format: "2D",
            screen: "Main Screen",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Balcony VIP", finalPrice: 380 },
              { tierName: "Dress Circle", finalPrice: 260 },
              { tierName: "Stalls", finalPrice: 180 },
              { tierName: "Economy", finalPrice: 140 },
            ],
          },
          {
            id: "sh-eetha-plaza-2",
            dateLabel: "Today",
            time: "18:45",
            format: "2D",
            screen: "Main Screen",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "Balcony VIP", finalPrice: 420 },
              { tierName: "Dress Circle", finalPrice: 290 },
              { tierName: "Stalls", finalPrice: 210 },
              { tierName: "Economy", finalPrice: 160 },
            ],
          },
        ],
      },
      {
        venueId: "ven-cinepolis-andheri",
        venueName: "Cinepolis: Fun Republic",
        area: "Andheri West, Mumbai",
        amenities: ["M-Ticket", "4K Laser"],
        shows: [
          {
            id: "sh-eetha-cin-1",
            dateLabel: "Tomorrow",
            time: "19:30",
            format: "2D",
            screen: "Screen 4",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "VIP Recliner", finalPrice: 720 },
              { tierName: "Executive", finalPrice: 410 },
              { tierName: "Normal", finalPrice: 280 },
              { tierName: "Saver", finalPrice: 210 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mov-avengers",
    title: "Avengers: Doomsday",
    category: "MOVIE",
    badge: "IMAX 3D",
    metricType: "likes",
    metricPrimary: "1.4M+ Likes",
    metricSecondary: "Trending #1",
    genres: ["Action", "Adventure", "Fantasy", "Sci-Fi"],
    language: ["English", "Hindi", "Tamil"],
    durationMinutes: 168,
    formats: ["IMAX 3D", "4DX", "2D"],
    city: "Mumbai",
    artType: "avengers",
    description:
      "Earth's mightiest heroes face an unprecedented multiversal threat orchestrated by Victor Von Doom.",
    venues: [
      {
        venueId: "ven-pvr-imax",
        venueName: "PVR: Maison Jio World Drive",
        area: "BKC, Mumbai",
        amenities: ["M-Ticket", "IMAX 3D", "Gourmet Lounge"],
        shows: [
          {
            id: "sh-avg-bkc-1",
            dateLabel: "Today",
            time: "17:00",
            format: "IMAX 3D",
            screen: "IMAX Laser • Screen 1",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "IMAX Recliner", finalPrice: 1450 },
              { tierName: "Platinum", finalPrice: 920 },
              { tierName: "Gold", finalPrice: 680 },
              { tierName: "Silver", finalPrice: 490 },
            ],
          },
          {
            id: "sh-avg-bkc-2",
            dateLabel: "Today",
            time: "21:15",
            format: "IMAX 3D",
            screen: "IMAX Laser • Screen 1",
            occupancyStatus: "SOLD_OUT",
            tierPrices: [
              { tierName: "IMAX Recliner", finalPrice: 1550 },
              { tierName: "Platinum", finalPrice: 980 },
              { tierName: "Gold", finalPrice: 740 },
              { tierName: "Silver", finalPrice: 520 },
            ],
          },
        ],
      },
      {
        venueId: "ven-inox-malad",
        venueName: "INOX: Inorbit Mall",
        area: "Malad West, Mumbai",
        amenities: ["M-Ticket", "4DX", "Insignia"],
        shows: [
          {
            id: "sh-avg-inox-1",
            dateLabel: "Today",
            time: "15:20",
            format: "2D",
            screen: "Audi 3",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Insignia Lounge", finalPrice: 820 },
              { tierName: "Royal", finalPrice: 460 },
              { tierName: "Club", finalPrice: 340 },
              { tierName: "Executive", finalPrice: 250 },
            ],
          },
          {
            id: "sh-avg-inox-2",
            dateLabel: "Today",
            time: "20:40",
            format: "4DX",
            screen: "4DX Motion Hall",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "4DX Motion Prime", finalPrice: 990 },
              { tierName: "4DX Standard", finalPrice: 780 },
              { tierName: "Mid Row", finalPrice: 690 },
              { tierName: "Front Row", finalPrice: 590 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mov-maatrubhumi",
    title: "MaatruBhumi: May War Rest in Peace",
    category: "MOVIE",
    badge: "Blockbuster",
    metricType: "rating",
    metricPrimary: "8.4/10",
    metricSecondary: "16.4K+ Votes",
    genres: ["Action", "Drama", "War"],
    language: ["Hindi"],
    durationMinutes: 154,
    formats: ["2D", "Dolby Atmos"],
    city: "Mumbai",
    artType: "maatrubhumi",
    description:
      "An intense frontline military drama following a solitary unit holding an impossible mountain pass.",
    venues: [
      {
        venueId: "ven-gaiety",
        venueName: "Gaiety Galaxy: Bandra",
        area: "Bandra West, Mumbai",
        amenities: ["M-Ticket", "Single Screen Icon"],
        shows: [
          {
            id: "sh-mb-gaiety-1",
            dateLabel: "Today",
            time: "18:00",
            format: "2D",
            screen: "Gaiety Main Hall",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Balcony", finalPrice: 250 },
              { tierName: "Upper Stall", finalPrice: 190 },
              { tierName: "Dress Circle", finalPrice: 160 },
              { tierName: "Stalls", finalPrice: 130 },
            ],
          },
        ],
      },
      {
        venueId: "ven-pvr-juhu",
        venueName: "PVR: Dynamix Mall",
        area: "Juhu, Mumbai",
        amenities: ["M-Ticket", "Dolby Atmos", "Recliner"],
        shows: [
          {
            id: "sh-mb-pvr-1",
            dateLabel: "Today",
            time: "21:30",
            format: "Dolby Atmos",
            screen: "Audi 1",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "Recliner", finalPrice: 890 },
              { tierName: "Prime", finalPrice: 520 },
              { tierName: "Classic Plus", finalPrice: 390 },
              { tierName: "Classic", finalPrice: 290 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mov-ramayana",
    title: "Ramayana",
    category: "MOVIE",
    badge: "Epic IMAX",
    metricType: "rating",
    metricPrimary: "9.1/10",
    metricSecondary: "595K+ Votes",
    genres: ["Action", "Adventure", "Drama"],
    language: ["Hindi", "Telugu", "Tamil", "English"],
    durationMinutes: 175,
    formats: ["IMAX 2D", "3D", "2D"],
    city: "Mumbai",
    artType: "ramayana",
    description:
      "A monumental cinematic adaptation crafted in 65mm large format with an orchestral world score.",
    venues: [
      {
        venueId: "ven-pvr-palladium",
        venueName: "PVR ICON: Phoenix Palladium",
        area: "Lower Parel, Mumbai",
        amenities: ["M-Ticket", "IMAX Laser", "Valet"],
        shows: [
          {
            id: "sh-ram-pvr-1",
            dateLabel: "Today",
            time: "17:45",
            format: "IMAX 2D",
            screen: "IMAX Laser • Screen 1",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "IMAX Recliner", finalPrice: 1350 },
              { tierName: "Platinum", finalPrice: 880 },
              { tierName: "Gold", finalPrice: 620 },
              { tierName: "Silver", finalPrice: 450 },
            ],
          },
        ],
      },
      {
        venueId: "ven-sterling",
        venueName: "Sterling Cineplex: Fort",
        area: "Fort, South Mumbai",
        amenities: ["M-Ticket", "Heritage Cinema"],
        shows: [
          {
            id: "sh-ram-st-1",
            dateLabel: "Today",
            time: "19:00",
            format: "2D",
            screen: "Grand Screen 1",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Royal Box", finalPrice: 550 },
              { tierName: "Balcony", finalPrice: 360 },
              { tierName: "Executive", finalPrice: 260 },
              { tierName: "Stalls", finalPrice: 190 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "mov-lok-parlok",
    title: "Lok Parlok",
    category: "MOVIE",
    badge: "Family Hit",
    metricType: "likes",
    metricPrimary: "610+ Likes",
    metricSecondary: "New Release",
    genres: ["Comedy", "Drama", "Family"],
    language: ["Hindi", "Gujarati"],
    durationMinutes: 128,
    formats: ["2D"],
    city: "Mumbai",
    artType: "lokparlok",
    description:
      "A heartwarming small-town comedy where two eccentric neighbors accidentally swap destinies overnight.",
    venues: [
      {
        venueId: "ven-miraj-borivali",
        venueName: "Miraj Cinemas: Thakur Mall",
        area: "Borivali East, Mumbai",
        amenities: ["M-Ticket", "Family Saver"],
        shows: [
          {
            id: "sh-lp-miraj-1",
            dateLabel: "Today",
            time: "15:00",
            format: "2D",
            screen: "Screen 2",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Royal Sofa", finalPrice: 420 },
              { tierName: "Executive", finalPrice: 240 },
              { tierName: "Normal", finalPrice: 170 },
              { tierName: "Value", finalPrice: 130 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "evt-elevate-fest",
    title: "Elevate Music Fest 2026",
    category: "CONCERT",
    badge: "Live Concert",
    metricType: "likes",
    metricPrimary: "42K+ Interested",
    metricSecondary: "Multi-Venue Tour",
    genres: ["Indie Electronic", "Live Band", "Festival"],
    language: ["English", "Hindi"],
    durationMinutes: 240,
    formats: ["Open Air", "VIP Lounge"],
    city: "Mumbai",
    artType: "elevate",
    description:
      "An open-air sunset-to-midnight music festival across partner city arenas with warm analog synths and acoustic lounges.",
    venues: [
      {
        venueId: "ven-jio-garden",
        venueName: "Jio World Garden",
        area: "Bandra Kurla Complex, Mumbai",
        amenities: ["Wristband Entry", "F&B Arena", "VIP Deck"],
        shows: [
          {
            id: "sh-el-jio-1",
            dateLabel: "Sun, 11 May",
            time: "20:00",
            format: "Open Air",
            screen: "Main Amphitheatre",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "VIP Lounge", finalPrice: 4500 },
              { tierName: "Fan Pit", finalPrice: 2999 },
              { tierName: "Gold Deck", finalPrice: 1999 },
              { tierName: "Silver Lawn", finalPrice: 1499 },
            ],
          },
        ],
      },
      {
        venueId: "ven-nsci-dome",
        venueName: "NSCI Dome",
        area: "Worli Sea Face, Mumbai",
        amenities: ["Air-Conditioned Arena", "Seated & Pit"],
        shows: [
          {
            id: "sh-el-nsci-1",
            dateLabel: "Mon, 12 May",
            time: "19:30",
            format: "Indoor Arena",
            screen: "Worli Dome Stage",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Hospitality Box", finalPrice: 3900 },
              { tierName: "Lower Tier", finalPrice: 2499 },
              { tierName: "Upper Tier", finalPrice: 1699 },
              { tierName: "Gallery", finalPrice: 1199 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "evt-royal-theatre",
    title: "The Velvet Curtain Gala",
    category: "THEATRE",
    badge: "Theater Play",
    metricType: "rating",
    metricPrimary: "9.2/10",
    metricSecondary: "640+ Reviews",
    genres: ["Classic Drama", "Broadway Style"],
    language: ["English"],
    durationMinutes: 130,
    formats: ["Live Stage"],
    city: "Mumbai",
    artType: "theatre",
    description:
      "A sweeping theatrical production staged with live chamber strings and heritage set design.",
    venues: [
      {
        venueId: "ven-ncpa",
        venueName: "NCPA Jamshed Bhabha Theatre",
        area: "Nariman Point, Mumbai",
        amenities: ["M-Ticket", "Acoustics Hall"],
        shows: [
          {
            id: "sh-vc-ncpa-1",
            dateLabel: "Fri, 16 May",
            time: "19:30",
            format: "Live Stage",
            screen: "Grand Auditorium",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Royal Box", finalPrice: 2200 },
              { tierName: "Dress Circle", finalPrice: 1400 },
              { tierName: "Stalls Gold", finalPrice: 950 },
              { tierName: "Balcony Silver", finalPrice: 600 },
            ],
          },
        ],
      },
      {
        venueId: "ven-prithvi",
        venueName: "Prithvi Theatre (Matinee)",
        area: "Juhu, Mumbai",
        amenities: ["Intimate Stage", "Cafe Courtyard"],
        shows: [
          {
            id: "sh-vc-prithvi-1",
            dateLabel: "Sat, 17 May",
            time: "18:00",
            format: "Intimate Stage",
            screen: "Main Thrust Stage",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "Front Ring", finalPrice: 850 },
              { tierName: "Center Tier", finalPrice: 650 },
              { tierName: "Upper Tier", finalPrice: 450 },
              { tierName: "Corner Bench", finalPrice: 350 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "evt-standup-roast",
    title: "Espresso & Punchlines Live",
    category: "COMEDY",
    badge: "Comedy Special",
    metricType: "rating",
    metricPrimary: "9.5/10",
    metricSecondary: "910+ Reviews",
    genres: ["Stand-Up", "Crowd Work"],
    language: ["Hindi", "English"],
    durationMinutes: 95,
    formats: ["Live Mic"],
    city: "Mumbai",
    artType: "comedy",
    description:
      "Ninety minutes of razor-sharp observational humor, spontaneous crowd banter, and late-night coffee-house storytelling.",
    venues: [
      {
        venueId: "ven-habitat",
        venueName: "The Habitat Comedy Studio",
        area: "Khar West, Mumbai",
        amenities: ["M-Ticket", "Cafe Seating"],
        shows: [
          {
            id: "sh-ep-hab-1",
            dateLabel: "Today",
            time: "20:30",
            format: "Live Mic",
            screen: "Studio Room A",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "Front Table", finalPrice: 999 },
              { tierName: "Center Row", finalPrice: 749 },
              { tierName: "Lounge", finalPrice: 599 },
              { tierName: "Standard", finalPrice: 499 },
            ],
          },
        ],
      },
      {
        venueId: "ven-comedy-bKC",
        venueName: "Jio Studio Comedy Lounge",
        area: "BKC, Mumbai",
        amenities: ["M-Ticket", "Valet"],
        shows: [
          {
            id: "sh-ep-bkc-1",
            dateLabel: "Tomorrow",
            time: "21:00",
            format: "Live Mic",
            screen: "Black Box Stage",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "VIP Sofa", finalPrice: 1299 },
              { tierName: "Gold", finalPrice: 899 },
              { tierName: "Silver", finalPrice: 649 },
              { tierName: "Balcony", finalPrice: 449 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "evt-derby-night",
    title: "Mumbai Royals vs Bengaluru",
    category: "SPORTS",
    badge: "Championship",
    metricType: "likes",
    metricPrimary: "210K+ Likes",
    metricSecondary: "Wankhede Derby",
    genres: ["T20 Cricket", "Rivalry"],
    language: ["Stadium Live"],
    durationMinutes: 210,
    formats: ["Floodlights"],
    city: "Mumbai",
    artType: "sports",
    description:
      "Electric T20 rivalry under the floodlights at Wankhede. Expect towering sixes, roaring stands, and a photo-finish chase.",
    venues: [
      {
        venueId: "ven-wankhede",
        venueName: "Wankhede Stadium",
        area: "Churchgate, Mumbai",
        amenities: ["Digital Gate Pass", "Hospitality Lounges"],
        shows: [
          {
            id: "sh-wd-1",
            dateLabel: "Sat, 17 May",
            time: "19:30",
            format: "T20 Night",
            screen: "Garware & Sachin Stands",
            occupancyStatus: "FAST_FILLING",
            tierPrices: [
              { tierName: "Hospitality Box", finalPrice: 6500 },
              { tierName: "Garware Pavilion", finalPrice: 3200 },
              { tierName: "North Stand", finalPrice: 1850 },
              { tierName: "East Upper", finalPrice: 1250 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "evt-jazz-terrace",
    title: "Autumn Vinyl & Jazz Soiree",
    category: "CONCERT",
    badge: "Live Concert",
    metricType: "rating",
    metricPrimary: "8.9/10",
    metricSecondary: "380+ Reviews",
    genres: ["Jazz", "Acoustic"],
    language: ["Instrumental", "English"],
    durationMinutes: 150,
    formats: ["Terrace Live"],
    city: "Bengaluru",
    artType: "jazz",
    description:
      "An intimate evening of saxophone quartets, warm vinyl selections, and candlelit terrace seating.",
    venues: [
      {
        venueId: "ven-windmills",
        venueName: "Windmills Craftworks",
        area: "Whitefield, Bengaluru",
        amenities: ["Table Service", "Vinyl Bar"],
        shows: [
          {
            id: "sh-jz-wm-1",
            dateLabel: "Sat, 17 May",
            time: "20:00",
            format: "Terrace Live",
            screen: "Jazz Theatre",
            occupancyStatus: "AVAILABLE",
            tierPrices: [
              { tierName: "Stage Table", finalPrice: 1899 },
              { tierName: "Lounge Gold", finalPrice: 1299 },
              { tierName: "Mezzanine", finalPrice: 1099 },
              { tierName: "Bar Stool", finalPrice: 899 },
            ],
          },
        ],
      },
    ],
  },
];

export const INITIAL_TICKETS = [
  {
    id: "tkt-101",
    ticketCode: "TR-90482-ELV",
    bookingCode: "BK-77410",
    eventId: "evt-elevate-fest",
    eventTitle: "Elevate Music Fest 2026",
    category: "CONCERT",
    artType: "elevate",
    venue: "Jio World Garden, BKC",
    city: "Mumbai",
    dateLabel: "Sun, 11 May 2026",
    time: "20:00",
    screen: "Main Amphitheatre",
    seats: [
      { label: "Fan Pit • Section Pass × 2", tierName: "Fan Pit", quantity: 2, price: 5998 },
    ],
    totalAmount: 6598,
    status: "ACTIVE",
    gate: "Gate 3 • East Entry",
    bookedAt: "09 Dec 2026, 18:14",
  },
  {
    id: "tkt-102",
    ticketCode: "TR-88219-RAM",
    bookingCode: "BK-76902",
    eventId: "mov-ramayana",
    eventTitle: "Ramayana",
    category: "MOVIE",
    artType: "ramayana",
    venue: "PVR ICON: Phoenix Palladium",
    city: "Mumbai",
    dateLabel: "Today, 09 Dec 2026",
    time: "17:45",
    screen: "IMAX Laser • Screen 1",
    seats: [
      { seatLabel: "D6", tierName: "Platinum", price: 880 },
      { seatLabel: "D7", tierName: "Platinum", price: 880 },
    ],
    totalAmount: 1968,
    status: "ACTIVE",
    gate: "Audi 1 • Level 4",
    bookedAt: "08 Dec 2026, 21:05",
  },
  {
    id: "tkt-103",
    ticketCode: "TR-64109-ESP",
    bookingCode: "BK-69211",
    eventId: "evt-standup-roast",
    eventTitle: "Espresso & Punchlines Live",
    category: "COMEDY",
    artType: "comedy",
    venue: "The Habitat Comedy Studio",
    city: "Mumbai",
    dateLabel: "22 Nov 2026",
    time: "20:30",
    screen: "Studio Room A",
    seats: [{ label: "Front Table • Section Pass × 1", tierName: "Front Table", quantity: 1, price: 999 }],
    totalAmount: 1120,
    status: "USED",
    gate: "Studio Door B",
    bookedAt: "20 Nov 2026, 14:30",
  },
  {
    id: "tkt-104",
    ticketCode: "TR-52014-VCG",
    bookingCode: "BK-61045",
    eventId: "evt-royal-theatre",
    eventTitle: "The Velvet Curtain Gala",
    category: "THEATRE",
    artType: "theatre",
    venue: "NCPA Jamshed Bhabha Theatre",
    city: "Mumbai",
    dateLabel: "14 Nov 2026",
    time: "19:30",
    screen: "Grand Auditorium",
    seats: [{ label: "Stalls Gold • Section Pass × 1", tierName: "Stalls Gold", quantity: 1, price: 950 }],
    totalAmount: 1080,
    status: "CANCELLED",
    gate: "Main Foyer",
    bookedAt: "10 Nov 2026, 11:20",
  },
];

export const ANALYTICS_REVENUE_SERIES = {
  "7D": [
    { label: "Mon", revenue: 142000, tickets: 184 },
    { label: "Tue", revenue: 168000, tickets: 215 },
    { label: "Wed", revenue: 195000, tickets: 248 },
    { label: "Thu", revenue: 241000, tickets: 310 },
    { label: "Fri", revenue: 328000, tickets: 412 },
    { label: "Sat", revenue: 465000, tickets: 586 },
    { label: "Sun", revenue: 412000, tickets: 519 },
  ],
  "30D": [
    { label: "Wk 1", revenue: 1180000, tickets: 1490 },
    { label: "Wk 2", revenue: 1420000, tickets: 1795 },
    { label: "Wk 3", revenue: 1690000, tickets: 2110 },
    { label: "Wk 4", revenue: 1951000, tickets: 2474 },
  ],
};

export const INITIAL_RECENT_BOOKINGS = [
  {
    bookingCode: "BK-77410",
    customer: "Aarav Mehta",
    eventTitle: "Elevate Music Fest 2026",
    seats: "Fan Pit Section × 2",
    amount: 6598,
    status: "CONFIRMED",
    timeAgo: "12m ago",
  },
  {
    bookingCode: "BK-77409",
    customer: "Rhea Kapoor",
    eventTitle: "Ramayana • PVR ICON",
    seats: "C5, C6, C7 (Platinum)",
    amount: 2890,
    status: "LOCKED",
    timeAgo: "Hold • 06:42 left",
  },
  {
    bookingCode: "BK-77404",
    customer: "Kabir Malhotra",
    eventTitle: "The Velvet Curtain Gala",
    seats: "Royal Box Section × 2",
    amount: 4920,
    status: "CONFIRMED",
    timeAgo: "41m ago",
  },
  {
    bookingCode: "BK-77398",
    customer: "Sneha Iyer",
    eventTitle: "Espresso & Punchlines Live",
    seats: "Center Row Section × 2",
    amount: 1690,
    status: "CONFIRMED",
    timeAgo: "1h ago",
  },
  {
    bookingCode: "BK-77391",
    customer: "Vikram Joshi",
    eventTitle: "Mumbai Royals vs Bengaluru",
    seats: "North Stand Section × 1",
    amount: 2080,
    status: "CANCELLED",
    timeAgo: "3h ago",
  },
];

// Generate a consistent auditorium/arena seat layout for a specific Venue's Show
export function generateSeatMatrix(show) {
  const tierMap = {};
  (show?.tierPrices || []).forEach((t, idx) => {
    tierMap[idx] = t;
  });

  const rows = [
    { row: "A", tierIndex: 0, cols: 8 },
    { row: "B", tierIndex: 0, cols: 10 },
    { row: "C", tierIndex: 1, cols: 10 },
    { row: "D", tierIndex: 1, cols: 10 },
    { row: "E", tierIndex: 2, cols: 12 },
    { row: "F", tierIndex: 2, cols: 12 },
    { row: "G", tierIndex: 3, cols: 12 },
    { row: "H", tierIndex: 3, cols: 12 },
  ];

  const seed = (show?.id || "show").split("").reduce((a, c) => a + c.charCodeAt(0), 0);

  return rows.map((r, rIdx) => {
    const tier = tierMap[Math.min(r.tierIndex, (show?.tierPrices?.length || 1) - 1)] || {
      tierName: "Standard",
      finalPrice: 500,
    };

    const seats = [];
    for (let c = 1; c <= r.cols; c++) {
      const hash = (seed + rIdx * 17 + c * 31) % 19;
      let status = "AVAILABLE";
      if (hash === 2 || hash === 7 || hash === 11 || hash === 15) {
        status = "BOOKED";
      } else if (hash === 5 || hash === 13) {
        status = "LOCKED";
      }

      seats.push({
        id: `${show.id}-${r.row}${c}`,
        seatLabel: `${r.row}${c}`,
        row: r.row,
        col: c,
        tierName: tier.tierName,
        price: tier.finalPrice,
        status,
        aisleAfter: c === Math.floor(r.cols / 2),
      });
    }
    return { row: r.row, tierName: tier.tierName, price: tier.finalPrice, seats };
  });
}

export function getEventPriceBounds(event) {
  const allPrices = (event?.venues || [])
    .flatMap((v) => v.shows || [])
    .flatMap((s) => s.tierPrices || [])
    .map((t) => t.finalPrice);
  if (allPrices.length === 0) return { min: 250, max: 950 };
  return { min: Math.min(...allPrices), max: Math.max(...allPrices) };
}

export function generateVenueSections(show, category) {
  const seed = (show?.id || "evt").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const perksByIndex =
    category === "SPORTS"
      ? [
          "Covered hospitality lounge with complimentary refreshments",
          "Elevated pavilion view aligned with the pitch",
          "Vibrant lower-tier fan stand behind the boundary",
          "Panoramic upper-tier stadium seating",
        ]
      : category === "COMEDY"
      ? [
          "Closest tables right next to the stage mic",
          "Prime center-floor visibility with table service",
          "Cozy lounge seating along the side gallery",
          "General admission standing / rear gallery",
        ]
      : [
          "Dedicated lounge deck, fast-track entry & bar access",
          "Front-of-stage standing zone with unmatched energy",
          "Elevated viewing deck with clear stage sightlines",
          "Open-air general admission lawn zone",
        ];

  return (show?.tierPrices || []).map((tier, idx) => {
    const hash = (seed + idx * 13) % 10;
    const remaining =
      show?.occupancyStatus === "SOLD_OUT"
        ? 0
        : hash < 3
        ? 12 + idx * 4
        : 45 + idx * 18;
    const status =
      remaining === 0 ? "SOLD_OUT" : remaining <= 20 ? "FAST_FILLING" : "AVAILABLE";

    return {
      id: `${show.id}-sec-${idx}`,
      sectionName: tier.tierName,
      price: tier.finalPrice,
      perk: perksByIndex[idx % perksByIndex.length],
      remaining,
      status,
    };
  });
}

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}
