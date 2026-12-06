import type { PropertyListing } from '../types/property';

export const PROPERTY_LISTINGS: ReadonlyArray<PropertyListing> = [
  {
    slug: 'unit-a',
    name: 'Unit A · Bayview Residence',
    shortLabel: 'Unit A',
    n8nUnit: 'Unit A',
    neighborhood: 'Marina District',
    addressArea: 'Chestnut & Marina Green Corridor',
    bedroomCategory: '2 Beds',
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1180,
    maxGuests: 4,
    minimumNights: 30,
    subtitle: 'Sunlit living and dining residence',
    summary:
      'Corner two-bedroom home with wide-plank oak floors, generous dining area, and calm bay breeze.',
    description:
      'Designed for executives, medical specialists, and relocating households, Unit A pairs an open dining and lounge footprint with serene acoustic separation between both bedrooms. Tall south-facing windows flood the living area with morning light, while the full chef kitchen is outfitted for extended home cooking.',
    workspaceNote:
      'Dual-zone high-speed fiber Wi-Fi with a solid oak writing desk in the guest bedroom and ergonomic seating.',
    neighborhoodNote:
      'Three blocks from waterfront walking paths, independent grocers, and express transit lines.',
    parking: 'Dedicated covered garage bay included',
    petPolicy: 'Small hypoallergenic pets considered upon approval',
    orientation: 'South & West exposure',
    featured: true,
    primaryImageSrc: '/src/assets/images/unit_a_living_1796127845737.jpg',
    primaryImageAlt: 'Cohostal Unit A furnished living and dining interior',
    galleryImages: [
      {
        src: '/src/assets/images/unit_a_living_1796127845737.jpg',
        alt: 'Cohostal Unit A furnished living and dining interior',
        caption: 'Open living room and oak dining area',
      },
      {
        src: '/src/assets/images/mariners_kitchen_dining_1796575784620.jpg',
        alt: 'Sunlit coastal kitchen with stone island and dining seating',
        caption: 'Full kitchen with honed stone island',
      },
      {
        src: '/src/assets/images/cedar_ridge_bedroom_1796575785186.jpg',
        alt: 'Quiet primary bedroom with linen bedding and daylight windows',
        caption: 'Primary suite with organic linen bedding',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Level 3 · Corner Floorplate',
      exposure: 'SW',
      zones: [
        { label: 'Living & Lounge', dimensions: '18 × 15 ft', x: 16, y: 16, w: 170, h: 110 },
        { label: 'Kitchen & Dining', dimensions: '14 × 12 ft', x: 192, y: 16, w: 122, h: 110 },
        { label: 'Primary Suite', dimensions: '14 × 13 ft', x: 16, y: 132, w: 145, h: 92 },
        { label: 'Guest / Study', dimensions: '12 × 11 ft', x: 167, y: 132, w: 147, h: 92 },
      ],
    },
    amenities: [
      'Full chef kitchen with induction range and dishwasher',
      'In-unit front-loading washer and heat-pump dryer',
      '1 Gbps symmetrical fiber internet',
      '55-inch 4K smart TV with casting support',
      'King bed in primary suite, Queen bed in second bedroom',
      'Blackout drapery in both bedrooms',
      'Central climate control and HEPA air filtration',
      'Keyless smart lock entry',
    ],
    includedServices: [
      'All utilities (electricity, water, gas, trash)',
      'High-speed fiber Wi-Fi',
      'Starter household supplies and linens',
      'Optional bi-weekly housekeeping on request',
    ],
  },
  {
    slug: 'unit-b',
    name: 'Unit B · Studio & Study Suite',
    shortLabel: 'Unit B',
    n8nUnit: 'Unit B',
    neighborhood: 'Pacific Heights',
    addressArea: 'Upper Fillmore & Lafayette Park',
    bedroomCategory: 'Studio',
    bedrooms: 0,
    bathrooms: 1,
    areaSqFt: 640,
    maxGuests: 2,
    minimumNights: 30,
    subtitle: 'Quiet studio suite with dedicated desk',
    summary:
      'Efficient, light-filled studio with separate sleeping alcove, built-in oak desk, and peaceful garden outlook.',
    description:
      'Tailored for solo professionals, traveling clinicians, and project consultants who value calm focus after work hours. Custom timber joinery separates the sleeping alcove from the workspace and lounge, delivering one-bedroom livability in a clean, manageable footprint.',
    workspaceNote:
      'Full-width built-in oak desk positioned alongside tall acoustic windows with 27-inch USB-C monitor dock.',
    neighborhoodNote:
      'Set on a tree-lined residential street steps from neighborhood bakeries, parks, and medical shuttle stops.',
    parking: 'Assigned courtyard parking space available',
    petPolicy: 'No pets in this quiet-building studio',
    orientation: 'East morning light',
    featured: true,
    primaryImageSrc: '/src/assets/images/unit_b_living_1796127846977.jpg',
    primaryImageAlt: 'Cohostal Unit B furnished studio and workspace interior',
    galleryImages: [
      {
        src: '/src/assets/images/unit_b_living_1796127846977.jpg',
        alt: 'Cohostal Unit B furnished studio and workspace interior',
        caption: 'Living zone and sleeping alcove',
      },
      {
        src: '/src/assets/images/pacific_study_suite_1796575786124.jpg',
        alt: 'Built-in white oak study desk beside tall windows',
        caption: 'Dedicated daylight study nook',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Level 2 · Garden Wing',
      exposure: 'E',
      zones: [
        { label: 'Living & Alcove', dimensions: '17 × 14 ft', x: 16, y: 16, w: 185, h: 112 },
        { label: 'Study Nook', dimensions: '9 × 8 ft', x: 207, y: 16, w: 107, h: 112 },
        { label: 'Galley Kitchen', dimensions: '12 × 8 ft', x: 16, y: 134, w: 185, h: 90 },
        { label: 'Bath & Laundry', dimensions: '9 × 8 ft', x: 207, y: 134, w: 107, h: 90 },
      ],
    },
    amenities: [
      'Ergonomic oak desk with 27-inch USB-C display',
      'Compact kitchen with convection oven and espresso maker',
      'In-unit washer/dryer combo',
      'Queen architectural platform bed with linen bedding',
      'Walk-in rain shower with heated towel rail',
      '1 Gbps fiber internet and Ethernet wall jack',
    ],
    includedServices: [
      'All utilities and municipal services',
      'High-speed fiber internet',
      'Fresh bath and bed linens',
      'Direct Cohostal concierge support',
    ],
  },
  {
    slug: 'harbor-timber-loft',
    name: 'The Harbor Timber Loft',
    shortLabel: 'Harbor Timber Loft',
    n8nUnit: 'The Harbor Timber Loft',
    neighborhood: 'Harborview',
    addressArea: 'Waterfront Warehouses & Embarcadero',
    bedroomCategory: '2 Beds',
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1340,
    maxGuests: 4,
    minimumNights: 30,
    subtitle: 'Double-height timber loft overlooking the harbor',
    summary:
      'Converted heritage timber loft with towering steel-framed windows, live-edge walnut dining table, and harbor views.',
    description:
      'Set inside a meticulously restored maritime warehouse, The Harbor Timber Loft balances 13-foot ceilings and original Douglas fir beams with warm residential minimalism. Floor-to-ceiling industrial glass frames calm views of the marina while double-pane glazing keeps interiors whisper quiet.',
    workspaceNote:
      'Mezzanine-level library desk plus wide walnut dining table suited for collaborative remote work.',
    neighborhoodNote:
      'Direct access to waterfront running trails, ferry terminals, coffee roasters, and downtown financial offices.',
    parking: 'Private indoor valet garage access',
    petPolicy: 'Pets welcome with refundable pet deposit',
    orientation: 'North-East harbor frontage',
    featured: true,
    primaryImageSrc: '/src/assets/images/harbor_loft_interior_1796575784337.jpg',
    primaryImageAlt: 'Harborview loft with timber beams, sage kitchen, and tall windows',
    galleryImages: [
      {
        src: '/src/assets/images/harbor_loft_interior_1796575784337.jpg',
        alt: 'Harborview loft with timber beams, sage kitchen, and tall windows',
        caption: 'Double-height timber dining and living gallery',
      },
      {
        src: '/src/assets/images/cedar_ridge_bedroom_1796575785186.jpg',
        alt: 'Primary bedroom suite with walnut bed and sage linen duvet',
        caption: 'Acoustic-glazed primary bedroom',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Level 4 · Timber Pier Wing',
      exposure: 'NE',
      zones: [
        { label: 'Great Room', dimensions: '24 × 17 ft', x: 16, y: 16, w: 190, h: 120 },
        { label: 'Sage Kitchen', dimensions: '13 × 11 ft', x: 212, y: 16, w: 102, h: 120 },
        { label: 'Primary Loft', dimensions: '15 × 12 ft', x: 16, y: 142, w: 145, h: 82 },
        { label: 'Suite 2 / Den', dimensions: '13 × 11 ft', x: 167, y: 142, w: 147, h: 82 },
      ],
    },
    amenities: [
      '13-foot timber-beamed ceilings with acoustic glazing',
      'Sage lacquer kitchen with quartz waterfall peninsula',
      'Live-edge walnut 6-seat dining table',
      'In-unit stacked Bosch washer and dryer',
      'Private elevator foyer and bike storage locker',
      '1 Gbps fiber Wi-Fi with mesh access points',
    ],
    includedServices: [
      'All utilities, water, and building HOA dues',
      'Gigabit fiber broadband',
      'Monthly HVAC filter and maintenance checks',
      'Direct electronic lease & itemized corporate invoicing',
    ],
  },
  {
    slug: 'olive-terrace-suite',
    name: 'Olive Terrace Garden Suite',
    shortLabel: 'Olive Terrace Suite',
    n8nUnit: 'Olive Terrace Garden Suite',
    neighborhood: 'Cedar Ridge',
    addressArea: 'Upper Terrace & Botanical Walk',
    bedroomCategory: '2 Beds',
    bedrooms: 2,
    bathrooms: 2,
    areaSqFt: 1260,
    maxGuests: 4,
    minimumNights: 30,
    subtitle: 'Indoor-outdoor suite with private limestone patio',
    summary:
      'Ground-level architectural residence opening seamlessly onto a private olive-tree courtyard patio.',
    description:
      'Retractable glass walls connect the oak-lined living room directly to a sheltered limestone garden terrace. Ideal for families during home renovations, insurance housing placements, or remote executives wanting outdoor space and single-level step-free accessibility.',
    workspaceNote:
      'Built-in oak library shelving with fold-away desk station and uninterrupted courtyard daylight.',
    neighborhoodNote:
      'Minutes from neighborhood botanical parks, family grocers, and quiet residential lanes.',
    parking: 'Direct street-level driveway and EV Level 2 charger',
    petPolicy: 'Pet-friendly with enclosed patio courtyard',
    orientation: 'West afternoon garden sun',
    featured: true,
    primaryImageSrc: '/src/assets/images/terrace_suite_living_1796575784175.jpg',
    primaryImageAlt: 'Garden terrace apartment opening onto limestone patio with olive trees',
    galleryImages: [
      {
        src: '/src/assets/images/terrace_suite_living_1796575784175.jpg',
        alt: 'Garden terrace apartment opening onto limestone patio with olive trees',
        caption: 'Retractable glass opening to limestone terrace',
      },
      {
        src: '/src/assets/images/cedar_ridge_bedroom_1796575785186.jpg',
        alt: 'Calm linen-dressed primary suite looking toward garden',
        caption: 'Quiet courtyard-facing primary suite',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Garden Level · Step-Free Access',
      exposure: 'W',
      zones: [
        { label: 'Garden Salon', dimensions: '19 × 14 ft', x: 16, y: 16, w: 175, h: 105 },
        { label: 'Stone Terrace', dimensions: '22 × 10 ft', x: 197, y: 16, w: 117, h: 208 },
        { label: 'Primary Suite', dimensions: '14 × 13 ft', x: 16, y: 127, w: 92, h: 97 },
        { label: 'Bedroom 2', dimensions: '12 × 12 ft', x: 114, y: 127, w: 77, h: 97 },
      ],
    },
    amenities: [
      'Private 220 sq ft furnished limestone courtyard patio',
      'Step-free ground-level entry from garage',
      'Level 2 EV wall charger included',
      'Hydronic radiant floor heating throughout',
      'Full gourmet kitchen with pantry storage',
      'Child-friendly layout and optional crib/highchair',
    ],
    includedServices: [
      'All utilities and weekly landscape care',
      'High-speed fiber Wi-Fi',
      'Insurance-housing & corporate billing documentation',
      'Full household cookware and linens',
    ],
  },
  {
    slug: 'mariners-point-townhouse',
    name: 'Mariners Point Townhouse',
    shortLabel: 'Mariners Townhouse',
    n8nUnit: 'Mariners Point Townhouse',
    neighborhood: 'Marina District',
    addressArea: 'Marina Point & Presidio Gate',
    bedroomCategory: '3 Beds',
    bedrooms: 3,
    bathrooms: 2.5,
    areaSqFt: 1680,
    maxGuests: 6,
    minimumNights: 30,
    subtitle: 'Three-bedroom coastal townhouse with chef kitchen',
    summary:
      'Spacious multi-level three-bedroom residence with marble island kitchen, six-person oak dining table, and ocean horizon light.',
    description:
      'Built for relocating families, extended project teams, and long-stay insurance placements requiring three full bedrooms without sacrificing architectural polish. The main entertaining level centers around a honed marble island and sunlit dining room overlooking the coastline.',
    workspaceNote:
      'Dedicated lower-level study nook plus strong mesh Wi-Fi coverage across all three floors.',
    neighborhoodNote:
      'Adjacent to Presidio trails, top-rated schools, local markets, and direct highway access.',
    parking: 'Private two-car attached garage',
    petPolicy: 'Up to two dogs permitted upon review',
    orientation: 'North-West coastal panorama',
    featured: false,
    primaryImageSrc: '/src/assets/images/mariners_kitchen_dining_1796575784620.jpg',
    primaryImageAlt: 'Sunlit coastal townhouse kitchen with marble island and oak dining table',
    galleryImages: [
      {
        src: '/src/assets/images/mariners_kitchen_dining_1796575784620.jpg',
        alt: 'Sunlit coastal townhouse kitchen with marble island and oak dining table',
        caption: 'Honed marble island and dining level',
      },
      {
        src: '/src/assets/images/hero_coastal_residence_1796575783254.jpg',
        alt: 'Coastal living room with bay views and linen sectional',
        caption: 'Upper panoramic living lounge',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Three-Level Townhouse',
      exposure: 'NW',
      zones: [
        { label: 'Kitchen & Dining', dimensions: '22 × 16 ft', x: 16, y: 16, w: 180, h: 105 },
        { label: 'Bay Lounge', dimensions: '18 × 15 ft', x: 202, y: 16, w: 112, h: 105 },
        { label: 'Primary + Bath', dimensions: '16 × 14 ft', x: 16, y: 127, w: 145, h: 97 },
        { label: 'Beds 2 & 3', dimensions: '13 × 11 ft ea', x: 167, y: 127, w: 147, h: 97 },
      ],
    },
    amenities: [
      'Three private bedrooms (King, Queen, and Dual Twin/King convertible)',
      'Honed Carrara marble island and Sub-Zero refrigeration',
      'Full laundry room with utility sink',
      'Two-car private garage with storage racks',
      'Zoned central A/C and heat across all levels',
      'Dual-router 1 Gbps fiber network',
    ],
    includedServices: [
      'All utilities and municipal garbage/recycling',
      'High-speed Wi-Fi across all three levels',
      'Complete family kitchenware and tableware for 8',
      'Dedicated relocation move-in walkthrough',
    ],
  },
  {
    slug: 'cedar-ridge-corner-suite',
    name: 'Cedar Ridge Corner Suite',
    shortLabel: 'Cedar Ridge Suite',
    n8nUnit: 'Cedar Ridge Corner Suite',
    neighborhood: 'Cedar Ridge',
    addressArea: 'Cedar Crest & Hillside Park',
    bedroomCategory: '1 Bed',
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 790,
    maxGuests: 2,
    minimumNights: 30,
    subtitle: 'Restorative one-bedroom residence framed by greenery',
    summary:
      'Quiet hillside one-bedroom apartment featuring organic sage linens, walnut furnishings, and sheer morning light.',
    description:
      'Designed with restorative sleep and unhurried daily routines in mind. The bedroom is tucked away from the street on the leafy hillside wing, dressed in breathable Belgian linen, while the living room opens into a sunlit dining and kitchen space.',
    workspaceNote:
      'Compact solid walnut writing table in the bright living room corner with fast wired and wireless internet.',
    neighborhoodNote:
      'Calm hillside setting within a 10-minute drive of regional hospital campuses and downtown.',
    parking: 'Reserved carport space adjacent to entry',
    petPolicy: 'No pets allowed',
    orientation: 'South-East garden aspect',
    featured: false,
    primaryImageSrc: '/src/assets/images/cedar_ridge_bedroom_1796575785186.jpg',
    primaryImageAlt: 'Primary bedroom with walnut bed frame and sage linen bedding',
    galleryImages: [
      {
        src: '/src/assets/images/cedar_ridge_bedroom_1796575785186.jpg',
        alt: 'Primary bedroom with walnut bed frame and sage linen bedding',
        caption: 'Hillside primary bedroom suite',
      },
      {
        src: '/src/assets/images/pacific_study_suite_1796575786124.jpg',
        alt: 'Bright study nook with built-in oak desk',
        caption: 'Daylight reading and work corner',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Level 2 · Hillside Corner',
      exposure: 'SE',
      zones: [
        { label: 'Primary Suite', dimensions: '15 × 13 ft', x: 16, y: 16, w: 160, h: 110 },
        { label: 'Living & Study', dimensions: '16 × 13 ft', x: 182, y: 16, w: 132, h: 110 },
        { label: 'Open Kitchen', dimensions: '12 × 9 ft', x: 16, y: 132, w: 160, h: 92 },
        { label: 'Spa Bath', dimensions: '10 × 9 ft', x: 182, y: 132, w: 132, h: 92 },
      ],
    },
    amenities: [
      'King walnut bed with breathable Belgian linen bedding',
      'Full kitchen with induction cooktop and kettle',
      'In-unit washer and dryer tucked in hallway closet',
      'Soaking tub and rainfall shower',
      'Acoustic dual-pane windows and blackout shades',
      '500 Mbps+ fiber broadband',
    ],
    includedServices: [
      'All utilities included with zero seasonal caps',
      'High-speed Wi-Fi',
      'Extra set of organic cotton sheets and towels',
      'Flexible extension terms for medical assignments',
    ],
  },
  {
    slug: 'pacific-heights-study-flat',
    name: 'Pacific Heights Study Flat',
    shortLabel: 'Pacific Study Flat',
    n8nUnit: 'Pacific Heights Study Flat',
    neighborhood: 'Pacific Heights',
    addressArea: 'Jackson & Presidio Heights',
    bedroomCategory: '1 Bed',
    bedrooms: 1,
    bathrooms: 1,
    areaSqFt: 840,
    maxGuests: 2,
    minimumNights: 30,
    subtitle: 'Executive one-bedroom built around an architectural study',
    summary:
      'Refined one-bedroom residence featuring floor-to-ceiling steel windows, plaster walls, and a custom oak work library.',
    description:
      'Created specifically for remote executives, visiting faculty, and solo consultants spending one to six months in the city. A partition of custom white oak shelving divides the living room from a dedicated library study without sacrificing light from the tall corner windows.',
    workspaceNote:
      'Custom oak desk, task lamp, acoustic lounge reading chair, and dual-band fiber internet with Ethernet jack.',
    neighborhoodNote:
      'Steps from neighborhood coffee houses, boutique fitness studios, and direct express bus routes.',
    parking: 'Residential street permit assistance or nearby garage lease',
    petPolicy: 'Small dogs considered on request',
    orientation: 'South corner exposure',
    featured: false,
    primaryImageSrc: '/src/assets/images/pacific_study_suite_1796575786124.jpg',
    primaryImageAlt: 'Executive flat with built-in white oak study desk and tall corner windows',
    galleryImages: [
      {
        src: '/src/assets/images/pacific_study_suite_1796575786124.jpg',
        alt: 'Executive flat with built-in white oak study desk and tall corner windows',
        caption: 'Custom white oak study and reading chair',
      },
      {
        src: '/src/assets/images/unit_b_living_1796127846977.jpg',
        alt: 'Quiet bedroom and lounge interior',
        caption: 'Adjoining quiet lounge area',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Level 3 · Front Corner Flat',
      exposure: 'S',
      zones: [
        { label: 'Study Library', dimensions: '13 × 11 ft', x: 16, y: 16, w: 145, h: 112 },
        { label: 'Corner Salon', dimensions: '15 × 12 ft', x: 167, y: 16, w: 147, h: 112 },
        { label: 'Bedroom', dimensions: '13 × 11 ft', x: 16, y: 134, w: 145, h: 90 },
        { label: 'Kitchen & Bath', dimensions: '14 × 10 ft', x: 167, y: 134, w: 147, h: 90 },
      ],
    },
    amenities: [
      'Architectural white oak study partition and library',
      'Steel-framed corner windows with linen drapery',
      'Full galley kitchen with Bosch appliances',
      'Queen bedroom with memory-foam hybrid mattress',
      'In-unit European washer/dryer',
      '1 Gbps fiber Wi-Fi with wired desk drop',
    ],
    includedServices: [
      'Electricity, gas, water, and building services',
      'Gigabit fiber internet',
      'Turnkey kitchenware and Nespresso bar',
      'Direct employer or corporate invoice support',
    ],
  },
  {
    slug: 'crescent-bay-overlook',
    name: 'Crescent Bay Overlook',
    shortLabel: 'Crescent Overlook',
    n8nUnit: 'Crescent Bay Overlook',
    neighborhood: 'North Beach',
    addressArea: 'Telegraph Crest & Bay Walk',
    bedroomCategory: '3 Beds',
    bedrooms: 3,
    bathrooms: 2,
    areaSqFt: 1590,
    maxGuests: 5,
    minimumNights: 30,
    subtitle: 'Panoramic bay-view residence with expansive glass walls',
    summary:
      'Elevated three-bedroom coastal residence wrapped in panoramic bay views, travertine surfaces, and warm white oak.',
    description:
      'Perched above the water with unobstructed views across the bay, Crescent Bay Overlook gives relocating households and visiting executives remarkable spatial calm. Expansive sliding glass doors bring morning reflections straight into the open living, dining, and kitchen pavilion.',
    workspaceNote:
      'Third bedroom converts cleanly into a sunlit executive office with dual-desk capacity.',
    neighborhoodNote:
      'Walkable to historic cafes, waterfront promenade, and downtown transit corridors.',
    parking: 'Private enclosed garage parking for 1 SUV + guest space',
    petPolicy: 'Pets considered case-by-case',
    orientation: 'North-West panoramic bay view',
    featured: false,
    primaryImageSrc: '/src/assets/images/hero_coastal_residence_1796575783254.jpg',
    primaryImageAlt: 'Panoramic bay-view living room with floor-to-ceiling windows and linen sectional',
    galleryImages: [
      {
        src: '/src/assets/images/hero_coastal_residence_1796575783254.jpg',
        alt: 'Panoramic bay-view living room with floor-to-ceiling windows and linen sectional',
        caption: 'Panoramic bay living pavilion',
      },
      {
        src: '/src/assets/images/mariners_kitchen_dining_1796575784620.jpg',
        alt: 'Kitchen with stone island and dining area',
        caption: 'Adjacent dining and island kitchen',
      },
    ],
    architecturalPlan: {
      scaleLabel: 'Penthouse Level · Bay Overlook',
      exposure: 'NW',
      zones: [
        { label: 'Bay Pavilion', dimensions: '25 × 17 ft', x: 16, y: 16, w: 298, h: 102 },
        { label: 'Primary Suite', dimensions: '15 × 13 ft', x: 16, y: 124, w: 112, h: 100 },
        { label: 'Bed 2', dimensions: '12 × 11 ft', x: 134, y: 124, w: 88, h: 100 },
        { label: 'Office / Bed 3', dimensions: '12 × 11 ft', x: 228, y: 124, w: 86, h: 100 },
      ],
    },
    amenities: [
      'Unobstructed bay views across full living span',
      'Travertine and solid oak custom furnishings',
      'Private bayfront balcony terrace',
      'Full laundry closet and generous coat storage',
      '1 Gbps enterprise-grade Wi-Fi',
      'Climate-controlled garage access via elevator',
    ],
    includedServices: [
      'All utilities and building amenities',
      'High-speed fiber internet',
      'Complete hotel-grade linens and bath essentials',
      'Priority Cohostal concierge assistance',
    ],
  },
];

export function getPropertyBySlug(slug: string): PropertyListing | undefined {
  return PROPERTY_LISTINGS.find((item) => item.slug === slug);
}

export function getPropertyByShortOrFullName(
  nameOrSlug: string
): PropertyListing | undefined {
  const normalized = nameOrSlug.trim().toLowerCase();
  return PROPERTY_LISTINGS.find(
    (item) =>
      item.slug.toLowerCase() === normalized ||
      item.name.toLowerCase() === normalized ||
      item.shortLabel.toLowerCase() === normalized
  );
}
