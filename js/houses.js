/* ==========================================================================
   Multan Luxury Residencia — Complete 50-House Inventory (25 × 3.5M + 25 × 4M)
   Edit status: 'sold' or 'available', price, and WhatsApp number easily here
   ========================================================================== */

(function () {
  'use strict';

  const BUILDER_WHATSAPP = '923000000000';

  const GALLERY_35 = [
    { label: 'Front Elevation', src: 'assets/images/ext-35-marla.jpg' },
    { label: 'TV Lounge', src: 'assets/images/int-lounge.jpg' },
    { label: 'Open Kitchen', src: 'assets/images/int-kitchen.jpg' },
    { label: 'Master Suite', src: 'assets/images/int-bedroom.jpg' }
  ];

  const GALLERY_4 = [
    { label: 'Front Elevation', src: 'assets/images/ext-4-marla.jpg' },
    { label: 'TV Lounge', src: 'assets/images/int-lounge.jpg' },
    { label: 'Open Kitchen', src: 'assets/images/int-kitchen.jpg' },
    { label: 'Master Suite', src: 'assets/images/int-bedroom.jpg' }
  ];

  const GALLERY_CORNER = [
    { label: 'Corner Elevation', src: 'assets/images/ext-corner-villa.jpg' },
    { label: 'TV Lounge', src: 'assets/images/int-lounge.jpg' },
    { label: 'Open Kitchen', src: 'assets/images/int-kitchen.jpg' },
    { label: 'Master Suite', src: 'assets/images/int-bedroom.jpg' }
  ];

  // Sample pre-marked SOLD houses so the client sees live SOLD stamps immediately
  const DEFAULT_SOLD = new Set([3, 7, 11, 18, 22, 28, 33, 41, 46]);

  const HOUSES = [];

  // 25 Houses of 3.5 Marla (H-01 to H-25 — Block A)
  for (let i = 1; i <= 25; i++) {
    const id = `H-${String(i).padStart(2, '0')}`;
    const street = i <= 13 ? 'Street 1 (25 ft Road)' : 'Street 2 (25 ft Road)';
    const isCorner = (i === 1 || i === 13 || i === 14 || i === 25);
    const isPark = (i >= 22 && i <= 25);
    const feature = isCorner ? 'Corner Villa' : (isPark ? 'Park Facing' : 'Standard');
    const facing = i <= 13 ? 'South Facing' : 'North Facing';
    const price = isCorner ? 'PKR 1.28 Crore' : (isPark ? 'PKR 1.24 Crore' : 'PKR 1.18 Crore');

    HOUSES.push({
      index: i,
      id: id,
      block: 'Block A',
      street: street,
      roadWidth: '25 ft Carpeted Road',
      marla: '3.5',
      marlaLabel: '3.5 Marla',
      stories: 'Double Story',
      dimensions: "20' - 0\" × 38' - 0\"",
      plotSqFt: '760 sq ft',
      coveredArea: '1,420 sq ft',
      facing: facing,
      feature: feature,
      isCorner: isCorner,
      price: price,
      bookingDown: '25% Down Payment • 18 Monthly Installments',
      status: DEFAULT_SOLD.has(i) ? 'sold' : 'available',
      thumb: isCorner ? 'assets/images/ext-corner-villa.jpg' : 'assets/images/ext-35-marla.jpg',
      gallery: isCorner ? GALLERY_CORNER : GALLERY_35,
      groundRooms: [
        'Car Porch (10\' × 14\') — Sedan / Hatchback',
        'TV Lounge & Sitting (12\' × 13\')',
        'Modern Open Kitchen (6\' × 9\')',
        'Ground Bedroom 1 (11\' × 12\') + Attached Bath (4\' × 7\')'
      ],
      firstRooms: [
        'Master Bedroom 2 (11\' × 12\') + Attached Bath',
        'Bedroom 3 (10\' × 11\') + Attached Bath',
        'Upper Living Lobby & Staircase',
        'Front Glass-Railing Balcony Terrace'
      ]
    });
  }

  // 25 Houses of 4 Marla (H-26 to H-50 — Block B)
  for (let i = 26; i <= 50; i++) {
    const id = `H-${String(i).padStart(2, '0')}`;
    const isBlvd = i <= 38;
    const street = isBlvd ? 'Main Boulevard (40 ft Road)' : 'Street 3 (30 ft Road)';
    const roadWidth = isBlvd ? '40 ft Main Boulevard' : '30 ft Carpeted Road';
    const isCorner = (i === 26 || i === 38 || i === 39 || i === 50);
    const isPark = (i >= 47 && i <= 50);
    const feature = isCorner ? 'Corner Executive' : (isBlvd ? 'Boulevard Facing' : (isPark ? 'Park Facing' : 'Executive'));
    const facing = isBlvd ? 'North Facing' : 'South Facing';
    const price = isCorner ? 'PKR 1.55 Crore' : (isBlvd ? 'PKR 1.48 Crore' : 'PKR 1.42 Crore');

    HOUSES.push({
      index: i,
      id: id,
      block: 'Block B',
      street: street,
      roadWidth: roadWidth,
      marla: '4',
      marlaLabel: '4 Marla',
      stories: 'Double Story',
      dimensions: "25' - 0\" × 40' - 0\"",
      plotSqFt: '1,000 sq ft',
      coveredArea: '1,680 sq ft',
      facing: facing,
      feature: feature,
      isCorner: isCorner,
      price: price,
      bookingDown: '25% Down Payment • 18 Monthly Installments',
      status: DEFAULT_SOLD.has(i) ? 'sold' : 'available',
      thumb: isCorner ? 'assets/images/ext-corner-villa.jpg' : 'assets/images/ext-4-marla.jpg',
      gallery: isCorner ? GALLERY_CORNER : GALLERY_4,
      groundRooms: [
        'Spacious Car Porch (12\' × 14\') — SUV / Sedan',
        'Separate Drawing Room (11\' × 13\') + Powder Bath',
        'Family TV Lounge (14\' × 12\') + Designer Kitchen (7\' × 9\')',
        'Ground Bedroom 1 (11\' × 12\') + Attached Bath'
      ],
      firstRooms: [
        'Master Suite (12\' × 13\') + Walk-in Wardrobe & Bath',
        'Bedroom 3 (11\' × 12\') + Attached Bath',
        'Upper Lounge & Compact Kitchenette',
        'Front Open Pergola Terrace Overlooking Road'
      ]
    });
  }

  function renderBlueprintSVG(house, floor) {
    const is4 = house.marla === '4';
    if (floor === 'first') {
      return `
        <svg viewBox="0 0 640 380" style="width:100%; height:auto; display:block;" role="img" aria-label="${house.id} First Floor Blueprint">
          <rect x="20" y="24" width="600" height="336" fill="#FFFFFF" stroke="#191815" stroke-width="3"/>
          <rect x="20" y="250" width="370" height="110" fill="#EAF4EE" stroke="#191815" stroke-width="2"/>
          <text x="205" y="302" text-anchor="middle" font-size="14" font-weight="700">FRONT OPEN TERRACE</text>
          <text x="205" y="322" text-anchor="middle" font-size="12" fill="#555">${is4 ? "14' × 10' • Glass Railing" : "12' × 9' • Glass Railing"}</text>

          <rect x="390" y="220" width="230" height="140" fill="#F4F1EA" stroke="#191815" stroke-width="2"/>
          <text x="505" y="286" text-anchor="middle" font-size="14" font-weight="700">UPPER LOUNGE &amp; STAIRS</text>
          <text x="505" y="306" text-anchor="middle" font-size="12" fill="#555">${is4 ? "+ Kitchenette Option" : "Family Lobby"}</text>

          <rect x="20" y="132" width="370" height="118" fill="#FFFFFF" stroke="#191815" stroke-width="2"/>
          <text x="205" y="186" text-anchor="middle" font-size="15" font-weight="700">MASTER BEDROOM</text>
          <text x="205" y="206" text-anchor="middle" font-size="12" fill="#555">${is4 ? "12' × 13'" : "11' × 12'"}</text>

          <rect x="390" y="132" width="230" height="88" fill="#F0F4F2" stroke="#191815" stroke-width="2"/>
          <text x="505" y="180" text-anchor="middle" font-size="13" font-weight="700">MASTER BATH</text>

          <rect x="20" y="24" width="370" height="108" fill="#FFFFFF" stroke="#191815" stroke-width="2"/>
          <text x="205" y="75" text-anchor="middle" font-size="15" font-weight="700">BEDROOM 3</text>
          <text x="205" y="95" text-anchor="middle" font-size="12" fill="#555">${is4 ? "11' × 12'" : "10' × 11'"}</text>

          <rect x="390" y="24" width="230" height="108" fill="#F0F4F2" stroke="#191815" stroke-width="2"/>
          <text x="505" y="82" text-anchor="middle" font-size="13" font-weight="700">BATH + REAR DUCT</text>

          <text x="320" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#1E4A35">${house.id} (${house.marlaLabel}) FIRST FLOOR • ${house.dimensions}</text>
        </svg>
      `;
    }

    return `
      <svg viewBox="0 0 640 380" style="width:100%; height:auto; display:block;" role="img" aria-label="${house.id} Ground Floor Blueprint">
        <rect x="20" y="24" width="600" height="336" fill="#FFFFFF" stroke="#191815" stroke-width="3"/>
        <rect x="20" y="242" width="275" height="118" fill="#ECE7DC" stroke="#191815" stroke-width="2"/>
        <text x="157" y="296" text-anchor="middle" font-size="14" font-weight="700">CAR PORCH</text>
        <text x="157" y="316" text-anchor="middle" font-size="12" fill="#555">${is4 ? "12' × 14'" : "10' × 14'"}</text>

        <rect x="295" y="242" width="325" height="118" fill="#FFFFFF" stroke="#191815" stroke-width="2"/>
        <text x="457" y="296" text-anchor="middle" font-size="14" font-weight="700">${is4 ? "DRAWING ROOM + POWDER" : "ENTRANCE LOBBY &amp; SITTING"}</text>
        <text x="457" y="316" text-anchor="middle" font-size="12" fill="#555">${is4 ? "11' × 13'" : "10' × 11'"}</text>

        <rect x="20" y="132" width="380" height="110" fill="#F7F5F0" stroke="#191815" stroke-width="2"/>
        <text x="210" y="184" text-anchor="middle" font-size="15" font-weight="700">TV LOUNGE &amp; DINING</text>
        <text x="210" y="204" text-anchor="middle" font-size="12" fill="#555">${is4 ? "14' × 12'" : "12' × 13'"}</text>

        <rect x="400" y="132" width="220" height="110" fill="#EAF4EE" stroke="#191815" stroke-width="2"/>
        <text x="510" y="184" text-anchor="middle" font-size="14" font-weight="700">MODERN KITCHEN</text>
        <text x="510" y="204" text-anchor="middle" font-size="12" fill="#555">${is4 ? "7' × 9'" : "6' × 9'"}</text>

        <rect x="20" y="24" width="380" height="108" fill="#FFFFFF" stroke="#191815" stroke-width="2"/>
        <text x="210" y="75" text-anchor="middle" font-size="15" font-weight="700">GROUND BEDROOM 1</text>
        <text x="210" y="95" text-anchor="middle" font-size="12" fill="#555">11' × 12'</text>

        <rect x="400" y="24" width="220" height="108" fill="#F0F4F2" stroke="#191815" stroke-width="2"/>
        <text x="510" y="82" text-anchor="middle" font-size="13" font-weight="700">BATH (4' × 7') + OTS</text>

        <text x="320" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#1E4A35">${house.id} (${house.marlaLabel}) GROUND FLOOR • ${house.dimensions}</text>
      </svg>
    `;
  }

  window.SOCIETY_DATA = {
    whatsapp: BUILDER_WHATSAPP,
    houses: HOUSES,
    renderBlueprintSVG: renderBlueprintSVG
  };
})();
