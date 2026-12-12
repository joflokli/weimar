/* ============================================================================
 * Weimar 3D — Figurenkammer Shared 3D Character & Costume Engine
 * ============================================================================
 * Shared zero-dependency Three.js builder + Weimar 3D NPC runtime + 47 whole-look
 * outfit stamps across 6 racks (Casual, Work, Summer, Baroque, Punk, Bum).
 * Used identically by:
 *   1) weimar_figurenkammer.html (interactive Warm Weimar Atelier workbench)
 *   2) Exported weimar_npcs.js (drop-in runtime for weimar3d_herder_chars_dgm.html)
 * ============================================================================ */
(function (global) {
  'use strict';

  const BODY_DEFAULTS = {
    standing:   { eye: 1.70, speed: 4.2, vision: 1.0, canJump: true  },
    wheelchair: { eye: 1.25, speed: 3.4, vision: 1.0, canJump: false },
    cane:       { eye: 1.68, speed: 3.0, vision: 0.2, canJump: true  }
  };

  const SKIN_SWATCHES = [
    '#f7e6dc', '#f3d5c4', '#e8c4a2', '#e0b090',
    '#d4a574', '#c9a27a', '#c68642', '#a86b3c',
    '#8d5524', '#6b3a22', '#4a2c1a', '#3d2314', '#2a1810'
  ];

  const HAIR_SWATCHES = [
    '#161210', '#2b1e16', '#3b2a1a', '#6b4428', '#966134',
    '#c89c52', '#d9c08a', '#9c3b24', '#7a7874', '#d8d6d0',
    '#edeae0', '#b82442', '#266b4e', '#2d4b8c', '#6e328a'
  ];

  const GARMENT_SWATCHES = [
    '#1b1b1e', '#2f3238', '#4a4038', '#7a6958', '#d9ceb8', '#f5f1e6',
    '#1e3a5f', '#3d5a8a', '#2c8c99', '#26463a', '#4a5c32', '#6b2029',
    '#d94e4e', '#e88a78', '#c49a38', '#e8c85a', '#6c344c', '#c9d622'
  ];

  const WEIMAR_PLACES = [
    { id: 'goetheplatz',   name: 'Goetheplatz (Linie 2)',           lat: 50.9816202, lon: 11.3251929 },
    { id: 'gropius',       name: 'Gropiusstraße (Linie 2)',         lat: 50.9781366, lon: 11.3239132 },
    { id: 'shakespeare',   name: 'Shakespearestraße (Linie 2)',     lat: 50.9764392, lon: 11.3081887 },
    { id: 'bodelschwingh', name: 'Bodelschwinghstraße (Linie 2)',   lat: 50.9698855, lon: 11.3454445 },
    { id: 'markt',         name: 'Marktplatz & Rathaus',            lat: 50.9795000, lon: 11.3297000 },
    { id: 'herder',        name: 'Herderplatz & Herderkirche',      lat: 50.9811500, lon: 11.3289500 },
    { id: 'dnt',           name: 'Theaterplatz (DNT)',              lat: 50.9795000, lon: 11.3245000 },
    { id: 'schloss',       name: 'Stadtschloss Weimar',             lat: 50.9806000, lon: 11.3316000 },
    { id: 'goethe',        name: 'Frauenplan (Goethehaus)',         lat: 50.9776000, lon: 11.3287000 },
    { id: 'bauhausmus',    name: 'Bauhaus-Museum & Campus',         lat: 50.9746800, lon: 11.3292000 },
    { id: 'horn',          name: 'Haus am Horn & Ilmpark',          lat: 50.9735000, lon: 11.3395000 },
    { id: 'friedhof',      name: 'Historischer Friedhof',           lat: 50.9728800, lon: 11.3257800 },
    { id: 'belvedere',     name: 'Schloss Belvedere',               lat: 50.9491000, lon: 11.3489000 },
    { id: 'tiefurt',       name: 'Schloss Tiefurt',                 lat: 50.9942000, lon: 11.3638000 }
  ];

  const OPTION_CATALOG = {
    frame: [
      { id: 'masculine', label: 'Masculine (Blocky)' },
      { id: 'feminine', label: 'Feminine (Hourglass)' }
    ],
    body: [
      { id: 'standing', label: 'Standing' },
      { id: 'wheelchair', label: 'Wheelchair' },
      { id: 'cane', label: 'White Cane' }
    ],
    era: [
      { id: 'casual', label: 'Casual' },
      { id: 'work', label: 'Work' },
      { id: 'summer', label: 'Summer' },
      { id: 'baroque', label: 'Baroque' },
      { id: 'punk', label: 'Punk' },
      { id: 'bum', label: 'Bum' }
    ],
    role: [
      { id: 'pedestrian', label: 'Pedestrian' },
      { id: 'passenger', label: 'Passenger' },
      { id: 'driver', label: 'Driver' },
      { id: 'guide', label: 'Guide' },
      { id: 'shopkeeper', label: 'Shopkeeper' }
    ],
    behavior: [
      { id: 'idle', label: 'Idle' },
      { id: 'wander', label: 'Wander' },
      { id: 'patrol', label: 'Patrol' },
      { id: 'wait_stop', label: 'Wait at Stop' }
    ],
    hairStyle: [
      { id: 'bald', label: 'Bald' },
      { id: 'buzz', label: 'Buzz' },
      { id: 'crop', label: 'Crop' },
      { id: 'side', label: 'Side Part' },
      { id: 'bangs', label: 'Bangs' },
      { id: 'long', label: 'Long' },
      { id: 'ponytail', label: 'Ponytail' },
      { id: 'bun', label: 'Bun' },
      { id: 'braids', label: 'Braids' },
      { id: 'curls', label: 'Curls' },
      { id: 'afro', label: 'Afro' },
      { id: 'locs', label: 'Locs' },
      { id: 'queue', label: 'Queue Wig' },
      { id: 'powdered', label: 'Powdered Wig' },
      { id: 'updo', label: 'Classical Updo' },
      { id: 'mohawk', label: 'Mohawk' },
      { id: 'liberty', label: 'Liberty Spikes' },
      { id: 'undercut', label: 'Undercut' },
      { id: 'matted', label: 'Matted' },
      { id: 'unkempt', label: 'Unkempt' }
    ],
    headwear: [
      { id: 'none', label: 'None' },
      { id: 'cap', label: 'Cap' },
      { id: 'beanie', label: 'Beanie' },
      { id: 'fedora', label: 'Fedora' },
      { id: 'beret', label: 'Beret' },
      { id: 'glasses', label: 'Glasses' },
      { id: 'sunglasses', label: 'Sunglasses' },
      { id: 'tricorn', label: 'Tricorn' },
      { id: 'bicorne', label: 'Bicorne' },
      { id: 'bonnet', label: 'Bonnet' },
      { id: 'fontange', label: 'Fontange' },
      { id: 'bandana', label: 'Bandana' },
      { id: 'hood', label: 'Hood' },
      { id: 'hardhat', label: 'Hard Hat' },
      { id: 'peaked', label: 'Peaked Cap' },
      { id: 'toque', label: 'Chef Toque' },
      { id: 'visor', label: 'Visor' },
      { id: 'sunhat', label: 'Straw Sun Hat' }
    ],
    neckwear: [
      { id: 'none', label: 'None' },
      { id: 'scarf', label: 'Scarf' },
      { id: 'tie', label: 'Necktie' },
      { id: 'jabot', label: 'Lace Jabot' },
      { id: 'cravat', label: 'Silk Cravat' },
      { id: 'fichu', label: 'Fichu Kerchief' },
      { id: 'choker', label: 'Choker' },
      { id: 'chain', label: 'Chain' },
      { id: 'studs', label: 'Studded Collar' }
    ],
    coatKind: [
      { id: 'none', label: 'None (Under Only)' },
      { id: 'tee', label: 'T-Shirt' },
      { id: 'croptop', label: 'Belly Crop Top' },
      { id: 'halter', label: 'Halter Crop Top' },
      { id: 'lacetop', label: 'Lace Top' },
      { id: 'bikini', label: 'Bikini Top' },
      { id: 'sundress', label: 'Summer Sundress' },
      { id: 'hoodie', label: 'Hoodie' },
      { id: 'blazer', label: 'Blazer' },
      { id: 'denim', label: 'Denim Jacket' },
      { id: 'leather', label: 'Leather Jacket' },
      { id: 'cardigan', label: 'Cardigan' },
      { id: 'trench', label: 'Trench Coat' },
      { id: 'overcoat', label: 'Overcoat' },
      { id: 'dress', label: 'Day Dress' },
      { id: 'coveralls', label: 'Coveralls' },
      { id: 'hiviz', label: 'Hi-Viz Vest' },
      { id: 'apron', label: 'Work Apron' },
      { id: 'driver', label: 'Bus Driver Coat' },
      { id: 'smock', label: 'Studio Smock' },
      { id: 'whites', label: 'Chef Whites' },
      { id: 'justaucorps', label: 'Justaucorps' },
      { id: 'goethe', label: 'Goethe Frock Coat' },
      { id: 'redingote', label: 'Redingote' },
      { id: 'empire', label: 'Empire Gown' },
      { id: 'robe', label: 'Court Robe' },
      { id: 'sack', label: 'Sack-Back Gown' },
      { id: 'moto', label: 'Moto Biker' },
      { id: 'battle', label: 'Battle Vest' },
      { id: 'longline', label: 'Longline Coat' },
      { id: 'rags', label: 'Layered Rags' }
    ],
    under: [
      { id: 'none', label: 'None (Bare Skin)' },
      { id: 'shirt', label: 'Button Shirt' },
      { id: 'turtleneck', label: 'Turtleneck' },
      { id: 'blouse', label: 'Blouse' },
      { id: 'croptop', label: 'Belly Crop Top' },
      { id: 'lacetop', label: 'Lace Camisole' },
      { id: 'bikini', label: 'Bikini Top' },
      { id: 'waistcoat', label: 'Waistcoat' },
      { id: 'stomacher', label: 'Stomacher' },
      { id: 'chemise', label: 'Chemise' },
      { id: 'mesh', label: 'Mesh Top' },
      { id: 'vest', label: 'Under Vest' }
    ],
    legs: [
      { id: 'trousers', label: 'Trousers' },
      { id: 'jeans', label: 'Jeans' },
      { id: 'skirt', label: 'Skirt' },
      { id: 'shorts', label: 'Shorts' },
      { id: 'hotpants', label: 'Hot Pants' },
      { id: 'bikini_bottom', label: 'Bikini Bottom' },
      { id: 'hotpants_stockings', label: 'Hot Pants & Stockings' },
      { id: 'hotpants_socks', label: 'Hot Pants & Knee Socks' },
      { id: 'fishnets', label: 'Fishnet Leggings' },
      { id: 'hotpants_fishnets', label: 'Hot Pants & Fishnets' },
      { id: 'miniskirt_stockings', label: 'Miniskirt & Stockings' },
      { id: 'breeches', label: 'Knee Breeches' },
      { id: 'ripped', label: 'Ripped Jeans' },
      { id: 'patched', label: 'Patched Trousers' }
    ],
    shoes: [
      { id: 'shoes', label: 'Classic Shoes' },
      { id: 'sneakers', label: 'Sneakers' },
      { id: 'sandals', label: 'Strappy Sandals' },
      { id: 'barefoot', label: 'Barefoot' },
      { id: 'boots', label: 'Boots' },
      { id: 'oxfords', label: 'Oxfords' },
      { id: 'heels', label: 'Heels' },
      { id: 'buckled', label: 'Buckled Shoes' },
      { id: 'slippers', label: 'Court Slippers' },
      { id: 'combat', label: 'Combat Boots' },
      { id: 'worn', label: 'Worn Shoes' },
      { id: 'workboots', label: 'Work Boots' }
    ],
    wrap: [
      { id: 'none', label: 'None' },
      { id: 'sarong', label: 'Beach Sarong' },
      { id: 'shawl', label: 'Shawl' },
      { id: 'capelet', label: 'Capelet' },
      { id: 'blanket', label: 'Blanket Wrap' }
    ],
    prop: [
      { id: 'none', label: 'None' },
      { id: 'satchel', label: 'Satchel' },
      { id: 'book', label: 'Book' },
      { id: 'umbrella', label: 'Umbrella' },
      { id: 'backpack', label: 'Backpack' },
      { id: 'fan', label: 'Hand Fan' },
      { id: 'letters', label: 'Tied Letters' },
      { id: 'stick', label: 'Walking Stick' },
      { id: 'bottle', label: 'Bottle' },
      { id: 'bundle', label: 'Cloth Bundle' },
      { id: 'toolbox', label: 'Toolbox' },
      { id: 'clipboard', label: 'Clipboard' }
    ],
    face: [
      { id: 'none', label: 'Natural' },
      { id: 'liner', label: 'Eyeliner' },
      { id: 'stud', label: 'Face Stud' },
      { id: 'brow', label: 'Brow Piercing' },
      { id: 'stubble', label: 'Stubble' },
      { id: 'beard', label: 'Full Beard' }
    ]
  };

  // ===========================================================================
  // 47 CURATED WHOLE-LOOK OUTFIT STAMPS ACROSS 6 RACKS
  // Casual, Work, Summer, Baroque (incl. Goethe & Charlotte), Punk & Bum!
  // Applying a stamp updates ONLY costume/garment/palette fields — never identity.
  // ===========================================================================
  const OUTFIT_STAMPS = [
    // --- CASUAL (7) ---
    {
      id: 'cas_spaziergaenger', era: 'casual', name: 'Ilmpark Overcoat',
      note: 'Wool coat, scarf, oxfords & book',
      patch: {
        era: 'casual', coatKind: 'overcoat', under: 'shirt', legs: 'trousers', shoes: 'oxfords',
        headwear: 'beret', neckwear: 'scarf', wrap: 'none', prop: 'book',
        coat: '#2d4a3f', shirtColor: '#f5f1e6', trousers: '#242930', hatColor: '#8c6828'
      }
    },
    {
      id: 'cas_bauhaus', era: 'casual', name: 'Bauhaus Denim',
      note: 'Denim jacket, tee, cap & backpack',
      patch: {
        era: 'casual', coatKind: 'denim', under: 'shirt', legs: 'jeans', shoes: 'sneakers',
        headwear: 'cap', neckwear: 'none', wrap: 'none', prop: 'backpack',
        coat: '#3d5a8a', shirtColor: '#f7f4ee', trousers: '#243044', hatColor: '#1e3a5f'
      }
    },
    {
      id: 'cas_karin_trench', era: 'casual', name: 'Weimar Trench',
      note: 'Beige belted trench, burgundy beret & scarf, boots & umbrella',
      patch: {
        era: 'casual', coatKind: 'trench', under: 'turtleneck', legs: 'trousers', shoes: 'boots',
        headwear: 'beret', neckwear: 'scarf', wrap: 'none', prop: 'umbrella',
        coat: '#b59d78', shirtColor: '#2a2826', trousers: '#2d3138', hatColor: '#6b2029',
        hairStyle: 'bun'
      }
    },
    {
      id: 'cas_regen', era: 'casual', name: 'Rainy Trench',
      note: 'Belted trench, turtleneck & umbrella',
      patch: {
        era: 'casual', coatKind: 'trench', under: 'turtleneck', legs: 'trousers', shoes: 'boots',
        headwear: 'fedora', neckwear: 'none', wrap: 'none', prop: 'umbrella',
        coat: '#b59d78', shirtColor: '#2a2826', trousers: '#2d3138', hatColor: '#4a4038'
      }
    },
    {
      id: 'cas_cafe', era: 'casual', name: 'Markt Blazer',
      note: 'Tailored blazer, glasses & satchel',
      patch: {
        era: 'casual', coatKind: 'blazer', under: 'turtleneck', legs: 'trousers', shoes: 'oxfords',
        headwear: 'glasses', neckwear: 'none', wrap: 'none', prop: 'satchel',
        coat: '#4a4038', shirtColor: '#ebe5da', trousers: '#22262c', hatColor: '#2a241e'
      }
    },
    {
      id: 'cas_theater', era: 'casual', name: 'Theater Evening',
      note: 'Day dress, shawl, heels & purse',
      patch: {
        era: 'casual', coatKind: 'dress', under: 'blouse', legs: 'skirt', shoes: 'heels',
        headwear: 'none', neckwear: 'none', wrap: 'shawl', prop: 'satchel',
        coat: '#6b2029', shirtColor: '#f2e8dc', trousers: '#6b2029', hatColor: '#c49a38'
      }
    },
    {
      id: 'cas_sommer', era: 'casual', name: 'Summer Flaneur',
      note: 'Crisp tee, shorts, shades & sneakers',
      patch: {
        era: 'casual', coatKind: 'tee', under: 'none', legs: 'shorts', shoes: 'sneakers',
        headwear: 'sunglasses', neckwear: 'none', wrap: 'none', prop: 'none',
        coat: '#e8e2d5', shirtColor: '#e8e2d5', trousers: '#5d6b5e', hatColor: '#1a1a1c'
      }
    },
    {
      id: 'cas_knit', era: 'casual', name: 'Autumn Cardigan',
      note: 'Open knit cardigan, beanie & satchel',
      patch: {
        era: 'casual', coatKind: 'cardigan', under: 'blouse', legs: 'jeans', shoes: 'boots',
        headwear: 'beanie', neckwear: 'scarf', wrap: 'none', prop: 'satchel',
        coat: '#8c4b32', shirtColor: '#f5f1e6', trousers: '#2b3a4d', hatColor: '#4a3a2c'
      }
    },

    // --- WORK (7) ---
    {
      id: 'wrk_driver', era: 'work', name: 'Linie 2 Driver',
      note: 'Transit coat, peaked cap, tie & clipboard',
      patch: {
        era: 'work', coatKind: 'driver', under: 'shirt', legs: 'trousers', shoes: 'oxfords',
        headwear: 'peaked', neckwear: 'tie', wrap: 'none', prop: 'clipboard',
        coat: '#1e3554', shirtColor: '#d9e5f2', trousers: '#19222e', hatColor: '#1a2c44'
      }
    },
    {
      id: 'wrk_bau', era: 'work', name: 'Site Engineer',
      note: 'Coveralls, yellow hard hat & toolbox',
      patch: {
        era: 'work', coatKind: 'coveralls', under: 'shirt', legs: 'trousers', shoes: 'workboots',
        headwear: 'hardhat', neckwear: 'none', wrap: 'none', prop: 'toolbox',
        coat: '#2b4770', shirtColor: '#e5e0d5', trousers: '#2b4770', hatColor: '#e2b724'
      }
    },
    {
      id: 'wrk_hiviz', era: 'work', name: 'Street Crew Hi-Viz',
      note: 'Reflective vest, visor & clipboard',
      patch: {
        era: 'work', coatKind: 'hiviz', under: 'shirt', legs: 'trousers', shoes: 'workboots',
        headwear: 'visor', neckwear: 'none', wrap: 'none', prop: 'clipboard',
        coat: '#c9d622', shirtColor: '#2d343d', trousers: '#242930', hatColor: '#242930'
      }
    },
    {
      id: 'wrk_chef', era: 'work', name: 'Weimar Baker & Chef',
      note: 'Double-breasted whites, toque & apron',
      patch: {
        era: 'work', coatKind: 'whites', under: 'shirt', legs: 'trousers', shoes: 'shoes',
        headwear: 'toque', neckwear: 'scarf', wrap: 'none', prop: 'none',
        coat: '#f5f4f0', shirtColor: '#f5f4f0', trousers: '#26282b', hatColor: '#f5f4f0'
      }
    },
    {
      id: 'wrk_restaurator', era: 'work', name: 'Atelier Restorer',
      note: 'Linen smock, beret, glasses & satchel',
      patch: {
        era: 'work', coatKind: 'smock', under: 'shirt', legs: 'trousers', shoes: 'boots',
        headwear: 'beret', neckwear: 'none', wrap: 'none', prop: 'satchel',
        coat: '#8b7e6a', shirtColor: '#f0ebe0', trousers: '#38342e', hatColor: '#3a342c'
      }
    },
    {
      id: 'wrk_markt', era: 'work', name: 'Market Vendor',
      note: 'Heavy canvas apron, shirt & flat cap',
      patch: {
        era: 'work', coatKind: 'apron', under: 'shirt', legs: 'jeans', shoes: 'workboots',
        headwear: 'cap', neckwear: 'none', wrap: 'none', prop: 'clipboard',
        coat: '#344c3c', shirtColor: '#ebe3d5', trousers: '#2f3d4c', hatColor: '#423930'
      }
    },
    {
      id: 'wrk_gaertner', era: 'work', name: 'Park Gardener',
      note: 'Green work overalls, visor & stick',
      patch: {
        era: 'work', coatKind: 'coveralls', under: 'shirt', legs: 'trousers', shoes: 'workboots',
        headwear: 'cap', neckwear: 'scarf', wrap: 'none', prop: 'stick',
        coat: '#3f5234', shirtColor: '#ded5c3', trousers: '#3f5234', hatColor: '#3b4a30'
      }
    },

    // --- SUMMER (8 — Bikinis, Belly Tops, Hot Pants, Stockings, Fishnets & Lace!) ---
    {
      id: 'sum_bikini', era: 'summer', name: 'Ilm Beach Bikini',
      note: 'Coral two-piece bikini, straw sun hat & barefoot',
      patch: {
        era: 'summer', coatKind: 'bikini', under: 'none', legs: 'bikini_bottom', shoes: 'barefoot',
        headwear: 'sunhat', neckwear: 'none', wrap: 'none', prop: 'none',
        coat: '#d94e4e', shirtColor: '#d94e4e', trousers: '#d94e4e', hatColor: '#e2cba0'
      }
    },
    {
      id: 'sum_sarong', era: 'summer', name: 'Riviera Sarong Bikini',
      note: 'Turquoise bikini, sheer beach sarong, shades & sandals',
      patch: {
        era: 'summer', coatKind: 'bikini', under: 'none', legs: 'bikini_bottom', shoes: 'sandals',
        headwear: 'sunglasses', neckwear: 'none', wrap: 'sarong', prop: 'none',
        coat: '#2c8c99', shirtColor: '#2c8c99', trousers: '#2c8c99', hatColor: '#f5efe2'
      }
    },
    {
      id: 'sum_crop_hot', era: 'summer', name: 'Belly Crop & Hot Pants',
      note: 'Midriff crop top, denim hot pants, shades & sneakers',
      patch: {
        era: 'summer', coatKind: 'croptop', under: 'none', legs: 'hotpants', shoes: 'sneakers',
        headwear: 'sunglasses', neckwear: 'none', wrap: 'none', prop: 'satchel',
        coat: '#e8c85a', shirtColor: '#e8c85a', trousers: '#3d5a8a', hatColor: '#1b1b1e'
      }
    },
    {
      id: 'sum_lace_fishnet', era: 'summer', name: 'Lace Top & Fishnets',
      note: 'Ivory openwork lace top, hot pants, fishnet leggings & boots',
      patch: {
        era: 'summer', coatKind: 'lacetop', under: 'none', legs: 'hotpants_fishnets', shoes: 'combat',
        headwear: 'none', neckwear: 'choker', wrap: 'none', prop: 'none',
        coat: '#f5f1e6', shirtColor: '#f5f1e6', trousers: '#1d1e22', hatColor: '#1b1b1e'
      }
    },
    {
      id: 'sum_stockings', era: 'summer', name: 'Halter & Stockings',
      note: 'Belly halter top, dark hot pants, thigh-high stockings & heels',
      patch: {
        era: 'summer', coatKind: 'halter', under: 'none', legs: 'hotpants_stockings', shoes: 'heels',
        headwear: 'none', neckwear: 'choker', wrap: 'none', prop: 'satchel',
        coat: '#6b2029', shirtColor: '#6b2029', trousers: '#1c1d21', hatColor: '#1b191c'
      }
    },
    {
      id: 'sum_socks', era: 'summer', name: 'Varsity Crop & Socks',
      note: 'Belly crop top, hot pants, striped knee socks, visor & sneakers',
      patch: {
        era: 'summer', coatKind: 'croptop', under: 'none', legs: 'hotpants_socks', shoes: 'sneakers',
        headwear: 'visor', neckwear: 'none', wrap: 'none', prop: 'backpack',
        coat: '#d94e4e', shirtColor: '#f5f1e6', trousers: '#2b4570', hatColor: '#d94e4e'
      }
    },
    {
      id: 'sum_lace_mini', era: 'summer', name: 'Lace & Miniskirt',
      note: 'Delicate lace top, miniskirt, thigh-high stockings & sandals',
      patch: {
        era: 'summer', coatKind: 'lacetop', under: 'none', legs: 'miniskirt_stockings', shoes: 'sandals',
        headwear: 'none', neckwear: 'none', wrap: 'none', prop: 'fan',
        coat: '#f5f1e6', shirtColor: '#f5f1e6', trousers: '#6c344c', hatColor: '#242126'
      }
    },
    {
      id: 'sum_fishnet_club', era: 'summer', name: 'Black Lace & Fishnets',
      note: 'Black lace top, full fishnet leggings, choker & heels',
      patch: {
        era: 'summer', coatKind: 'lacetop', under: 'none', legs: 'fishnets', shoes: 'heels',
        headwear: 'none', neckwear: 'chain', wrap: 'none', prop: 'none',
        coat: '#1b1b1e', shirtColor: '#1b1b1e', trousers: '#1b1b1e', hatColor: '#1b1b1e'
      }
    },
    {
      id: 'sum_sundress', era: 'summer', name: 'Weimar Park Sundress',
      note: 'Breezy coral sundress, wide straw sun hat & strappy sandals',
      patch: {
        era: 'summer', coatKind: 'sundress', under: 'none', legs: 'shorts', shoes: 'sandals',
        headwear: 'sunhat', neckwear: 'none', wrap: 'none', prop: 'satchel',
        coat: '#e88a78', shirtColor: '#e88a78', trousers: '#e88a78', hatColor: '#e2cba0'
      }
    },
    {
      id: 'sum_cardi_lace', era: 'summer', name: 'Cardigan & Lace Cami',
      note: 'Open knit cardigan over lace camisole, hot pants & stockings',
      patch: {
        era: 'summer', coatKind: 'cardigan', under: 'lacetop', legs: 'hotpants_stockings', shoes: 'boots',
        headwear: 'beret', neckwear: 'none', wrap: 'none', prop: 'satchel',
        coat: '#c49a38', shirtColor: '#f5f1e6', trousers: '#243044', hatColor: '#1b191c'
      }
    },

    // --- BAROQUE & KLASSIK (8 — Goethe & Charlotte among many!) ---
    {
      id: 'bar_goethe', era: 'baroque', name: 'Goethe Frock Coat',
      note: 'Dark cutaway coat, buff waistcoat, jabot & breeches',
      patch: {
        era: 'baroque', coatKind: 'goethe', under: 'waistcoat', legs: 'breeches', shoes: 'buckled',
        headwear: 'none', neckwear: 'jabot', wrap: 'none', prop: 'letters',
        coat: '#1e242b', shirtColor: '#d9c48c', trousers: '#2b2824', hatColor: '#1b1a18',
        hairStyle: 'queue'
      }
    },
    {
      id: 'bar_charlotte', era: 'baroque', name: 'Charlotte Empire Gown',
      note: 'High-waisted Empire dress, fichu, shawl & fan',
      patch: {
        era: 'baroque', coatKind: 'empire', under: 'chemise', legs: 'skirt', shoes: 'slippers',
        headwear: 'none', neckwear: 'fichu', wrap: 'shawl', prop: 'fan',
        coat: '#d7cab6', shirtColor: '#f7f3ea', trousers: '#d7cab6', hatColor: '#8c3b2b',
        hairStyle: 'updo'
      }
    },
    {
      id: 'bar_hofdame', era: 'baroque', name: 'Weimar Court Robe',
      note: 'Wide pannier silk gown, stomacher & fontange',
      patch: {
        era: 'baroque', coatKind: 'robe', under: 'stomacher', legs: 'skirt', shoes: 'slippers',
        headwear: 'fontange', neckwear: 'fichu', wrap: 'none', prop: 'fan',
        coat: '#dfd8cc', shirtColor: '#f7f4ec', trousers: '#dfd8cc', hatColor: '#f0eadc',
        hairStyle: 'powdered'
      }
    },
    {
      id: 'bar_justaucorps', era: 'baroque', name: 'Ducal Justaucorps',
      note: 'Gold-braided court coat, tricorn & powdered wig',
      patch: {
        era: 'baroque', coatKind: 'justaucorps', under: 'waistcoat', legs: 'breeches', shoes: 'buckled',
        headwear: 'tricorn', neckwear: 'jabot', wrap: 'none', prop: 'stick',
        coat: '#5c222a', shirtColor: '#d9be78', trousers: '#382a24', hatColor: '#1b1816',
        hairStyle: 'powdered'
      }
    },
    {
      id: 'bar_redingote', era: 'baroque', name: 'Enlightenment Redingote',
      note: 'Caped riding coat, bicorne, cravat & walking stick',
      patch: {
        era: 'baroque', coatKind: 'redingote', under: 'waistcoat', legs: 'breeches', shoes: 'boots',
        headwear: 'bicorne', neckwear: 'cravat', wrap: 'none', prop: 'stick',
        coat: '#26384a', shirtColor: '#e5dac2', trousers: '#c7b89c', hatColor: '#1b1a1c',
        hairStyle: 'queue'
      }
    },
    {
      id: 'bar_sack', era: 'baroque', name: 'Rococo Sack-Back',
      note: 'Pleated silk Watteau gown, poke bonnet & slippers',
      patch: {
        era: 'baroque', coatKind: 'sack', under: 'stomacher', legs: 'skirt', shoes: 'slippers',
        headwear: 'bonnet', neckwear: 'fichu', wrap: 'none', prop: 'book',
        coat: '#6b7e8c', shirtColor: '#f5eee0', trousers: '#6b7e8c', hatColor: '#d8ccb4',
        hairStyle: 'updo'
      }
    },
    {
      id: 'bar_musikant', era: 'baroque', name: 'Kapellmeister Coat',
      note: 'Forest tailcoat, waistcoat, cravat & letters',
      patch: {
        era: 'baroque', coatKind: 'goethe', under: 'waistcoat', legs: 'breeches', shoes: 'buckled',
        headwear: 'none', neckwear: 'cravat', wrap: 'none', prop: 'book',
        coat: '#243d32', shirtColor: '#e8d8b0', trousers: '#24221e', hatColor: '#1c1917',
        hairStyle: 'queue'
      }
    },
    {
      id: 'bar_kavalier', era: 'baroque', name: 'Night Watch Cavalier',
      note: 'Shoulder capelet, tricorn, tall boots & stick',
      patch: {
        era: 'baroque', coatKind: 'justaucorps', under: 'shirt', legs: 'breeches', shoes: 'boots',
        headwear: 'tricorn', neckwear: 'cravat', wrap: 'capelet', prop: 'stick',
        coat: '#262328', shirtColor: '#ece4d4', trousers: '#242220', hatColor: '#191718',
        hairStyle: 'long'
      }
    },

    // --- PUNK (7) ---
    {
      id: 'pnk_iro', era: 'punk', name: 'Classic Mohawk Punk',
      note: 'Moto leather, studded collar, ripped jeans & combat',
      patch: {
        era: 'punk', coatKind: 'moto', under: 'mesh', legs: 'ripped', shoes: 'combat',
        headwear: 'none', neckwear: 'studs', wrap: 'none', prop: 'none',
        coat: '#1c1c20', shirtColor: '#2b2429', trousers: '#1e2430', hatColor: '#8c222e',
        hairStyle: 'mohawk', face: 'stud'
      }
    },
    {
      id: 'pnk_battle', era: 'punk', name: 'Crust Battle Vest',
      note: 'Studded vest over mesh, chain, patched pants & bottle',
      patch: {
        era: 'punk', coatKind: 'battle', under: 'mesh', legs: 'patched', shoes: 'combat',
        headwear: 'bandana', neckwear: 'chain', wrap: 'none', prop: 'bottle',
        coat: '#262b33', shirtColor: '#1b1a1e', trousers: '#252428', hatColor: '#7a1f28',
        hairStyle: 'liberty', face: 'brow'
      }
    },
    {
      id: 'pnk_postpunk', era: 'punk', name: 'Post-Punk Longline',
      note: 'Slim long coat, choker, eyeliner & boots',
      patch: {
        era: 'punk', coatKind: 'longline', under: 'turtleneck', legs: 'trousers', shoes: 'combat',
        headwear: 'none', neckwear: 'choker', wrap: 'none', prop: 'satchel',
        coat: '#1a191f', shirtColor: '#2d2933', trousers: '#17171a', hatColor: '#1a191f',
        hairStyle: 'undercut', face: 'liner'
      }
    },
    {
      id: 'pnk_liberty', era: 'punk', name: 'Liberty Spikes Leather',
      note: 'Leather jacket, spikes, chain & ripped denim',
      patch: {
        era: 'punk', coatKind: 'leather', under: 'shirt', legs: 'ripped', shoes: 'combat',
        headwear: 'none', neckwear: 'chain', wrap: 'none', prop: 'backpack',
        coat: '#211c1d', shirtColor: '#8a232e', trousers: '#1f2836', hatColor: '#1c1c1e',
        hairStyle: 'liberty', face: 'stud'
      }
    },
    {
      id: 'pnk_twotone', era: 'punk', name: 'Two-Tone Ska',
      note: 'Sharp dark blazer, thin tie, shades & oxfords',
      patch: {
        era: 'punk', coatKind: 'blazer', under: 'shirt', legs: 'trousers', shoes: 'oxfords',
        headwear: 'sunglasses', neckwear: 'tie', wrap: 'none', prop: 'none',
        coat: '#1b1b1e', shirtColor: '#f5f5f5', trousers: '#1c1d21', hatColor: '#141416',
        hairStyle: 'undercut', face: 'none'
      }
    },
    {
      id: 'pnk_street', era: 'punk', name: 'Anarcho Street Hoodie',
      note: 'Dark hoodie, bandana, backpack & worn sneakers',
      patch: {
        era: 'punk', coatKind: 'hoodie', under: 'vest', legs: 'ripped', shoes: 'sneakers',
        headwear: 'bandana', neckwear: 'studs', wrap: 'none', prop: 'backpack',
        coat: '#222226', shirtColor: '#363338', trousers: '#242428', hatColor: '#91242c',
        hairStyle: 'buzz', face: 'brow'
      }
    },
    {
      id: 'pnk_glam', era: 'punk', name: 'Goth-Punk Moto',
      note: 'Burgundy moto, choker, skirt & tall combat boots',
      patch: {
        era: 'punk', coatKind: 'moto', under: 'mesh', legs: 'skirt', shoes: 'combat',
        headwear: 'none', neckwear: 'choker', wrap: 'none', prop: 'none',
        coat: '#521b26', shirtColor: '#1c1a1e', trousers: '#1a181c', hatColor: '#1a181c',
        hairStyle: 'bangs', face: 'liner'
      }
    },

    // --- BUM / LIVING ROUGH (7) ---
    {
      id: 'bum_winter', era: 'bum', name: 'Layered Winter Coat',
      note: 'Heavy coat, knit beanie, blanket wrap & bundle',
      patch: {
        era: 'bum', coatKind: 'overcoat', under: 'vest', legs: 'patched', shoes: 'worn',
        headwear: 'beanie', neckwear: 'scarf', wrap: 'blanket', prop: 'bundle',
        coat: '#4c463c', shirtColor: '#696256', trousers: '#38342e', hatColor: '#524438',
        hairStyle: 'unkempt', face: 'beard'
      }
    },
    {
      id: 'bum_rags', era: 'bum', name: 'Patched Wanderer',
      note: 'Layered rags, patched trousers, stick & worn boots',
      patch: {
        era: 'bum', coatKind: 'rags', under: 'vest', legs: 'patched', shoes: 'worn',
        headwear: 'none', neckwear: 'scarf', wrap: 'none', prop: 'stick',
        coat: '#5c5346', shirtColor: '#7a7060', trousers: '#3e3a32', hatColor: '#4a4035',
        hairStyle: 'matted', face: 'stubble'
      }
    },
    {
      id: 'bum_night', era: 'bum', name: 'Night Blanket Hood',
      note: 'Hooded coat, wool blanket, matted hair & bottle',
      patch: {
        era: 'bum', coatKind: 'hoodie', under: 'shirt', legs: 'patched', shoes: 'worn',
        headwear: 'hood', neckwear: 'none', wrap: 'blanket', prop: 'bottle',
        coat: '#3d403c', shirtColor: '#6e6a60', trousers: '#303330', hatColor: '#594c3e',
        hairStyle: 'matted', face: 'beard'
      }
    },
    {
      id: 'bum_trench', era: 'bum', name: 'Weathered Trench',
      note: 'Faded trench coat, scarf, satchel & worn boots',
      patch: {
        era: 'bum', coatKind: 'trench', under: 'turtleneck', legs: 'patched', shoes: 'boots',
        headwear: 'beanie', neckwear: 'scarf', wrap: 'none', prop: 'satchel',
        coat: '#6e6656', shirtColor: '#4a4740', trousers: '#36332c', hatColor: '#3d372e',
        hairStyle: 'unkempt', face: 'beard'
      }
    },
    {
      id: 'bum_station', era: 'bum', name: 'Station Drifter',
      note: 'Worn hoodie, beanie, backpack & bottle',
      patch: {
        era: 'bum', coatKind: 'hoodie', under: 'vest', legs: 'ripped', shoes: 'worn',
        headwear: 'beanie', neckwear: 'none', wrap: 'none', prop: 'backpack',
        coat: '#4a433e', shirtColor: '#69625a', trousers: '#33363b', hatColor: '#403830',
        hairStyle: 'unkempt', face: 'stubble'
      }
    },
    {
      id: 'bum_summer', era: 'bum', name: 'Summer Road Kit',
      note: 'Faded vest, bandana, patched trousers & cloth bundle',
      patch: {
        era: 'bum', coatKind: 'none', under: 'vest', legs: 'patched', shoes: 'worn',
        headwear: 'bandana', neckwear: 'none', wrap: 'none', prop: 'bundle',
        coat: '#5c5244', shirtColor: '#7a7265', trousers: '#423d35', hatColor: '#695745',
        hairStyle: 'matted', face: 'stubble'
      }
    },
    {
      id: 'bum_shawl', era: 'bum', name: 'Ilm Bridge Rags',
      note: 'Tattered coat, shoulder shawl, hood & walking stick',
      patch: {
        era: 'bum', coatKind: 'rags', under: 'turtleneck', legs: 'patched', shoes: 'worn',
        headwear: 'hood', neckwear: 'scarf', wrap: 'shawl', prop: 'stick',
        coat: '#484a45', shirtColor: '#66635b', trousers: '#363632', hatColor: '#5c4d3c',
        hairStyle: 'matted', face: 'none'
      }
    }
  ];

  const NPC_DEFAULTS = {
    epithet: 'Weimarer Passant',
    description: 'Custom figure for the streets of Weimar.',
    frame: 'masculine',
    body: 'standing',
    ghost: false,
    era: 'casual',
    vision: 1.0,
    eye: 1.70,
    speed: 4.2,
    canJump: true,
    skin: '#e8c4a2',
    hair: '#3b2a1a',
    hairStyle: 'crop',
    coat: '#4a4038',
    shirtColor: '#f5f1e6',
    trousers: '#242930',
    hatColor: '#2a241e',
    headwear: 'none',
    neckwear: 'none',
    coatKind: 'overcoat',
    under: 'shirt',
    legs: 'trousers',
    shoes: 'oxfords',
    wrap: 'none',
    face: 'none',
    prop: 'none',
    role: 'pedestrian',
    behavior: 'wander',
    wander: 10,
    placeId: 'markt',
    patrolPlaceId: 'herder',
    lines: ['Guten Tag in Weimar.']
  };

  function createNpc(partial) {
    return Object.assign({}, NPC_DEFAULTS, partial, {
      lines: Array.isArray(partial && partial.lines) ? partial.lines.slice() : NPC_DEFAULTS.lines.slice()
    });
  }

  // ===========================================================================
  // STARTING ROSTER: ONLY THE LINIE 2 BUS DRIVER & LINIE 2 PASSENGERS!
  // (Per confirmed user decision — no other premade characters.)
  // ===========================================================================
  const OPENING_BUS_CREW = [
    createNpc({
      id: 'uwe_keller',
      name: 'Uwe Keller',
      epithet: 'Busfahrer · Linie 2',
      description: 'Drives the hydrogen Solaris Urbino 12 along Linie 2 and assists wheelchair passengers at door two.',
      body: 'standing',
      era: 'work',
      skin: '#e0b090',
      hair: '#6e6a64',
      hairStyle: 'side',
      coat: '#1e3554',
      shirtColor: '#d9e5f2',
      trousers: '#19222e',
      hatColor: '#1a2c44',
      headwear: 'peaked',
      neckwear: 'tie',
      coatKind: 'driver',
      under: 'shirt',
      legs: 'trousers',
      shoes: 'oxfords',
      prop: 'clipboard',
      face: 'stubble',
      role: 'driver',
      behavior: 'idle',
      wander: 3,
      placeId: 'goetheplatz',
      patrolPlaceId: 'bodelschwingh',
      lines: [
        'Linie 2 Richtung Shakespearestraße — bitte einsteigen.',
        'Die Rollstuhlrampe klappe ich an Tür zwei sofort aus.'
      ]
    }),
    createNpc({
      id: 'lena_vogt',
      name: 'Lena Vogt',
      epithet: 'Fahrgast · Linie 2',
      description: 'Waits at Goetheplatz for the Linie 2 hydrogen bus. Boards via the ramp at door two.',
      frame: 'feminine',
      body: 'wheelchair',
      era: 'casual',
      eye: 1.25,
      speed: 3.4,
      canJump: false,
      skin: '#f3d5c4',
      hair: '#6b4428',
      hairStyle: 'braids',
      coat: '#1e3a5f',
      shirtColor: '#f5f1e6',
      trousers: '#1c2128',
      hatColor: '#1e3a5f',
      headwear: 'none',
      neckwear: 'none',
      coatKind: 'hoodie',
      under: 'shirt',
      legs: 'jeans',
      shoes: 'sneakers',
      prop: 'satchel',
      role: 'passenger',
      behavior: 'wait_stop',
      wander: 2,
      placeId: 'goetheplatz',
      patrolPlaceId: 'gropius',
      lines: [
        'Zwei Minuten noch, wenn der Fahrplan stimmt.',
        'Die Rampe ist an Tür zwei.'
      ]
    }),
    createNpc({
      id: 'karin_lindner',
      name: 'Karin Lindner',
      epithet: 'Fahrgast · Gropiusstraße',
      description: 'Commutes along Gropiusstraße toward Goetheplatz in a belted rain trench.',
      frame: 'feminine',
      body: 'standing',
      era: 'casual',
      skin: '#d4a574',
      hair: '#3b2a1a',
      hairStyle: 'bun',
      coat: '#b59d78',
      shirtColor: '#2a2826',
      trousers: '#2d3138',
      hatColor: '#6b2029',
      headwear: 'beret',
      neckwear: 'scarf',
      coatKind: 'trench',
      under: 'turtleneck',
      legs: 'trousers',
      shoes: 'boots',
      prop: 'umbrella',
      role: 'passenger',
      behavior: 'wait_stop',
      wander: 2,
      placeId: 'gropius',
      patrolPlaceId: 'goetheplatz',
      lines: [
        'Heute weht es ganz schön an der Gropiusstraße.',
        'Der Wasserstoffbus fährt wunderbar leise.'
      ]
    }),
    createNpc({
      id: 'martin_krause',
      name: 'Martin Krause',
      epithet: 'Fahrgast · Shakespearestraße',
      description: 'Waits at the Shakespearestraße terminus with a white cane and 20% tunnel sight.',
      body: 'cane',
      era: 'casual',
      vision: 0.2,
      eye: 1.68,
      speed: 3.0,
      skin: '#8d5524',
      hair: '#1a120c',
      hairStyle: 'crop',
      coat: '#3a342c',
      shirtColor: '#d7dbe2',
      trousers: '#243044',
      hatColor: '#2a241e',
      headwear: 'fedora',
      neckwear: 'scarf',
      coatKind: 'overcoat',
      under: 'shirt',
      legs: 'trousers',
      shoes: 'oxfords',
      role: 'passenger',
      behavior: 'wait_stop',
      wander: 2,
      placeId: 'shakespeare',
      patrolPlaceId: 'goetheplatz',
      lines: [
        'Der Stock findet die Bordsteinkante, bevor ich es tue.',
        'Fährt der Bus gleich Richtung Bodelschwinghstraße?'
      ]
    }),
    createNpc({
      id: 'tarik_demir',
      name: 'Tarik Demir',
      epithet: 'Fahrgast · Bodelschwinghstraße',
      description: 'Rides Linie 2 from Bodelschwinghstraße back into the town center.',
      body: 'standing',
      era: 'casual',
      skin: '#c68642',
      hair: '#1a120c',
      hairStyle: 'curls',
      coat: '#3d5a8a',
      shirtColor: '#f5f1e6',
      trousers: '#243044',
      hatColor: '#2f3238',
      headwear: 'beanie',
      neckwear: 'none',
      coatKind: 'denim',
      under: 'shirt',
      legs: 'jeans',
      shoes: 'sneakers',
      prop: 'backpack',
      role: 'passenger',
      behavior: 'wait_stop',
      wander: 3,
      placeId: 'bodelschwingh',
      patrolPlaceId: 'goetheplatz',
      lines: [
        'Von der Bodelschwinghstraße direkt bis zum Goetheplatz.',
        'Am Nachmittag ist die Linie 2 immer gut besucht.'
      ]
    })
  ];

  function getPlaceById(id) {
    return WEIMAR_PLACES.find(p => p.id === id) || WEIMAR_PLACES[0];
  }

  function toGameNpc(npc) {
    const place = getPlaceById(npc.placeId);
    const patrolPlace = npc.behavior === 'patrol' ? getPlaceById(npc.patrolPlaceId) : null;
    return {
      id: npc.id,
      name: npc.name,
      title: npc.epithet || 'Passant',
      desc: npc.description || '',
      vision: Number(npc.vision ?? 1),
      eye: Number(npc.eye ?? 1.7),
      speed: Number(npc.speed ?? 4.2),
      canJump: Boolean(npc.canJump),
      wheelchair: npc.body === 'wheelchair',
      cane: npc.body === 'cane',
      frame: npc.frame === 'feminine' ? 'feminine' : 'masculine',
      bald: npc.hairStyle === 'bald',
      ghost: Boolean(npc.ghost),
      era: npc.era || 'casual',
      hairStyle: npc.hairStyle || 'crop',
      headwear: npc.headwear || 'none',
      neckwear: npc.neckwear || 'none',
      coatKind: npc.coatKind || 'overcoat',
      under: npc.under || 'shirt',
      legs: npc.legs || 'trousers',
      shoes: npc.shoes || 'shoes',
      wrap: npc.wrap || 'none',
      face: npc.face || 'none',
      prop: npc.prop || 'none',
      role: npc.role || 'pedestrian',
      behavior: npc.behavior || 'idle',
      wanderRadius: Number(npc.wander ?? 8),
      colors: {
        coat: npc.coat || '#4a4038',
        skin: npc.skin || '#e8c4a2',
        trousers: npc.trousers || '#1c2128',
        hair: npc.hair || '#3b2a1a',
        hat: npc.headwear && npc.headwear !== 'none' ? (npc.hatColor || '#1a140c') : null,
        shirt: npc.shirtColor || '#f5f1e6'
      },
      place: { id: place.id, name: place.name, lat: place.lat, lon: place.lon },
      patrolPlace: patrolPlace ? { id: patrolPlace.id, name: patrolPlace.name, lat: patrolPlace.lat, lon: patrolPlace.lon } : null,
      dialogue: Array.isArray(npc.lines) && npc.lines.length ? npc.lines.slice() : ['Guten Tag.']
    };
  }

  // ===========================================================================
  // PROCEDURAL 3D FIGURE & COSTUME BUILDER (Shared by Studio & Weimar 3D!)
  // Every single body, frame (masculine blocky / feminine hourglass), hair,
  // headwear, neckwear, coat, under, leg, shoe, wrap, prop, face mark, and
  // ghost option builds distinct, clean PBR geometry.
  // ===========================================================================
  function buildFigurenkammerFigure(THREE, spec, materialOverride) {
    const isGameNpc = Boolean(spec && spec.colors);
    const body = isGameNpc ? (spec.wheelchair ? 'wheelchair' : (spec.cane ? 'cane' : 'standing')) : (spec.body || 'standing');
    const isFem = (spec && spec.frame) === 'feminine';
    const ghost = Boolean(spec.ghost);
    const colors = isGameNpc ? spec.colors : {
      coat: spec.coat || '#4a4038',
      skin: spec.skin || '#e8c4a2',
      trousers: spec.trousers || '#1c2128',
      hair: spec.hair || '#3b2a1a',
      hat: spec.hatColor || '#1a140c',
      shirt: spec.shirtColor || '#f5f1e6'
    };

    const hairStyle = spec.hairStyle || (spec.bald ? 'bald' : 'crop');
    const headwear  = spec.headwear  || 'none';
    const neckwear  = spec.neckwear  || 'none';
    const coatKind  = spec.coatKind  || 'overcoat';
    const under     = spec.under     || 'shirt';
    const legs      = spec.legs      || 'trousers';
    const shoes     = spec.shoes     || 'shoes';
    const wrap      = spec.wrap      || 'none';
    const face      = spec.face      || 'none';
    const prop      = spec.prop      || 'none';

    const root = new THREE.Group();
    root.name = `Figure_${spec.id || 'custom'}`;
    const disposables = [];
    const mats = [];
    const textures = [];

    function shadeHex(hex, factor) {
      const c = new THREE.Color(hex || '#777777');
      if (factor >= 0) c.lerp(new THREE.Color('#ffffff'), Math.min(1, factor));
      else c.lerp(new THREE.Color('#000000'), Math.min(1, -factor));
      return c;
    }

    function makeMat(hex, opts = {}) {
      if (materialOverride) return materialOverride;
      const baseCol = new THREE.Color(hex || '#888888');
      if (ghost) {
        baseCol.lerp(new THREE.Color('#cfe4ee'), 0.62);
      }
      const m = new THREE.MeshStandardMaterial({
        color: baseCol,
        roughness: ghost ? 0.35 : (opts.roughness ?? 0.78),
        metalness: ghost ? 0.08 : (opts.metalness ?? 0.04),
        emissive: ghost ? new THREE.Color('#8ec5dc') : new THREE.Color(opts.emissive || '#000000'),
        emissiveIntensity: ghost ? 0.32 : (opts.emissiveIntensity ?? 0),
        transparent: ghost || Boolean(opts.transparent),
        opacity: ghost ? (opts.ghostOpacity ?? 0.56) : (opts.opacity ?? 1.0),
        depthWrite: !ghost && !(opts.transparent && (opts.opacity ?? 1) < 0.8),
        side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
      });
      mats.push(m);
      return m;
    }

    function makePatternMat(kind, hex, repeatX, repeatY) {
      if (materialOverride) return materialOverride;
      const col = new THREE.Color(hex || '#1b1b1e');
      if (ghost) col.lerp(new THREE.Color('#cfe4ee'), 0.62);
      const css = '#' + col.getHexString();
      if (typeof document !== 'undefined' && document.createElement) {
        const cvs = document.createElement('canvas');
        cvs.width = 64;
        cvs.height = 64;
        const ctx = cvs.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 64, 64);
          ctx.strokeStyle = css;
          ctx.fillStyle = css;
          if (kind === 'fishnet') {
            ctx.lineWidth = 4.2;
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(64, 64);
            ctx.moveTo(64, 0); ctx.lineTo(0, 64);
            ctx.moveTo(32, 0); ctx.lineTo(64, 32);
            ctx.moveTo(0, 32); ctx.lineTo(32, 64);
            ctx.moveTo(32, 0); ctx.lineTo(0, 32);
            ctx.moveTo(64, 32); ctx.lineTo(32, 64);
            ctx.stroke();
            for (const [kx, ky] of [[16, 16], [48, 16], [16, 48], [48, 48], [32, 32], [0, 0], [64, 64]]) {
              ctx.beginPath();
              ctx.arc(kx, ky, 3.0, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            // Delicate floral-eyelet openwork lace pattern
            ctx.lineWidth = 3.0;
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(64, 64);
            ctx.moveTo(64, 0); ctx.lineTo(0, 64);
            ctx.moveTo(0, 32); ctx.lineTo(64, 32);
            ctx.moveTo(32, 0); ctx.lineTo(32, 64);
            ctx.stroke();
            ctx.lineWidth = 2.6;
            for (const [cx, cy] of [[16, 16], [48, 16], [16, 48], [48, 48]]) {
              ctx.beginPath();
              ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(cx, cy, 2.8, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.beginPath();
            ctx.arc(32, 32, 6.5, 0, Math.PI * 2);
            ctx.fill();
          }
          const tex = new THREE.CanvasTexture(cvs);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeatX, repeatY);
          tex.needsUpdate = true;
          textures.push(tex);
          const m = new THREE.MeshStandardMaterial({
            map: tex,
            color: '#ffffff',
            roughness: ghost ? 0.35 : 0.72,
            metalness: 0.04,
            emissive: ghost ? new THREE.Color('#8ec5dc') : new THREE.Color('#000000'),
            emissiveIntensity: ghost ? 0.30 : 0,
            transparent: true,
            alphaTest: ghost ? 0.05 : 0.20,
            opacity: ghost ? 0.56 : 0.96,
            side: THREE.DoubleSide
          });
          mats.push(m);
          return m;
        }
      }
      return makeMat(hex, { transparent: true, opacity: kind === 'fishnet' ? 0.55 : 0.76, doubleSide: true });
    }

    const mSkin   = makeMat(colors.skin, { roughness: 0.66 });
    const mSkinDk = makeMat(shadeHex(colors.skin, -0.18), { roughness: 0.72 });
    const mHair   = makeMat(hairStyle === 'powdered' ? '#ebe7dd' : colors.hair, { roughness: 0.82 });
    const mCoat   = makeMat(coatKind === 'none' ? colors.shirt : colors.coat, { roughness: coatKind === 'leather' || coatKind === 'moto' ? 0.38 : 0.76, metalness: coatKind === 'leather' || coatKind === 'moto' ? 0.14 : 0.03 });
    const mCoatDk = makeMat(shadeHex(colors.coat, -0.22), { roughness: 0.80 });
    const mCoatLt = makeMat(shadeHex(colors.coat, +0.20), { roughness: 0.75 });
    const mShirt  = makeMat(colors.shirt, { roughness: 0.74 });
    const mLegs   = makeMat(colors.trousers, { roughness: 0.80 });
    const mLegsDk = makeMat(shadeHex(colors.trousers, -0.25), { roughness: 0.85 });
    const mHat    = makeMat(colors.hat || '#26221e', { roughness: headwear === 'hardhat' ? 0.30 : 0.74 });
    const mBrass  = makeMat('#c89f48', { roughness: 0.30, metalness: 0.72 });
    const mSilver = makeMat('#b8bec7', { roughness: 0.28, metalness: 0.78 });
    const mDark   = makeMat('#1d1c1b', { roughness: 0.60, metalness: 0.15 });
    const mWhite  = makeMat('#f4f1ea', { roughness: 0.72 });
    const mWood   = makeMat('#6b4828', { roughness: 0.70 });
    const mShoe   = makeMat(
      shoes === 'sneakers' ? '#d8d4cc' :
      shoes === 'workboots' ? '#7a512a' :
      shoes === 'sandals' ? '#7c5534' :
      shoes === 'slippers' ? shadeHex(colors.coat, 0.28) :
      shoes === 'heels' ? '#4a1b22' : '#231f1d',
      { roughness: shoes === 'oxfords' || shoes === 'buckled' ? 0.35 : 0.72 }
    );
    const mReflect = makeMat('#e4ecf5', { roughness: 0.25, metalness: 0.45, emissive: '#6a7c8c', emissiveIntensity: 0.22 });
    const mPatch   = makeMat('#807058', { roughness: 0.90 });
    const mStocking = makeMat(shadeHex(colors.hat || '#1d1b20', -0.10), { roughness: 0.46, metalness: 0.05 });

    function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      mesh.castShadow = !ghost;
      mesh.receiveShadow = !ghost;
      parent.add(mesh);
      return mesh;
    }

    // Hourglass waist + subtle A-cup Lara Croft low-poly faceted sculpting (feminine frame)
    // Masculine frame returns exact classic blocky BoxGeometry untouched!
    function makeTorsoBox(w, h, d, yCenter, opts = {}) {
      if (!isFem) return new THREE.BoxGeometry(w, h, d);
      const ease    = opts.ease ?? 0;
      const bustAmt = opts.bust ?? 1.0;
      const geo = new THREE.BoxGeometry(w, h, d, 8, 10, 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const ty = vy + yCenter;
        const waist = Math.exp(-Math.pow((ty - 0.155) / 0.115, 2));
        const tTop  = Math.max(0, Math.min(1, ty / 0.50));
        const wx = (0.98 - 0.08 * tTop) - (0.31 - 0.11 * ease) * waist;
        const dz = (0.96 - 0.05 * tTop) - (0.22 - 0.08 * ease) * waist;
        const nx = vx * wx;
        let nz = vz * dz;
        if (vz > 0.004 && bustAmt > 0) {
          let peak = 0;
          for (const s of [-1, 1]) {
            const dx = Math.abs(nx - s * 0.068) / 0.074;
            const dy = Math.abs(ty - 0.362) / 0.072;
            const pDiamond = Math.max(0, 1 - (dx * 0.92 + dy * 0.96));
            const pRound   = Math.max(0, 1 - Math.hypot(dx, dy));
            peak = Math.max(peak, pDiamond * 0.72 + pRound * 0.28);
          }
          nz += peak * 0.044 * bustAmt;
        }
        pos.setXYZ(i, nx, vy, nz);
      }
      geo.computeVertexNormals();
      return geo;
    }

    function makePelvisBox(w, h, d, yCenter = 0.02) {
      if (!isFem) return new THREE.BoxGeometry(w, h, d);
      const geo = new THREE.BoxGeometry(w, h, d, 6, 4, 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const py = vy + yCenter;
        const u  = Math.max(0, Math.min(1, (py + 0.055) / 0.15));
        const hipFlare = 0.96 + 0.14 * Math.sin(Math.min(1, (1 - u) * 1.15) * Math.PI * 0.72);
        const hipDepth = 0.92 + 0.14 * Math.sin((1 - u) * Math.PI * 0.85);
        const nx = vx * hipFlare;
        let nz = vz * hipDepth;
        if (vz < -0.004) nz -= 0.016 * Math.sin((1 - u) * Math.PI);
        pos.setXYZ(i, nx, vy, nz);
      }
      geo.computeVertexNormals();
      return geo;
    }

    // Subtle spectral floor mist ring for ghosts
    let ghostAura = null;
    if (ghost) {
      const auraGeo = new THREE.RingGeometry(0.18, 0.48, 28);
      auraGeo.rotateX(-Math.PI / 2);
      const auraMat = makeMat('#9fd4ea', { transparent: true, ghostOpacity: 0.26, doubleSide: true });
      ghostAura = addPart(root, auraGeo, auraMat, 0, 0.02, 0);
    }

    const bodyRoot = new THREE.Group();
    root.add(bodyRoot);

    const isSeated = body === 'wheelchair';
    const hipY = isSeated ? 0.62 : (prop === 'camera' ? 0.876 : 0.91);

    // -------------------------------------------------------------------------
    // 1. WHEELCHAIR RIG (when body === 'wheelchair')
    // -------------------------------------------------------------------------
    const wcWheels = [];
    if (isSeated) {
      const wc = new THREE.Group();
      const mChrome = makeMat('#7f8690', { roughness: 0.32, metalness: 0.78 });
      const mSeat   = makeMat('#24262b', { roughness: 0.85 });
      const mTire   = makeMat('#18191c', { roughness: 0.92 });
      // Seat cushion & sling backrest
      addPart(wc, new THREE.BoxGeometry(0.48, 0.07, 0.46), mSeat, 0, 0.54, 0.04);
      addPart(wc, new THREE.BoxGeometry(0.46, 0.48, 0.06), mSeat, 0, 0.82, -0.19);
      // Frame side rails, armrests, push handles, footrests
      for (const s of [-1, 1]) {
        addPart(wc, new THREE.CylinderGeometry(0.016, 0.016, 0.48, 8), mChrome, s * 0.25, 0.50, 0.04, Math.PI / 2);
        addPart(wc, new THREE.CylinderGeometry(0.016, 0.016, 0.58, 8), mChrome, s * 0.25, 0.80, -0.20);
        addPart(wc, new THREE.BoxGeometry(0.045, 0.035, 0.34), mSeat, s * 0.26, 0.74, 0.02);
        addPart(wc, new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8), mDark, s * 0.25, 1.07, -0.27, Math.PI / 2);
        // Footrest struts & plates
        addPart(wc, new THREE.CylinderGeometry(0.013, 0.013, 0.38, 8), mChrome, s * 0.20, 0.34, 0.30, 0.36);
        addPart(wc, new THREE.BoxGeometry(0.14, 0.022, 0.16), mDark, s * 0.14, 0.16, 0.41);
        // Front caster wheel
        addPart(wc, new THREE.TorusGeometry(0.075, 0.018, 8, 16), mTire, s * 0.23, 0.095, 0.31, 0, Math.PI / 2);
        // Large Rear Spoked Drive Wheel + Push Rim
        const wheelGrp = new THREE.Group();
        wheelGrp.position.set(s * 0.31, 0.33, -0.05);
        addPart(wheelGrp, new THREE.TorusGeometry(0.30, 0.025, 10, 26), mTire, 0, 0, 0, 0, Math.PI / 2);
        addPart(wheelGrp, new THREE.TorusGeometry(0.245, 0.011, 8, 22), mChrome, s * 0.03, 0, 0, 0, Math.PI / 2);
        addPart(wheelGrp, new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10), mChrome, 0, 0, 0, 0, 0, Math.PI / 2);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI;
          addPart(wheelGrp, new THREE.CylinderGeometry(0.005, 0.005, 0.56, 5), mChrome, 0, 0, 0, ang, 0, 0);
        }
        wc.add(wheelGrp);
        wcWheels.push(wheelGrp);
      }
      bodyRoot.add(wc);
    }

    // -------------------------------------------------------------------------
    // 2. PELVIS, LEGS & SHOES (Standing or Seated)
    // -------------------------------------------------------------------------
    const isLongGown      = ['empire', 'robe', 'sack'].includes(coatKind);
    const isMidSkirt      = legs === 'skirt' || coatKind === 'dress' || coatKind === 'sundress';
    const isMiniSkirt     = legs === 'miniskirt_stockings';
    const isHotPants      = ['hotpants', 'hotpants_stockings', 'hotpants_socks', 'hotpants_fishnets'].includes(legs);
    const isBikiniBottom  = legs === 'bikini_bottom';
    const isStockings     = legs === 'hotpants_stockings' || legs === 'miniskirt_stockings';
    const isKneeSocks     = legs === 'hotpants_socks';
    const isFishnets      = legs === 'fishnets' || legs === 'hotpants_fishnets';
    const isBareUpperLeg  = isHotPants || isBikiniBottom || isMiniSkirt || isFishnets;
    const mFishnet        = isFishnets ? makePatternMat('fishnet', '#17161a', 5, 10) : null;

    const pelvis = new THREE.Group();
    pelvis.position.set(0, hipY, 0);
    bodyRoot.add(pelvis);
    if (isBikiniBottom) {
      // Bare hips + high-cut V-shaped swimsuit briefs with side tie strings
      addPart(pelvis, makePelvisBox(0.32, 0.15, 0.205, 0.02), mSkin, 0, 0.02, 0);
      addPart(pelvis, makePelvisBox(0.328, 0.032, 0.214, 0.048), mLegs, 0, 0.048, 0);
      addPart(pelvis, makePelvisBox(0.24, 0.085, 0.214, 0.010), mLegs, 0, 0.010, 0);
      addPart(pelvis, makePelvisBox(0.15, 0.055, 0.216, -0.040), mLegs, 0, -0.040, 0);
      const tieX = isFem ? 0.178 : 0.168;
      for (const s of [-1, 1]) {
        addPart(pelvis, new THREE.SphereGeometry(0.018, 6, 6), mHat, s * tieX, 0.046, 0.01);
        addPart(pelvis, new THREE.BoxGeometry(0.012, 0.085, 0.012), mHat, s * (tieX + 0.004), 0.002, 0.02, 0, 0, s * 0.22);
      }
    } else {
      addPart(pelvis, makePelvisBox(0.32, 0.15, 0.21, 0.02), (isLongGown || coatKind === 'sundress') ? mCoat : mLegs, 0, 0.02, 0);
      if (isHotPants) {
        // Denim/summer hot-pants waistband, brass button & back pockets
        addPart(pelvis, makePelvisBox(0.328, 0.032, 0.218, 0.072), mLegsDk, 0, 0.072, 0);
        addPart(pelvis, new THREE.SphereGeometry(0.012, 6, 6), mBrass, 0, 0.072, isFem ? 0.106 : 0.112);
        for (const s of [-1, 1]) {
          addPart(pelvis, new THREE.BoxGeometry(0.10, 0.085, 0.015), mLegsDk, s * 0.085, 0.008, isFem ? -0.116 : -0.108);
        }
      }
    }

    const legX = isFem ? 0.092 : 0.095;
    const legL = new THREE.Group(); legL.position.set(-legX, -0.03, 0);
    const legR = new THREE.Group(); legR.position.set(+legX, -0.03, 0);
    pelvis.add(legL, legR);

    const legS = isFem ? 0.93 : 1.0;

    function buildLeg(parent, side) {
      const upperMat = isBareUpperLeg ? mSkin : mLegs;
      const lowerMat =
        legs === 'breeches' ? mWhite :
        isStockings ? mStocking :
        isKneeSocks ? mWhite :
        (legs === 'shorts' || isMidSkirt || isBareUpperLeg) ? mSkin :
        mLegs;

      if (isSeated) {
        // Seated thigh forward + vertical shin down to footrest
        addPart(parent, new THREE.CylinderGeometry(0.068 * legS, 0.058 * legS, 0.36, 10), upperMat, 0, 0.01, 0.18, Math.PI / 2);
        if (isHotPants) {
          addPart(parent, new THREE.CylinderGeometry(0.074 * legS, 0.071 * legS, 0.105, 10), mLegs, 0, 0.01, 0.055, Math.PI / 2);
        }
        if (isStockings) {
          addPart(parent, new THREE.CylinderGeometry(0.064 * legS, 0.060 * legS, 0.17, 10), mStocking, 0, 0.01, 0.265, Math.PI / 2);
          addPart(parent, new THREE.CylinderGeometry(0.066 * legS, 0.066 * legS, 0.030, 10), mDark, 0, 0.01, 0.185, Math.PI / 2);
        }
        if (isFishnets && mFishnet) {
          addPart(parent, new THREE.CylinderGeometry(0.071 * legS, 0.061 * legS, 0.36, 12, 1, true), mFishnet, 0, 0.01, 0.18, Math.PI / 2);
        }
        const shin = new THREE.Group();
        shin.position.set(0, 0.0, 0.35);
        addPart(shin, new THREE.CylinderGeometry(0.056 * legS, 0.045 * legS, 0.36, 10), lowerMat, 0, -0.18, 0.02);
        if (isKneeSocks) {
          addPart(shin, new THREE.CylinderGeometry(0.058 * legS, 0.056 * legS, 0.022, 10), mCoat, 0, -0.045, 0.02);
          addPart(shin, new THREE.CylinderGeometry(0.057 * legS, 0.055 * legS, 0.018, 10), mCoat, 0, -0.080, 0.02);
        }
        if (isFishnets && mFishnet) {
          addPart(shin, new THREE.CylinderGeometry(0.059 * legS, 0.048 * legS, 0.36, 12, 1, true), mFishnet, 0, -0.18, 0.02);
        }
        buildShoe(shin, 0, -0.37, 0.05);
        parent.add(shin);
      } else {
        // Standing articulated leg
        addPart(parent, new THREE.CylinderGeometry(0.072 * legS, 0.058 * legS, 0.44, 10), upperMat, 0, -0.21, 0);
        addPart(parent, new THREE.CylinderGeometry(0.056 * legS, 0.044 * legS, 0.42, 10), lowerMat, 0, -0.60, 0);

        if (isHotPants) {
          // Ultra-short cheeky hot pants cuff at top of thigh
          addPart(parent, new THREE.CylinderGeometry(0.077 * legS, 0.075 * legS, 0.105, 12), mLegs, 0, -0.048, 0);
          addPart(parent, new THREE.CylinderGeometry(0.078 * legS, 0.076 * legS, 0.022, 12), mLegsDk, 0, -0.098, 0);
        }
        if (isStockings) {
          // Thigh-high stockings with garter lace cuff & bare upper thigh gap!
          addPart(parent, new THREE.CylinderGeometry(0.065 * legS, 0.059 * legS, 0.21, 12), mStocking, 0, -0.325, 0);
          addPart(parent, new THREE.CylinderGeometry(0.068 * legS, 0.067 * legS, 0.036, 12), mDark, 0, -0.215, 0);
          addPart(parent, new THREE.TorusGeometry(0.067 * legS, 0.008, 6, 16), mHat, 0, -0.197, 0, Math.PI / 2);
        }
        if (isKneeSocks) {
          // Striped knee-high summer/varsity socks below bare knees
          addPart(parent, new THREE.CylinderGeometry(0.058 * legS, 0.056 * legS, 0.024, 12), mCoat, 0, -0.430, 0);
          addPart(parent, new THREE.CylinderGeometry(0.056 * legS, 0.054 * legS, 0.020, 12), mCoat, 0, -0.468, 0);
        }
        if (isFishnets && mFishnet) {
          // Seamless skin-backed diamond fishnet mesh over full thigh & shin
          addPart(parent, new THREE.CylinderGeometry(0.075 * legS, 0.061 * legS, 0.44, 14, 1, true), mFishnet, 0, -0.21, 0);
          addPart(parent, new THREE.CylinderGeometry(0.059 * legS, 0.047 * legS, 0.42, 14, 1, true), mFishnet, 0, -0.60, 0);
        }

        if (legs === 'jeans') {
          // Rolled cuff at ankle
          addPart(parent, new THREE.CylinderGeometry(0.052 * legS, 0.052 * legS, 0.05, 10), mCoatLt, 0, -0.76, 0);
        } else if (legs === 'ripped') {
          // Skin slashes at knee & thigh
          addPart(parent, new THREE.BoxGeometry(0.115 * legS, 0.055, 0.118 * legS), mSkin, 0, -0.40, 0.015 * legS);
          if (side > 0) addPart(parent, new THREE.BoxGeometry(0.125 * legS, 0.042, 0.128 * legS), mSkin, 0, -0.24, 0.012 * legS);
        } else if (legs === 'patched') {
          // Visible sewn patches
          addPart(parent, new THREE.BoxGeometry(0.122 * legS, 0.11, 0.122 * legS), mPatch, 0, -0.40, 0.012 * legS);
          if (side < 0) addPart(parent, new THREE.BoxGeometry(0.105 * legS, 0.09, 0.105 * legS), mCoatDk, 0, -0.62, 0.012 * legS);
        } else if (legs === 'breeches') {
          // Knee ribbon & brass buckle at garter
          addPart(parent, new THREE.CylinderGeometry(0.062 * legS, 0.062 * legS, 0.035, 10), mDark, 0, -0.43, 0);
          addPart(parent, new THREE.BoxGeometry(0.028, 0.022, 0.02), mBrass, side * 0.055 * legS, -0.43, 0.02);
        }
        buildShoe(parent, 0, -0.83, 0.04);
      }
    }

    function buildShoe(parent, x, y, z) {
      if (shoes === 'combat' || shoes === 'boots' || shoes === 'workboots') {
        const tall = shoes === 'combat' ? 0.22 : (shoes === 'boots' ? 0.28 : 0.16);
        addPart(parent, new THREE.CylinderGeometry(0.056 * legS, 0.052 * legS, tall, 10), mShoe, x, y + tall * 0.5 + 0.02, z - 0.04);
        addPart(parent, new THREE.BoxGeometry(0.098, 0.08, 0.21), mShoe, x, y + 0.02, z);
        if (shoes === 'combat' || shoes === 'workboots') {
          // Thick lugged sole
          addPart(parent, new THREE.BoxGeometry(0.104, 0.032, 0.22), mDark, x, y - 0.022, z);
        }
      } else if (shoes === 'sneakers') {
        addPart(parent, new THREE.BoxGeometry(0.094, 0.065, 0.20), mShoe, x, y + 0.02, z);
        addPart(parent, new THREE.BoxGeometry(0.098, 0.025, 0.21), mWhite, x, y - 0.02, z);
      } else if (shoes === 'sandals') {
        // Bare summer foot on flat leather sole with crisscross toe & ankle straps
        addPart(parent, new THREE.BoxGeometry(0.084, 0.040, 0.185), mSkin, x, y + 0.010, z);
        addPart(parent, new THREE.BoxGeometry(0.092, 0.016, 0.198), mShoe, x, y - 0.018, z);
        addPart(parent, new THREE.BoxGeometry(0.090, 0.014, 0.026), mShoe, x, y + 0.030, z + 0.042, 0, 0.25, 0);
        addPart(parent, new THREE.BoxGeometry(0.090, 0.014, 0.026), mShoe, x, y + 0.030, z + 0.042, 0, -0.25, 0);
        addPart(parent, new THREE.TorusGeometry(0.048 * legS, 0.008, 6, 12), mShoe, x, y + 0.058, z - 0.038, Math.PI / 2);
      } else if (shoes === 'barefoot') {
        addPart(parent, new THREE.BoxGeometry(0.084, 0.044, 0.185), mSkin, x, y + 0.004, z);
      } else if (shoes === 'heels') {
        addPart(parent, new THREE.BoxGeometry(0.082, 0.055, 0.18), mShoe, x, y + 0.03, z + 0.01);
        addPart(parent, new THREE.CylinderGeometry(0.012, 0.008, 0.075, 6), mDark, x, y - 0.01, z - 0.06);
      } else if (shoes === 'buckled') {
        addPart(parent, new THREE.BoxGeometry(0.092, 0.065, 0.20), mDark, x, y + 0.015, z);
        addPart(parent, new THREE.BoxGeometry(0.048, 0.035, 0.016), mBrass, x, y + 0.055, z + 0.03);
      } else if (shoes === 'slippers') {
        addPart(parent, new THREE.BoxGeometry(0.084, 0.042, 0.18), mShoe, x, y + 0.005, z);
      } else if (shoes === 'worn') {
        addPart(parent, new THREE.BoxGeometry(0.096, 0.065, 0.20), mPatch, x, y + 0.015, z);
        addPart(parent, new THREE.BoxGeometry(0.10, 0.02, 0.06), mDark, x, y + 0.03, z + 0.02);
      } else {
        addPart(parent, new THREE.BoxGeometry(0.092, 0.068, 0.20), mShoe, x, y + 0.018, z);
      }
    }

    buildLeg(legL, -1);
    buildLeg(legR, +1);

    // Skirt, Miniskirt, Sundress or Full Gown Lower Volume
    if (isLongGown && !isSeated) {
      const topR = coatKind === 'empire' ? 0.17 : 0.19;
      const botR = coatKind === 'robe' ? 0.42 : (coatKind === 'sack' ? 0.37 : 0.31);
      const gownGeo = new THREE.CylinderGeometry(topR, botR, 0.92, 18);
      if (coatKind === 'robe') gownGeo.scale(1.22, 1, 0.84); // Baroque wide panniers!
      addPart(pelvis, gownGeo, mCoat, 0, -0.38, 0);
      if (coatKind === 'robe') {
        // Ornate center overskirt contrast panel
        addPart(pelvis, new THREE.CylinderGeometry(0.10, 0.19, 0.90, 10, 1, false, -0.5, 1.0), mShirt, 0, -0.38, 0.04);
      }
      if (coatKind === 'sack') {
        // Pleated Watteau back cape panel sweeping from shoulders to hem
        addPart(pelvis, new THREE.BoxGeometry(0.28, 1.32, 0.05), mCoatLt, 0, 0.12, -0.19, 0.12);
      }
    } else if (isMiniSkirt && !isSeated) {
      // Short pleated summer miniskirt cleanly above thigh-high stockings
      addPart(pelvis, new THREE.CylinderGeometry(0.17, 0.245, 0.29, 18), mLegs, 0, -0.10, 0);
      addPart(pelvis, new THREE.CylinderGeometry(0.174, 0.176, 0.034, 18), mLegsDk, 0, 0.045, 0);
    } else if (isMidSkirt && !isSeated) {
      const skirtMat = (coatKind === 'dress' || coatKind === 'sundress') ? mCoat : mLegs;
      addPart(pelvis, new THREE.CylinderGeometry(0.17, coatKind === 'sundress' ? 0.29 : 0.26, 0.56, 16), skirtMat, 0, -0.24, 0);
    }

    // Beach Sarong Hip Wrap (drapes smoothly around pelvis/hips)
    if (wrap === 'sarong') {
      const mSarong = makeMat(colors.hat || '#f5efe2', { transparent: true, opacity: 0.78, doubleSide: true });
      if (isSeated) {
        addPart(pelvis, new THREE.BoxGeometry(0.36, 0.04, 0.36), mSarong, 0, 0.09, 0.18);
      } else {
        addPart(pelvis, new THREE.CylinderGeometry(0.186, 0.238, 0.44, 18, 1, true, 0.32, Math.PI * 1.72), mSarong, 0, -0.17, 0);
        addPart(pelvis, new THREE.SphereGeometry(0.034, 8, 8), mSarong, 0.182, 0.025, 0.055);
        addPart(pelvis, new THREE.BoxGeometry(0.042, 0.24, 0.016), mSarong, 0.192, -0.11, 0.062, 0, 0.2, 0.12);
      }
    }

    // -------------------------------------------------------------------------
    // 3. TORSO, UNDERLAYER, COAT SILHOUETTE, NECKWEAR & WRAPS
    // -------------------------------------------------------------------------
    const torso = new THREE.Group();
    torso.position.set(0, 0.09, 0);
    pelvis.add(torso);

    const isBareMidriffCoat  = ['bikini', 'croptop', 'halter', 'lacetop'].includes(coatKind);
    const isBareMidriffUnder = ['bikini', 'croptop', 'lacetop'].includes(under);
    const showBareBelly      = isBareMidriffCoat || (coatKind === 'none' && (under === 'none' || isBareMidriffUnder));
    const mLaceCoat          = coatKind === 'lacetop' ? makePatternMat('lace', colors.coat, 4, 4) : null;
    const mLaceUnder         = under === 'lacetop' ? makePatternMat('lace', colors.shirt, 4, 4) : null;

    // Inner torso core (skin core whenever midriff/shoulders are bare or under === 'none')
    const underMat =
      (isBareMidriffCoat || isBareMidriffUnder || under === 'none') ? mSkin :
      under === 'mesh' ? mDark : mShirt;
    addPart(torso, makeTorsoBox(0.34, 0.50, 0.20, 0.25), underMat, 0, 0.25, 0);
    if (showBareBelly) {
      // Subtle sculpted navel detail on bare midriff (aligned cleanly to waist surface!)
      addPart(torso, new THREE.SphereGeometry(0.008, 6, 6), mSkinDk, 0, 0.095, isFem ? 0.082 : 0.100);
    }

    if (under === 'mesh' && !isBareMidriffCoat) {
      for (let g = 0.08; g <= 0.44; g += 0.07) {
        addPart(torso, makeTorsoBox(0.348, 0.012, 0.208, g), mSilver, 0, g, 0);
      }
    } else if (under === 'croptop' && !isBareMidriffCoat) {
      addPart(torso, makeTorsoBox(0.352, 0.25, 0.210, 0.370), mShirt, 0, 0.370, 0);
    } else if (under === 'lacetop' && !isBareMidriffCoat && mLaceUnder) {
      addPart(torso, makeTorsoBox(0.354, 0.31, 0.212, 0.328), mLaceUnder, 0, 0.328, 0);
      addPart(torso, makeTorsoBox(0.348, 0.13, 0.206, 0.360), makeMat(colors.shirt, { transparent: true, opacity: 0.78 }), 0, 0.36, 0);
      for (const s of [-1, 1]) addPart(torso, new THREE.BoxGeometry(0.022, 0.09, 0.024), mShirt, s * (isFem ? 0.086 : 0.10), 0.485, 0.04);
    } else if (under === 'bikini' && !isBareMidriffCoat) {
      addPart(torso, makeTorsoBox(0.350, 0.032, 0.208, 0.345, { bust: 0.3 }), mShirt, 0, 0.345, 0);
      for (const s of [-1, 1]) {
        if (isFem) {
          const cupGeo = new THREE.ConeGeometry(0.068, 0.056, 4);
          cupGeo.rotateX(Math.PI / 2);
          cupGeo.rotateZ(Math.PI / 4);
          addPart(torso, cupGeo, mShirt, s * 0.068, 0.362, 0.114);
        } else {
          addPart(torso, new THREE.BoxGeometry(0.125, 0.120, 0.042), mShirt, s * 0.082, 0.365, 0.094, 0, s * -0.08, 0);
        }
        addPart(torso, new THREE.BoxGeometry(0.018, 0.14, 0.020), mShirt, s * (isFem ? 0.066 : 0.085), 0.465, 0.075, -0.35, 0, s * 0.14);
      }
      addPart(torso, new THREE.SphereGeometry(0.018, 6, 6), mShirt, 0, 0.355, isFem ? 0.118 : 0.112);
    } else if (under === 'turtleneck') {
      addPart(torso, new THREE.CylinderGeometry(0.068, 0.074, 0.10, 12), mShirt, 0, 0.53, 0);
    } else if (under === 'waistcoat') {
      addPart(torso, makeTorsoBox(0.355, 0.44, 0.212, 0.22, { ease: 0.15 }), mShirt, 0, 0.22, 0.005);
      for (let b = 0.08; b <= 0.34; b += 0.065) {
        addPart(torso, new THREE.SphereGeometry(0.012, 6, 6), mBrass, 0, b, isFem ? 0.104 : 0.115);
      }
    } else if (under === 'stomacher') {
      // Triangular laced Baroque bodice panel
      const stGeo = new THREE.ConeGeometry(0.105, 0.40, 4);
      stGeo.rotateZ(Math.PI);
      stGeo.rotateY(Math.PI / 4);
      addPart(torso, stGeo, mShirt, 0, 0.24, isFem ? 0.112 : 0.105);
      for (let b = 0.12; b <= 0.36; b += 0.06) {
        addPart(torso, new THREE.BoxGeometry(0.085, 0.012, 0.02), mBrass, 0, b, isFem ? 0.132 : 0.125);
      }
    } else if (under === 'chemise') {
      addPart(torso, new THREE.TorusGeometry(0.085, 0.018, 6, 14), mWhite, 0, 0.47, 0.01, Math.PI / 2);
    }

    // Outer Coat / Summer Top Silhouette (ALL 31 coatKinds!)
    const isBareArms     = ['bikini', 'halter', 'sundress'].includes(coatKind) || (coatKind === 'none' && ['none', 'bikini', 'lacetop'].includes(under));
    const coatHasSleeves = !['none', 'hiviz', 'apron', 'battle', 'bikini', 'halter', 'sundress'].includes(coatKind);
    const sleeveMat = coatKind === 'lacetop' && mLaceCoat ? mLaceCoat : (coatHasSleeves ? mCoat : (isBareArms ? mSkin : underMat));

    if (coatKind === 'tee') {
      addPart(torso, makeTorsoBox(0.36, 0.48, 0.215, 0.25, { ease: 0.15 }), mCoat, 0, 0.25, 0);
    } else if (coatKind === 'croptop') {
      // Belly-revealing summer crop top exposing full lower hourglass midriff
      addPart(torso, makeTorsoBox(0.360, 0.255, 0.216, 0.368, { ease: 0.05 }), mCoat, 0, 0.368, 0);
      addPart(torso, makeTorsoBox(0.366, 0.026, 0.222, 0.242, { ease: 0.05, bust: 0 }), mCoatDk, 0, 0.242, 0);
      addPart(torso, new THREE.BoxGeometry(0.14, 0.055, 0.03), mSkin, 0, 0.482, isFem ? 0.092 : 0.098);
    } else if (coatKind === 'halter') {
      // Sleeveless halter belly-revealing top with tied neck loop
      addPart(torso, makeTorsoBox(0.352, 0.225, 0.212, 0.345), mCoat, 0, 0.345, 0);
      addPart(torso, new THREE.BoxGeometry(isFem ? 0.19 : 0.22, 0.10, 0.042), mCoat, 0, 0.455, 0.092);
      addPart(torso, new THREE.TorusGeometry(0.068, 0.015, 6, 14), mCoatDk, 0, 0.505, 0.008, Math.PI / 2);
      addPart(torso, makeTorsoBox(0.358, 0.024, 0.218, 0.236, { bust: 0 }), mCoatDk, 0, 0.236, 0);
    } else if (coatKind === 'bikini') {
      // Sculpted two-cup halter bikini top with Lara Croft low-poly faceted cups on feminine build
      addPart(torso, makeTorsoBox(0.352, 0.032, 0.210, 0.342, { bust: 0.35 }), mCoat, 0, 0.342, 0);
      for (const s of [-1, 1]) {
        if (isFem) {
          const cupGeo = new THREE.ConeGeometry(0.072, 0.058, 4);
          cupGeo.rotateX(Math.PI / 2);
          cupGeo.rotateZ(Math.PI / 4);
          addPart(torso, cupGeo, mCoat, s * 0.068, 0.362, 0.114);
          addPart(torso, new THREE.BoxGeometry(0.018, 0.15, 0.020), mCoat, s * 0.066, 0.466, 0.072, -0.38, 0, s * 0.18);
        } else {
          addPart(torso, new THREE.BoxGeometry(0.130, 0.125, 0.046), mCoat, s * 0.082, 0.366, 0.096, 0, s * -0.08, 0);
          addPart(torso, new THREE.BoxGeometry(0.020, 0.15, 0.022), mCoat, s * 0.080, 0.466, 0.072, -0.38, 0, s * 0.18);
        }
      }
      addPart(torso, new THREE.SphereGeometry(0.019, 8, 8), mCoatDk, 0, 0.356, isFem ? 0.118 : 0.116);
      addPart(torso, new THREE.BoxGeometry(0.013, 0.065, 0.013), mCoatDk, -0.012, 0.318, isFem ? 0.112 : 0.114, 0, 0, 0.22);
      addPart(torso, new THREE.BoxGeometry(0.013, 0.065, 0.013), mCoatDk, +0.012, 0.318, isFem ? 0.112 : 0.114, 0, 0, -0.22);
      addPart(torso, new THREE.TorusGeometry(0.064, 0.011, 6, 14), mCoat, 0, 0.505, 0.005, Math.PI / 2);
    } else if (coatKind === 'lacetop') {
      // Openwork floral lace top over bare skin with scalloped hem & soft bust lining
      addPart(torso, makeTorsoBox(0.358, 0.325, 0.216, 0.326), mLaceCoat || mCoat, 0, 0.326, 0);
      addPart(torso, makeTorsoBox(0.346, 0.135, 0.206, 0.355), makeMat(colors.coat, { transparent: true, opacity: 0.78 }), 0, 0.355, 0);
      // Delicate scalloped lace hem beads across the waist (cinched for hourglass waist!)
      const hemMax = isFem ? 0.105 : 0.15;
      const hemStep = isFem ? 0.035 : 0.043;
      const hemZ = isFem ? 0.082 : 0.106;
      for (let lx = -hemMax; lx <= hemMax + 0.002; lx += hemStep) {
        addPart(torso, new THREE.SphereGeometry(0.013, 6, 6), mCoat, lx, 0.164, hemZ);
        addPart(torso, new THREE.SphereGeometry(0.013, 6, 6), mCoat, lx, 0.164, -hemZ);
      }
    } else if (coatKind === 'sundress') {
      // Breezy spaghetti-strap summer sundress bodice + waist ribbon
      addPart(torso, makeTorsoBox(0.348, 0.42, 0.210, 0.21), mCoat, 0, 0.21, 0);
      addPart(torso, makeTorsoBox(0.362, 0.040, 0.220, 0.055, { bust: 0 }), mHat, 0, 0.055, 0);
      for (const s of [-1, 1]) addPart(torso, new THREE.BoxGeometry(0.022, 0.11, 0.024), mCoat, s * (isFem ? 0.086 : 0.10), 0.465, 0.04);
      addPart(torso, new THREE.BoxGeometry(0.16, 0.08, 0.03), mSkin, 0, 0.44, isFem ? 0.092 : 0.098);
    } else if (coatKind === 'hoodie') {
      addPart(torso, makeTorsoBox(0.38, 0.52, 0.23, 0.25, { ease: 0.45, bust: 0.72 }), mCoat, 0, 0.25, 0);
      addPart(torso, new THREE.BoxGeometry(isFem ? 0.20 : 0.24, 0.13, 0.04), mCoatDk, 0, 0.11, isFem ? 0.100 : 0.115); // kangaroo pocket
      addPart(torso, new THREE.BoxGeometry(isFem ? 0.22 : 0.24, 0.14, 0.12), mCoatDk, 0, 0.50, -0.10, 0.35); // resting hood
    } else if (coatKind === 'blazer' || coatKind === 'driver') {
      addPart(torso, makeTorsoBox(0.375, 0.53, 0.22, 0.24, { ease: 0.25, bust: 0.80 }), mCoat, 0, 0.24, 0);
      const lapZ = isFem ? 0.118 : 0.112;
      // Open front shirt V + twin notched lapels
      addPart(torso, new THREE.BoxGeometry(0.10, 0.24, 0.025), mShirt, 0, 0.38, isFem ? 0.112 : 0.108);
      addPart(torso, new THREE.BoxGeometry(0.055, 0.25, 0.03), mCoatDk, isFem ? -0.072 : -0.08, 0.37, lapZ, 0, 0, 0.18);
      addPart(torso, new THREE.BoxGeometry(0.055, 0.25, 0.03), mCoatDk, isFem ? +0.072 : +0.08, 0.37, lapZ, 0, 0, -0.18);
      if (coatKind === 'driver') {
        // Brass transit buttons + epaulettes + chest ID badge!
        addPart(torso, new THREE.BoxGeometry(0.070, 0.04, 0.015), mBrass, isFem ? +0.088 : +0.10, 0.37, isFem ? 0.132 : 0.12);
        for (const s of [-1, 1]) {
          addPart(torso, new THREE.BoxGeometry(0.075, 0.018, 0.04), mBrass, s * (isFem ? 0.132 : 0.15), 0.515, 0);
        }
        for (let b = 0.08; b <= 0.24; b += 0.08) addPart(torso, new THREE.SphereGeometry(0.013, 6, 6), mBrass, 0, b, isFem ? 0.104 : 0.118);
      }
    } else if (coatKind === 'denim') {
      addPart(torso, makeTorsoBox(0.37, 0.48, 0.22, 0.25, { ease: 0.30, bust: 0.78 }), mCoat, 0, 0.25, 0);
      addPart(torso, new THREE.BoxGeometry(0.085, 0.085, 0.025), mCoatLt, isFem ? -0.078 : -0.09, 0.35, isFem ? 0.128 : 0.112);
      addPart(torso, new THREE.BoxGeometry(0.085, 0.085, 0.025), mCoatLt, isFem ? +0.078 : +0.09, 0.35, isFem ? 0.128 : 0.112);
      for (let b = 0.09; b <= 0.41; b += 0.08) addPart(torso, new THREE.SphereGeometry(0.011, 6, 6), mSilver, 0, b, isFem ? 0.106 : 0.118);
    } else if (coatKind === 'leather' || coatKind === 'moto') {
      addPart(torso, makeTorsoBox(0.38, 0.49, 0.225, 0.25, { ease: 0.28, bust: 0.80 }), mCoat, 0, 0.25, 0);
      // Asymmetrical silver biker zipper + wide lapels + belt
      addPart(torso, new THREE.BoxGeometry(0.018, 0.40, 0.02), mSilver, 0.04, 0.25, isFem ? 0.120 : 0.116, 0, 0, -0.18);
      addPart(torso, new THREE.BoxGeometry(0.085, 0.18, 0.03), mCoatDk, isFem ? -0.074 : -0.08, 0.39, isFem ? 0.124 : 0.116, 0, 0, 0.26);
      addPart(torso, new THREE.BoxGeometry(0.085, 0.18, 0.03), mCoatDk, isFem ? +0.080 : +0.09, 0.39, isFem ? 0.124 : 0.116, 0, 0, -0.26);
      if (coatKind === 'moto') {
        addPart(torso, makeTorsoBox(0.39, 0.045, 0.235, 0.04, { ease: 0.25, bust: 0 }), mDark, 0, 0.04, 0);
        addPart(torso, new THREE.BoxGeometry(0.055, 0.045, 0.02), mSilver, 0, 0.04, isFem ? 0.114 : 0.125);
        for (const s of [-1, 1]) addPart(torso, new THREE.BoxGeometry(0.080, 0.02, 0.04), mSilver, s * (isFem ? 0.132 : 0.15), 0.505, 0);
      }
    } else if (coatKind === 'cardigan') {
      const cX = isFem ? 0.106 : 0.12;
      const cW = isFem ? 0.115 : 0.13;
      addPart(torso, new THREE.BoxGeometry(cW, 0.52, isFem ? 0.205 : 0.22), mCoat, -cX, 0.24, 0);
      addPart(torso, new THREE.BoxGeometry(cW, 0.52, isFem ? 0.205 : 0.22), mCoat, +cX, 0.24, 0);
      addPart(torso, makeTorsoBox(0.36, 0.52, 0.08, 0.24, { ease: 0.25, bust: 0 }), mCoat, 0, 0.24, -0.07);
    } else if (coatKind === 'trench' || coatKind === 'overcoat' || coatKind === 'longline') {
      addPart(torso, makeTorsoBox(0.385, 0.52, 0.23, 0.25, { ease: 0.25, bust: 0.80 }), mCoat, 0, 0.25, 0);
      // Long lower coat skirts (overlapping upper torso cleanly with front walking vent)
      if (!isSeated) {
        const skirtH = coatKind === 'longline' ? 0.60 : 0.48;
        const skW = isFem ? 0.168 : 0.175;
        const skX = isFem ? 0.098 : 0.105;
        const skD = isFem ? 0.220 : 0.232;
        addPart(torso, new THREE.BoxGeometry(skW, skirtH, skD), mCoat, -skX, -skirtH * 0.5 + 0.06, 0.0);
        addPart(torso, new THREE.BoxGeometry(skW, skirtH, skD), mCoat, +skX, -skirtH * 0.5 + 0.06, 0.0);
        addPart(torso, new THREE.BoxGeometry(isFem ? 0.36 : 0.385, skirtH, 0.07), mCoat, 0, -skirtH * 0.5 + 0.06, -0.085);
      }
      if (coatKind === 'trench') {
        addPart(torso, makeTorsoBox(0.40, 0.045, 0.245, 0.08, { ease: 0.20, bust: 0 }), mCoatDk, 0, 0.08, 0); // cinched waist belt
        addPart(torso, new THREE.BoxGeometry(0.05, 0.05, 0.02), mBrass, 0, 0.08, isFem ? 0.114 : 0.13);
      } else if (coatKind === 'longline') {
        // High upturned collar
        addPart(torso, new THREE.CylinderGeometry(0.095, 0.105, 0.11, 10, 1, true, 0.5, Math.PI * 1.65), mCoatDk, 0, 0.54, -0.01);
      }
    } else if (coatKind === 'dress') {
      addPart(torso, makeTorsoBox(0.35, 0.48, 0.21, 0.25), mCoat, 0, 0.25, 0);
      addPart(torso, makeTorsoBox(0.365, 0.04, 0.22, 0.04, { bust: 0 }), mCoatDk, 0, 0.04, 0);
    } else if (coatKind === 'coveralls') {
      addPart(torso, makeTorsoBox(0.38, 0.52, 0.225, 0.25, { ease: 0.32, bust: 0.75 }), mCoat, 0, 0.25, 0);
      addPart(torso, makeTorsoBox(0.39, 0.048, 0.235, 0.05, { ease: 0.30, bust: 0 }), mDark, 0, 0.05, 0);
      addPart(torso, makeTorsoBox(0.39, 0.032, 0.232, 0.34, { ease: 0.32, bust: 0.78 }), mReflect, 0, 0.34, 0);
    } else if (coatKind === 'hiviz') {
      // High-visibility waistcoat with dual silver reflective bands!
      addPart(torso, makeTorsoBox(0.375, 0.48, 0.225, 0.25, { ease: 0.35, bust: 0.75 }), mCoat, 0, 0.25, 0);
      addPart(torso, makeTorsoBox(0.385, 0.042, 0.235, 0.13, { ease: 0.35, bust: 0 }), mReflect, 0, 0.13, 0);
      addPart(torso, makeTorsoBox(0.385, 0.042, 0.235, 0.26, { ease: 0.35, bust: 0.4 }), mReflect, 0, 0.26, 0);
      for (const s of [-1, 1]) addPart(torso, new THREE.BoxGeometry(0.045, 0.25, isFem ? 0.225 : 0.235), mReflect, s * (isFem ? 0.088 : 0.10), 0.38, 0);
    } else if (coatKind === 'apron') {
      addPart(torso, new THREE.BoxGeometry(isFem ? 0.25 : 0.28, 0.44, 0.035), mCoat, 0, 0.22, isFem ? 0.122 : 0.11);
      addPart(torso, makeTorsoBox(0.37, 0.035, 0.225, 0.04, { ease: 0.2, bust: 0 }), mCoatDk, 0, 0.04, 0);
      if (!isSeated) addPart(torso, new THREE.BoxGeometry(0.30, 0.36, 0.035), mCoat, 0, -0.17, 0.11);
    } else if (coatKind === 'smock') {
      addPart(torso, makeTorsoBox(0.40, 0.54, 0.24, 0.24, { ease: 0.45, bust: 0.65 }), mCoat, 0, 0.24, 0);
      if (!isSeated) addPart(torso, new THREE.BoxGeometry(isFem ? 0.38 : 0.41, 0.26, 0.24), mCoat, 0, -0.14, 0);
      addPart(torso, makeTorsoBox(0.415, 0.035, 0.248, 0.08, { ease: 0.40, bust: 0 }), mCoatDk, 0, 0.08, 0);
    } else if (coatKind === 'whites') {
      addPart(torso, makeTorsoBox(0.38, 0.54, 0.225, 0.24, { ease: 0.30, bust: 0.78 }), mWhite, 0, 0.24, 0);
      addPart(torso, new THREE.CylinderGeometry(0.08, 0.09, 0.06, 12), mWhite, 0, 0.52, 0); // Mandarin collar
      for (let b = 0.10; b <= 0.42; b += 0.08) {
        addPart(torso, new THREE.SphereGeometry(0.011, 6, 6), mDark, -0.055, b, isFem ? 0.124 : 0.118);
        addPart(torso, new THREE.SphereGeometry(0.011, 6, 6), mDark, +0.055, b, isFem ? 0.124 : 0.118);
      }
    } else if (coatKind === 'goethe' || coatKind === 'justaucorps') {
      // Classic 18th-c cutaway frock coat / court justaucorps showing waistcoat front!
      const gX = isFem ? 0.118 : 0.135;
      addPart(torso, new THREE.BoxGeometry(0.11, 0.51, isFem ? 0.215 : 0.225), mCoat, -gX, 0.25, 0);
      addPart(torso, new THREE.BoxGeometry(0.11, 0.51, isFem ? 0.215 : 0.225), mCoat, +gX, 0.25, 0);
      addPart(torso, makeTorsoBox(0.38, 0.51, 0.08, 0.25, { ease: 0.25, bust: 0 }), mCoat, 0, 0.25, -0.075);
      // Wide fold-over Georgian lapels + gold braid buttons
      addPart(torso, new THREE.BoxGeometry(0.058, 0.30, 0.03), mCoatDk, isFem ? -0.072 : -0.08, 0.35, isFem ? 0.120 : 0.115, 0, 0, 0.14);
      addPart(torso, new THREE.BoxGeometry(0.058, 0.30, 0.03), mCoatDk, isFem ? +0.072 : +0.08, 0.35, isFem ? 0.120 : 0.115, 0, 0, -0.14);
      if (coatKind === 'justaucorps') {
        for (let b = 0.08; b <= 0.38; b += 0.075) {
          addPart(torso, new THREE.BoxGeometry(0.045, 0.015, 0.02), mBrass, isFem ? -0.10 : -0.11, b, isFem ? 0.120 : 0.118);
          addPart(torso, new THREE.BoxGeometry(0.045, 0.015, 0.02), mBrass, isFem ? +0.10 : +0.11, b, isFem ? 0.120 : 0.118);
        }
      }
      if (!isSeated) {
        // Rear flared coattails!
        addPart(torso, new THREE.BoxGeometry(0.16, 0.44, 0.07), mCoat, -0.10, -0.21, -0.09, 0.08);
        addPart(torso, new THREE.BoxGeometry(0.16, 0.44, 0.07), mCoat, +0.10, -0.21, -0.09, 0.08);
        if (coatKind === 'justaucorps') {
          addPart(torso, new THREE.BoxGeometry(0.14, 0.38, 0.19), mCoat, -0.13, -0.18, -0.01);
          addPart(torso, new THREE.BoxGeometry(0.14, 0.38, 0.19), mCoat, +0.13, -0.18, -0.01);
        }
      }
    } else if (coatKind === 'redingote') {
      addPart(torso, makeTorsoBox(0.39, 0.52, 0.23, 0.25, { ease: 0.30, bust: 0.78 }), mCoat, 0, 0.25, 0);
      // Iconic tiered shoulder cape of a Redingote!
      addPart(torso, new THREE.CylinderGeometry(0.15, isFem ? 0.26 : 0.28, 0.19, 14), mCoatDk, 0, 0.42, 0);
      if (!isSeated) {
        addPart(torso, new THREE.BoxGeometry(0.17, 0.52, 0.22), mCoat, -0.11, -0.25, -0.01);
        addPart(torso, new THREE.BoxGeometry(0.17, 0.52, 0.22), mCoat, +0.11, -0.25, -0.01);
      }
    } else if (coatKind === 'empire') {
      // High-waisted Regency Empire bodice (Charlotte von Stein!) + satin waist sash under bust
      addPart(torso, makeTorsoBox(0.34, 0.46, 0.205, 0.23), mCoat, 0, 0.23, 0);
      addPart(torso, makeTorsoBox(0.36, 0.055, 0.22, 0.31, { bust: 0.4 }), mHat, 0, 0.31, 0); // Empire ribbon sash under bust
      addPart(torso, new THREE.BoxGeometry(0.16, 0.10, 0.03), mSkin, 0, 0.46, isFem ? 0.092 : 0.098); // square décolleté
    } else if (coatKind === 'robe' || coatKind === 'sack') {
      addPart(torso, makeTorsoBox(0.35, 0.48, 0.21, 0.24), mCoat, 0, 0.24, 0);
      addPart(torso, new THREE.BoxGeometry(0.15, 0.09, 0.03), mSkin, 0, 0.46, isFem ? 0.092 : 0.098);
    } else if (coatKind === 'battle') {
      // Sleeveless patched/studded punk vest
      addPart(torso, makeTorsoBox(0.37, 0.46, 0.22, 0.25, { ease: 0.25, bust: 0.80 }), mCoat, 0, 0.25, 0);
      addPart(torso, new THREE.BoxGeometry(0.16, 0.18, 0.025), mPatch, 0, 0.28, -0.112); // back patch
      for (const sx of (isFem ? [-0.125, -0.075, 0.075, 0.125] : [-0.14, -0.08, 0.08, 0.14])) {
        addPart(torso, new THREE.ConeGeometry(0.012, 0.028, 5), mSilver, sx, 0.49, 0.06);
      }
    } else if (coatKind === 'rags') {
      addPart(torso, makeTorsoBox(0.39, 0.50, 0.23, 0.25, { ease: 0.42, bust: 0.70 }), mCoat, 0, 0.25, 0);
      addPart(torso, new THREE.BoxGeometry(0.22, 0.22, 0.04), mPatch, -0.07, 0.14, isFem ? 0.100 : 0.105, 0, 0, 0.16);
      addPart(torso, new THREE.BoxGeometry(0.19, 0.26, 0.04), mCoatDk, +0.09, 0.04, -0.105, 0, 0, -0.12);
      if (!isSeated) {
        addPart(torso, new THREE.BoxGeometry(0.16, 0.34, 0.10), mCoat, -0.12, -0.16, 0.04, 0, 0, 0.08);
        addPart(torso, new THREE.BoxGeometry(0.18, 0.26, 0.10), mPatch, +0.10, -0.12, -0.04, 0, 0, -0.06);
      }
    }

    // Neckwear (ALL 9!)
    const neckZ = isFem ? 0.012 : 0;
    if (neckwear === 'scarf') {
      addPart(torso, new THREE.TorusGeometry(0.088, 0.032, 8, 16), mHat, 0, 0.50, 0.01, Math.PI / 2);
      addPart(torso, new THREE.BoxGeometry(0.075, 0.26, 0.026), mHat, 0.055, 0.36, 0.115 + neckZ, 0, 0, -0.08);
    } else if (neckwear === 'tie') {
      addPart(torso, new THREE.BoxGeometry(0.042, 0.04, 0.024), mHat, 0, 0.47, 0.115 + neckZ * 0.5);
      addPart(torso, new THREE.BoxGeometry(0.048, 0.27, 0.018), mHat, 0, 0.32, 0.116 + neckZ);
    } else if (neckwear === 'jabot') {
      // Tiered white ruffled Baroque lace jabot!
      addPart(torso, new THREE.CylinderGeometry(0.068, 0.072, 0.06, 12), mWhite, 0, 0.52, 0);
      addPart(torso, new THREE.BoxGeometry(0.095, 0.09, 0.045), mWhite, 0, 0.44, 0.118 + neckZ * 0.5);
      addPart(torso, new THREE.BoxGeometry(0.08, 0.08, 0.042), mWhite, 0, 0.37, 0.122 + neckZ);
      addPart(torso, new THREE.BoxGeometry(0.06, 0.07, 0.038), mWhite, 0, 0.30, 0.120 + neckZ * 0.5);
    } else if (neckwear === 'cravat') {
      addPart(torso, new THREE.CylinderGeometry(0.075, 0.08, 0.075, 12), mWhite, 0, 0.51, 0);
      addPart(torso, new THREE.BoxGeometry(0.11, 0.11, 0.04), mWhite, 0, 0.44, 0.115 + neckZ * 0.5);
    } else if (neckwear === 'fichu') {
      // Soft white triangular draped kerchief across chest & shoulders
      addPart(torso, new THREE.TorusGeometry(0.11, 0.026, 8, 16), mWhite, 0, 0.47, 0.01, Math.PI / 2);
      addPart(torso, new THREE.ConeGeometry(0.12, 0.20, 4), mWhite, 0, 0.39, 0.105 + neckZ, 0, Math.PI / 4, Math.PI);
    } else if (neckwear === 'choker') {
      addPart(torso, new THREE.CylinderGeometry(0.062, 0.062, 0.035, 12), mDark, 0, 0.525, 0);
      addPart(torso, new THREE.TorusGeometry(0.018, 0.005, 6, 12), mSilver, 0, 0.52, 0.068);
    } else if (neckwear === 'chain') {
      addPart(torso, new THREE.TorusGeometry(0.095, 0.012, 6, 18), mSilver, 0, 0.46, 0.04 + neckZ * 0.5, 1.15);
    } else if (neckwear === 'studs') {
      addPart(torso, new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12), mDark, 0, 0.525, 0);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        addPart(torso, new THREE.ConeGeometry(0.01, 0.026, 5), mSilver, Math.sin(a) * 0.074, 0.525, Math.cos(a) * 0.074, Math.cos(a) * 1.4, 0, -Math.sin(a) * 1.4);
      }
    }

    // Wraps (ALL 5!)
    if (wrap === 'shawl') {
      addPart(torso, new THREE.BoxGeometry(isFem ? 0.42 : 0.46, 0.14, 0.25), mHat, 0, 0.42, -0.01);
      addPart(torso, new THREE.BoxGeometry(0.10, 0.36, 0.04), mHat, isFem ? -0.19 : -0.22, 0.24, 0.06, 0, 0, 0.08);
      addPart(torso, new THREE.BoxGeometry(0.10, 0.36, 0.04), mHat, isFem ? +0.19 : +0.22, 0.24, 0.06, 0, 0, -0.08);
    } else if (wrap === 'capelet') {
      addPart(torso, new THREE.CylinderGeometry(0.14, 0.30, 0.34, 16, 1, false, 0.35, Math.PI * 1.75), mCoatDk, 0, 0.34, -0.01);
      addPart(torso, new THREE.SphereGeometry(0.022, 8, 8), mBrass, 0, 0.48, 0.11);
    } else if (wrap === 'blanket') {
      addPart(torso, new THREE.BoxGeometry(isFem ? 0.42 : 0.46, 0.42, 0.27), mPatch, 0, 0.32, -0.02, 0.06, 0, 0.04);
      addPart(torso, new THREE.BoxGeometry(isFem ? 0.43 : 0.47, 0.035, 0.275), mCoatDk, 0, 0.20, -0.02);
    }

    // -------------------------------------------------------------------------
    // 4. ARMS, SLEEVES, HANDS & PROPS
    // -------------------------------------------------------------------------
    const armX = isFem ? 0.198 : 0.23;
    const armS = isFem ? 0.84 : 1.0;
    const armL = new THREE.Group(); armL.position.set(-armX, 0.45, 0);
    const armR = new THREE.Group(); armR.position.set(+armX, 0.45, 0);
    torso.add(armL, armR);

    const photographer = prop === 'camera';
    const isShortSleeve = ['tee', 'croptop', 'lacetop', 'empire', 'none'].includes(coatKind);
    for (const [arm, side] of [[armL, -1], [armR, +1]]) {
      if (photographer) {
        // Elbow and grip in shoulder space, with the camera fixed to the same torso.
        const elbow = new THREE.Vector3(side*.014, -.255, .115);
        const hand = new THREE.Vector3(-side*(armX-.104), -.17, .355);
        function segment(a,b,r0,r1,mat) {
          const dir = b.clone().sub(a), mid = a.clone().lerp(b,.5);
          const part = addPart(arm,new THREE.CylinderGeometry(r1,r0,dir.length(),10),mat,mid.x,mid.y,mid.z);
          part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
        }
        const cuff = elbow.clone().multiplyScalar(.67);
        segment(new THREE.Vector3(),cuff,.067,.059,mCoat);
        segment(cuff,elbow,.048,.042,mSkin);
        addPart(arm,new THREE.SphereGeometry(.043,10,8),mSkin,elbow.x,elbow.y,elbow.z);
        segment(elbow,hand,.043,.031,mSkin);
        addPart(arm,new THREE.SphereGeometry(.046,10,8),mSkin,hand.x,hand.y,hand.z);
        continue;
      }
      if (coatKind === 'empire') {
        // Puffed Regency short sleeve + bare forearm
        addPart(arm, new THREE.SphereGeometry(0.082 * armS, 10, 10), mCoat, 0, -0.06, 0);
        addPart(arm, new THREE.CylinderGeometry(0.045 * armS, 0.038 * armS, 0.40, 8), mSkin, 0, -0.28, 0);
      } else if (isBareArms) {
        // Fully bare summer arms & shoulders
        addPart(arm, new THREE.CylinderGeometry(0.056 * armS, 0.044 * armS, 0.48, 8), mSkin, 0, -0.24, 0);
      } else if (coatKind === 'lacetop') {
        // Bare skin arm with delicate lacy cap sleeve
        addPart(arm, new THREE.CylinderGeometry(0.056 * armS, 0.044 * armS, 0.48, 8), mSkin, 0, -0.24, 0);
        addPart(arm, new THREE.CylinderGeometry(0.064 * armS, 0.058 * armS, 0.16, 10, 1, true), sleeveMat, 0, -0.08, 0);
      } else if (isShortSleeve) {
        addPart(arm, new THREE.CylinderGeometry(0.062 * armS, 0.055 * armS, 0.18, 8), sleeveMat, 0, -0.09, 0);
        addPart(arm, new THREE.CylinderGeometry(0.046 * armS, 0.038 * armS, 0.34, 8), mSkin, 0, -0.32, 0);
      } else {
        addPart(arm, new THREE.CylinderGeometry(0.062 * armS, 0.046 * armS, 0.48, 8), sleeveMat, 0, -0.24, 0);
        if (coatKind === 'justaucorps' || coatKind === 'robe') {
          // Wide Baroque turn-back cuff + lace ruffle
          addPart(arm, new THREE.CylinderGeometry(0.065 * armS, 0.062 * armS, 0.09, 10), mCoatDk, 0, -0.42, 0);
          addPart(arm, new THREE.CylinderGeometry(0.052 * armS, 0.056 * armS, 0.045, 10), mWhite, 0, -0.47, 0);
        }
      }
      addPart(arm, new THREE.SphereGeometry(0.044, 8, 8), mSkin, 0, -0.50, 0);
      if (isSeated) {
        // Rest hands comfortably toward wheelchair rims/lap
        arm.rotation.x = -0.55;
        arm.rotation.z = side * 0.12;
      }
    }

    // White Mobility Cane (when body === 'cane')
    let whiteCane = null;
    if (body === 'cane') {
      whiteCane = new THREE.Group();
      whiteCane.position.set(0, -0.50, 0.02);
      addPart(whiteCane, new THREE.CylinderGeometry(0.011, 0.010, 1.12, 8), mWhite, 0, -0.44, 0.36, -0.64);
      addPart(whiteCane, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), makeMat('#cc2424', { roughness: 0.4 }), 0, -0.78, 0.62, -0.64);
      addPart(whiteCane, new THREE.SphereGeometry(0.024, 8, 8), mWhite, 0, -0.90, 0.71);
      armR.add(whiteCane);
    }

    // Props (ALL 12!)
    if (prop === 'satchel') {
      addPart(torso, new THREE.BoxGeometry(0.035, 0.56, 0.24), mWood, -0.02, 0.25, 0, 0, 0, 0.55);
      addPart(torso, new THREE.BoxGeometry(0.11, 0.24, 0.24), mWood, -0.22, -0.04, 0.02);
      addPart(torso, new THREE.BoxGeometry(0.116, 0.03, 0.04), mBrass, -0.22, 0.02, 0.02);
    } else if (photographer) {
      const pack = makeMat('#2c2f33'), seam = makeMat('#464950');
      const black = makeMat('#090a0b'), glass = makeMat('#234052',{roughness:.12});
      addPart(torso,new THREE.BoxGeometry(.32,.39,.155),pack,0,.255,-.18);
      addPart(torso,new THREE.BoxGeometry(.26,.17,.055),pack,0,.19,-.275);
      addPart(torso,new THREE.BoxGeometry(.245,.009,.006),seam,0,.255,-.305);
      for (const side of [-1,1]) {
        addPart(torso,new THREE.BoxGeometry(.043,.39,.022),pack,side*.155,.303,.112,0,0,-side*.08);
        addPart(torso,new THREE.BoxGeometry(.045,.03,.275),pack,side*.14,.49,-.015);
        addPart(torso,new THREE.BoxGeometry(.065,.092,.019),pack,side*.048,.466,.114,0,0,side*.51);
      }
      addPart(torso,new THREE.BoxGeometry(.016,.11,.015),pack,0,.406,.113);
      const camera = new THREE.Group();
      camera.name='Kamera';
      camera.position.set(0,.29,.36);
      torso.add(camera);
      addPart(camera,new THREE.BoxGeometry(.188,.115,.084),black,0,0,0);
      addPart(camera,new THREE.BoxGeometry(.074,.033,.066),mDark,0,.069,0);
      addPart(camera,new THREE.BoxGeometry(.035,.013,.028),mSilver,-.065,.061,0);
      addPart(camera,new THREE.BoxGeometry(.115,.076,.006),glass,0,0,-.043);
      for (const [radius,depth,z,mat] of [[.055,.084,.08,mDark],[.056,.012,.10,black],[.052,.008,.125,seam],[.044,.008,.13,glass]]) {
        addPart(camera,new THREE.CylinderGeometry(radius,radius,depth,16),mat,0,0,z,Math.PI/2);
      }
    } else if (prop === 'backpack') {
      addPart(torso, new THREE.BoxGeometry(0.30, 0.38, 0.15), mCoatDk, 0, 0.26, -0.17);
      addPart(torso, new THREE.BoxGeometry(0.24, 0.14, 0.05), mCoatLt, 0, 0.16, -0.25);
    } else if (prop === 'book') {
      addPart(armL, new THREE.BoxGeometry(0.05, 0.21, 0.16), makeMat('#6b2824', { roughness: 0.6 }), -0.03, -0.52, 0.06, 0.2, 0, 0.15);
      addPart(armL, new THREE.BoxGeometry(0.04, 0.19, 0.145), mWhite, -0.03, -0.52, 0.065, 0.2, 0, 0.15);
    } else if (prop === 'umbrella') {
      addPart(armR, new THREE.CylinderGeometry(0.012, 0.026, 0.86, 8), mDark, 0.02, -0.78, 0.08, 0.14);
      addPart(armR, new THREE.TorusGeometry(0.04, 0.012, 6, 12, Math.PI), mWood, 0.02, -0.37, 0.03, 0, Math.PI / 2);
    } else if (prop === 'fan') {
      // Open pleated Baroque hand fan held in right hand!
      const fanGeo = new THREE.CircleGeometry(0.17, 12, 0.25, Math.PI - 0.5);
      addPart(armR, fanGeo, makeMat('#f2e6c8', { roughness: 0.65, doubleSide: true }), 0, -0.44, 0.11, 0.25, 0.3, -0.15);
      addPart(armR, new THREE.BoxGeometry(0.016, 0.10, 0.016), mBrass, 0, -0.48, 0.10, 0.25);
    } else if (prop === 'letters') {
      addPart(armL, new THREE.BoxGeometry(0.14, 0.045, 0.19), mWhite, 0.01, -0.50, 0.09, 0.3);
      addPart(armL, new THREE.BoxGeometry(0.145, 0.05, 0.025), makeMat('#8c2424'), 0.01, -0.50, 0.09, 0.3);
    } else if (prop === 'stick' && body !== 'cane') {
      addPart(armR, new THREE.CylinderGeometry(0.014, 0.011, 0.92, 8), mWood, 0.02, -0.86, 0.08, 0.10);
      addPart(armR, new THREE.SphereGeometry(0.025, 8, 8), mBrass, 0.02, -0.41, 0.035);
    } else if (prop === 'bottle') {
      const mGlass = makeMat('#2f5938', { roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.88 });
      addPart(armR, new THREE.CylinderGeometry(0.034, 0.036, 0.17, 10), mGlass, 0, -0.56, 0.06, 0.3);
      addPart(armR, new THREE.CylinderGeometry(0.014, 0.024, 0.08, 8), mGlass, 0, -0.45, 0.09, 0.3);
    } else if (prop === 'bundle') {
      addPart(armL, new THREE.DodecahedronGeometry(0.16, 0), mPatch, -0.05, -0.56, 0.03);
      addPart(armL, new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6), mDark, -0.05, -0.44, 0.03, 0, 0, 0.3);
    } else if (prop === 'toolbox') {
      addPart(armR, new THREE.BoxGeometry(0.14, 0.17, 0.32), makeMat('#a82e24', { roughness: 0.45, metalness: 0.3 }), 0.02, -0.62, 0.02);
      addPart(armR, new THREE.BoxGeometry(0.03, 0.04, 0.16), mSilver, 0.02, -0.52, 0.02);
    } else if (prop === 'clipboard') {
      addPart(armL, new THREE.BoxGeometry(0.20, 0.27, 0.018), mWood, 0.03, -0.48, 0.11, -0.45, 0.25, 0);
      addPart(armL, new THREE.BoxGeometry(0.16, 0.22, 0.020), mWhite, 0.03, -0.48, 0.114, -0.45, 0.25, 0);
      addPart(armL, new THREE.BoxGeometry(0.07, 0.03, 0.028), mSilver, 0.03, -0.37, 0.16, -0.45, 0.25, 0);
    }

    // -------------------------------------------------------------------------
    // 5. NECK, HEAD, FACE MARKS, HAIRSTYLES (20!) & HEADWEAR (17!)
    // -------------------------------------------------------------------------
    const head = new THREE.Group();
    head.position.set(0, 0.62, 0);
    torso.add(head);

    // Neck & Head sphere/oval
    addPart(head, new THREE.CylinderGeometry(0.052, 0.058, 0.11, 10), mSkin, 0, -0.09, 0);
    const skullGeo = new THREE.SphereGeometry(0.125, 16, 14);
    skullGeo.scale(0.94, 1.08, 0.98);
    addPart(head, skullGeo, mSkin, 0, 0.03, 0);
    // Subtle nose, eyes, eyebrows & quiet mouth (clearly visible below open forehead!)
    addPart(head, new THREE.ConeGeometry(0.017, 0.040, 6), mSkin, 0, 0.015, 0.123, Math.PI / 2);
    addPart(head, new THREE.SphereGeometry(0.013, 8, 8), mDark, -0.042, 0.042, 0.114);
    addPart(head, new THREE.SphereGeometry(0.013, 8, 8), mDark, +0.042, 0.042, 0.114);
    const mBrow = makeMat(shadeHex(colors.hair, -0.10), { roughness: 0.9 });
    addPart(head, new THREE.BoxGeometry(0.032, 0.008, 0.010), mBrow, -0.042, 0.068, 0.113, 0, 0, 0.06);
    addPart(head, new THREE.BoxGeometry(0.032, 0.008, 0.010), mBrow, +0.042, 0.068, 0.113, 0, 0, -0.06);
    const mLip = makeMat(shadeHex(colors.skin, -0.26), { roughness: 0.78 });
    addPart(head, new THREE.BoxGeometry(0.038, 0.008, 0.010), mLip, 0, -0.028, 0.112);

    // Face Marks (ALL 6!)
    if (face === 'liner') {
      addPart(head, new THREE.BoxGeometry(0.038, 0.010, 0.01), mDark, -0.045, 0.044, 0.119, 0, 0, -0.18);
      addPart(head, new THREE.BoxGeometry(0.038, 0.010, 0.01), mDark, +0.045, 0.044, 0.119, 0, 0, +0.18);
    } else if (face === 'stud') {
      addPart(head, new THREE.SphereGeometry(0.009, 6, 6), mSilver, 0.020, 0.008, 0.126);
    } else if (face === 'brow') {
      addPart(head, new THREE.CylinderGeometry(0.005, 0.005, 0.024, 6), mSilver, 0.056, 0.070, 0.114, 0, 0, 0.35);
    } else if (face === 'stubble') {
      const stubGeo = new THREE.SphereGeometry(0.118, 12, 10, Math.PI * 0.10, Math.PI * 0.80, Math.PI * 0.62, Math.PI * 0.34);
      addPart(head, stubGeo, makeMat(shadeHex(colors.hair, 0.15), { roughness: 0.95, transparent: true, opacity: 0.40 }), 0, 0.018, 0.012);
    } else if (face === 'beard') {
      addPart(head, new THREE.SphereGeometry(0.102, 12, 10), mHair, 0, -0.048, 0.038);
      addPart(head, new THREE.BoxGeometry(0.098, 0.024, 0.034), mHair, 0, -0.012, 0.114);
    }

    // Hairstyles (ALL 20!) — Tilted back-of-head crown cap keeps forehead & eyes 100% clear!
    function addHairCap(radius = 0.130, yOff = 0.056, zOff = -0.016, tiltX = -0.34, mat = mHair) {
      addPart(head, new THREE.SphereGeometry(radius, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.47), mat, 0, yOff, zOff, tiltX, 0, 0);
      // Clean back-of-head nape coverage behind the ears
      addPart(head, new THREE.SphereGeometry(radius * 0.96, 12, 8, Math.PI * 0.72, Math.PI * 1.56, Math.PI * 0.25, Math.PI * 0.48), mat, 0, 0.032, -0.012);
    }

    if (hairStyle === 'buzz') {
      addHairCap(0.127, 0.054, -0.014, -0.34);
    } else if (hairStyle === 'crop') {
      addHairCap(0.130, 0.058, -0.016, -0.34);
      addPart(head, new THREE.BoxGeometry(0.155, 0.038, 0.085), mHair, 0, 0.148, 0.018, -0.14);
    } else if (hairStyle === 'side') {
      addHairCap(0.131, 0.058, -0.016, -0.34);
      addPart(head, new THREE.BoxGeometry(0.15, 0.046, 0.115), mHair, 0.028, 0.152, 0.012, -0.14, 0, -0.18);
    } else if (hairStyle === 'bangs') {
      addHairCap(0.131, 0.056, -0.016, -0.30);
      // Intentional stylish fringe sitting neatly on the upper forehead, ABOVE the eyebrows!
      addPart(head, new THREE.BoxGeometry(0.185, 0.036, 0.045), mHair, 0, 0.104, 0.095, 0.14);
      for (const s of [-1, 1]) addPart(head, new THREE.BoxGeometry(0.046, 0.17, 0.10), mHair, s * 0.112, 0.005, -0.018);
    } else if (hairStyle === 'long') {
      addHairCap(0.131, 0.058, -0.016, -0.34);
      addPart(head, new THREE.BoxGeometry(0.24, 0.36, 0.12), mHair, 0, -0.08, -0.085);
      for (const s of [-1, 1]) addPart(head, new THREE.BoxGeometry(0.046, 0.30, 0.085), mHair, s * 0.114, -0.04, -0.005);
    } else if (hairStyle === 'ponytail') {
      addHairCap(0.130, 0.058, -0.016, -0.36);
      addPart(head, new THREE.CylinderGeometry(0.038, 0.058, 0.28, 10), mHair, 0, -0.02, -0.165, 0.32);
      addPart(head, new THREE.TorusGeometry(0.042, 0.012, 6, 12), mHat, 0, 0.09, -0.13, 0.3);
    } else if (hairStyle === 'bun') {
      addHairCap(0.130, 0.058, -0.016, -0.36);
      addPart(head, new THREE.SphereGeometry(0.072, 12, 10), mHair, 0, 0.145, -0.105);
    } else if (hairStyle === 'braids') {
      addHairCap(0.130, 0.058, -0.016, -0.34);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++) {
          addPart(head, new THREE.SphereGeometry(0.034 - k * 0.002, 8, 8), mHair, s * 0.115, 0.03 - k * 0.062, -0.035 + k * 0.012);
        }
      }
    } else if (hairStyle === 'curls') {
      addHairCap(0.128, 0.058, -0.018, -0.36);
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        const r = k < 8 ? 0.105 : 0.060;
        const z = Math.sin(a) * r - 0.026;
        const y = (k < 8 ? 0.135 : 0.172) + (z > 0.04 ? 0.018 : 0);
        addPart(head, new THREE.SphereGeometry(0.048, 8, 8), mHair, Math.cos(a) * r, y, z);
      }
    } else if (hairStyle === 'afro') {
      addPart(head, new THREE.SphereGeometry(0.175, 16, 14), mHair, 0, 0.148, -0.068);
    } else if (hairStyle === 'locs') {
      addHairCap(0.130, 0.058, -0.016, -0.34);
      for (let k = 0; k < 10; k++) {
        const a = Math.PI * 0.34 + (k / 9) * Math.PI * 1.32;
        addPart(head, new THREE.CylinderGeometry(0.020, 0.018, 0.30, 6), mHair, Math.sin(a) * 0.122, -0.04, Math.cos(a) * 0.122 - 0.015);
      }
    } else if (hairStyle === 'queue') {
      // 18th-c Goethe / Classical side rolls + ribbon-tied rear Zopf!
      addHairCap(0.131, 0.060, -0.018, -0.36);
      for (const s of [-1, 1]) addPart(head, new THREE.CylinderGeometry(0.036, 0.036, 0.11, 8), mHair, s * 0.124, 0.052, -0.02, Math.PI / 2);
      addPart(head, new THREE.CylinderGeometry(0.032, 0.022, 0.22, 8), mHair, 0, -0.05, -0.14, 0.15);
      addPart(head, new THREE.BoxGeometry(0.08, 0.025, 0.025), mDark, 0, 0.01, -0.155);
    } else if (hairStyle === 'powdered') {
      // Grand tall Baroque powdered wig with cascading side curls & open forehead
      addPart(head, new THREE.SphereGeometry(0.146, 14, 12), mHair, 0, 0.125, -0.034);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) addPart(head, new THREE.SphereGeometry(0.048, 8, 8), mHair, s * 0.132, 0.088 - k * 0.072, -0.028);
      }
    } else if (hairStyle === 'updo') {
      // Classical Regency/Empire chignon updo (Charlotte von Stein!)
      addHairCap(0.130, 0.060, -0.016, -0.36);
      addPart(head, new THREE.SphereGeometry(0.082, 12, 10), mHair, 0, 0.188, -0.048);
      addPart(head, new THREE.TorusGeometry(0.08, 0.012, 6, 14), mBrass, 0, 0.158, -0.034, 1.2);
    } else if (hairStyle === 'mohawk') {
      for (let k = 0; k < 6; k++) {
        addPart(head, new THREE.ConeGeometry(0.034, 0.16, 6), mHair, 0, 0.175 - k * 0.012, 0.065 - k * 0.045, -0.30 + k * 0.18);
      }
    } else if (hairStyle === 'liberty') {
      for (let k = 0; k < 7; k++) {
        const a = -1.15 + (k / 6) * 2.3;
        addPart(head, new THREE.ConeGeometry(0.026, 0.21, 5), mHair, Math.sin(a) * 0.13, 0.115 + Math.cos(a) * 0.11, -0.01, 0, 0, -a);
      }
    } else if (hairStyle === 'undercut') {
      addHairCap(0.126, 0.056, -0.015, -0.36, mDark);
      addPart(head, new THREE.BoxGeometry(0.125, 0.085, 0.19), mHair, 0.01, 0.172, 0.005, -0.16);
    } else if (hairStyle === 'matted') {
      addHairCap(0.131, 0.058, -0.018, -0.34);
      for (let k = 0; k < 8; k++) {
        const a = Math.PI * 0.35 + (k / 7) * Math.PI * 1.30;
        addPart(head, new THREE.DodecahedronGeometry(0.048, 0), mHair, Math.sin(a) * 0.115, 0.05 - (k % 3) * 0.038, Math.cos(a) * 0.105 - 0.025);
      }
    } else if (hairStyle === 'unkempt') {
      addHairCap(0.131, 0.058, -0.018, -0.34);
      for (let k = 0; k < 9; k++) {
        const a = Math.PI * 0.32 + (k / 8) * Math.PI * 1.36;
        addPart(head, new THREE.ConeGeometry(0.030, 0.105, 5), mHair, Math.sin(a) * 0.105, 0.132 + (k % 2) * 0.025, Math.cos(a) * 0.105 - 0.02, (k % 3 - 1) * 0.4, 0, -Math.sin(a) * 0.65);
      }
    }

    // Headwear (ALL 17!) — Positioned cleanly above brow line so eyes remain open!
    if (headwear === 'cap') {
      addPart(head, new THREE.SphereGeometry(0.138, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.46), mHat, 0, 0.095, -0.010, -0.10);
      addPart(head, new THREE.BoxGeometry(0.18, 0.016, 0.135), mHat, 0, 0.105, 0.112, 0.06);
    } else if (headwear === 'beanie') {
      addPart(head, new THREE.SphereGeometry(0.142, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.50), mHat, 0, 0.098, -0.014, -0.16);
      addPart(head, new THREE.TorusGeometry(0.132, 0.024, 8, 18), mHat, 0, 0.104, -0.012, Math.PI / 2 - 0.16);
    } else if (headwear === 'fedora') {
      addPart(head, new THREE.CylinderGeometry(0.22, 0.23, 0.018, 20), mHat, 0, 0.126, -0.004, -0.05);
      addPart(head, new THREE.CylinderGeometry(0.115, 0.135, 0.125, 16), mHat, 0, 0.190, -0.006, -0.05);
      addPart(head, new THREE.CylinderGeometry(0.136, 0.138, 0.028, 16), mDark, 0, 0.144, -0.005, -0.05);
    } else if (headwear === 'beret') {
      const beretGeo = new THREE.CylinderGeometry(0.165, 0.135, 0.065, 18);
      addPart(head, beretGeo, mHat, 0.025, 0.156, -0.015, 0.04, 0, -0.22);
      addPart(head, new THREE.CylinderGeometry(0.008, 0.008, 0.035, 6), mHat, 0.03, 0.196, -0.015);
    } else if (photographer && headwear === 'glasses') {
      for (const side of [-1,1]) {
        for (const sign of [-1,1]) {
          addPart(head,new THREE.BoxGeometry(.076,.006,.007),mHair,side*.047,.043+sign*.023,.137);
          addPart(head,new THREE.BoxGeometry(.006,.046,.007),mHair,side*.047+sign*.035,.043,.137);
        }
        addPart(head,new THREE.BoxGeometry(.006,.007,.159),mHair,side*.101,.055,.059,0,-side*.22);
      }
      addPart(head,new THREE.BoxGeometry(.022,.006,.007),mHair,0,.049,.137);
    } else if (headwear === 'glasses' || headwear === 'sunglasses') {
      const mLens = headwear === 'sunglasses' ? mDark : makeMat('#dce8f2', { roughness: 0.15, transparent: true, opacity: 0.45 });
      const mRim  = headwear === 'sunglasses' ? mDark : mBrass;
      for (const s of [-1, 1]) {
        addPart(head, new THREE.BoxGeometry(0.056, 0.038, 0.012), mRim, s * 0.044, 0.044, 0.126);
        addPart(head, new THREE.BoxGeometry(0.046, 0.030, 0.015), mLens, s * 0.044, 0.044, 0.128);
        addPart(head, new THREE.BoxGeometry(0.008, 0.008, 0.13), mRim, s * 0.072, 0.048, 0.065);
      }
      addPart(head, new THREE.BoxGeometry(0.032, 0.008, 0.012), mRim, 0, 0.048, 0.128);
    } else if (headwear === 'tricorn') {
      // Iconic 18th-c 3-cornered cocked hat with gold trim!
      addPart(head, new THREE.CylinderGeometry(0.12, 0.135, 0.10, 14), mHat, 0, 0.162, -0.006);
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
        addPart(head, new THREE.BoxGeometry(0.28, 0.095, 0.022), mHat, Math.sin(a) * 0.12, 0.162, Math.cos(a) * 0.12 - 0.006, 0, a, 0);
        addPart(head, new THREE.BoxGeometry(0.285, 0.016, 0.026), mBrass, Math.sin(a) * 0.12, 0.207, Math.cos(a) * 0.12 - 0.006, 0, a, 0);
      }
    } else if (headwear === 'bicorne') {
      addPart(head, new THREE.CylinderGeometry(0.12, 0.13, 0.10, 14), mHat, 0, 0.158, -0.006);
      addPart(head, new THREE.BoxGeometry(0.42, 0.16, 0.03), mHat, 0, 0.198, 0.034);
      addPart(head, new THREE.BoxGeometry(0.42, 0.14, 0.03), mHat, 0, 0.188, -0.046);
      addPart(head, new THREE.CylinderGeometry(0.032, 0.032, 0.015, 12), mBrass, 0, 0.203, 0.054, Math.PI / 2);
    } else if (headwear === 'bonnet') {
      // Open-front Regency poke bonnet framing crown & cheeks along +Z
      addPart(head, new THREE.CylinderGeometry(0.152, 0.142, 0.145, 16, 1, true, Math.PI * 0.45, Math.PI * 1.10), mHat, 0, 0.056, 0.018, Math.PI / 2, 0, 0);
      addPart(head, new THREE.SphereGeometry(0.132, 12, 10), mHat, 0, 0.098, -0.068);
      addPart(head, new THREE.BoxGeometry(0.026, 0.16, 0.014), mWhite, -0.114, -0.02, 0.040);
      addPart(head, new THREE.BoxGeometry(0.026, 0.16, 0.014), mWhite, +0.114, -0.02, 0.040);
    } else if (headwear === 'fontange') {
      // Tall pleated Baroque lace court headdress!
      addPart(head, new THREE.BoxGeometry(0.17, 0.18, 0.025), mWhite, 0, 0.235, 0.032, -0.20);
      addPart(head, new THREE.BoxGeometry(0.14, 0.14, 0.025), mWhite, 0, 0.215, -0.008, -0.15);
      for (const s of [-1, 1]) addPart(head, new THREE.BoxGeometry(0.035, 0.26, 0.015), mWhite, s * 0.09, 0.02, -0.12);
    } else if (headwear === 'bandana') {
      addPart(head, new THREE.CylinderGeometry(0.132, 0.134, 0.046, 16), mHat, 0, 0.120, -0.008, -0.14);
      addPart(head, new THREE.BoxGeometry(0.04, 0.11, 0.02), mHat, -0.03, 0.06, -0.145, 0.25, 0, 0.25);
      addPart(head, new THREE.BoxGeometry(0.04, 0.11, 0.02), mHat, +0.03, 0.06, -0.145, 0.25, 0, -0.25);
    } else if (headwear === 'hood') {
      // Open-face cowl wrapping crown, sides, and back while leaving face completely open
      addPart(head, new THREE.SphereGeometry(0.162, 14, 12, Math.PI * 0.78, Math.PI * 1.44, 0, Math.PI * 0.70), mCoat, 0, 0.056, -0.020);
      addPart(head, new THREE.SphereGeometry(0.162, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.34), mCoat, 0, 0.066, -0.022, -0.12);
      addPart(head, new THREE.CylinderGeometry(0.155, 0.175, 0.17, 14, 1, true, Math.PI * 0.35, Math.PI * 1.3), mCoat, 0, -0.02, -0.02);
    } else if (headwear === 'hardhat') {
      addPart(head, new THREE.SphereGeometry(0.150, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), mHat, 0, 0.110, -0.006, -0.08);
      addPart(head, new THREE.CylinderGeometry(0.174, 0.180, 0.018, 18), mHat, 0, 0.116, 0.016, -0.06);
      addPart(head, new THREE.BoxGeometry(0.045, 0.04, 0.26), mHat, 0, 0.248, -0.006, -0.06); // top ridge
    } else if (headwear === 'peaked') {
      // Bus driver peaked uniform cap with glossy visor & brass crest
      addPart(head, new THREE.CylinderGeometry(0.155, 0.132, 0.085, 16), mHat, 0, 0.164, -0.012, -0.10);
      addPart(head, new THREE.CylinderGeometry(0.134, 0.134, 0.032, 16), mDark, 0, 0.122, -0.006, -0.06);
      addPart(head, new THREE.BoxGeometry(0.18, 0.014, 0.115), mDark, 0, 0.114, 0.110, 0.14);
      addPart(head, new THREE.SphereGeometry(0.018, 8, 8), mBrass, 0, 0.162, 0.134);
    } else if (headwear === 'toque') {
      // Chef toque blanche!
      addPart(head, new THREE.CylinderGeometry(0.130, 0.130, 0.088, 16), mWhite, 0, 0.148, -0.006);
      addPart(head, new THREE.CylinderGeometry(0.165, 0.135, 0.18, 14), mWhite, 0, 0.262, -0.006);
      addPart(head, new THREE.SphereGeometry(0.165, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mWhite, 0, 0.342, -0.006);
    } else if (headwear === 'visor') {
      addPart(head, new THREE.TorusGeometry(0.132, 0.016, 8, 18), mHat, 0, 0.118, -0.008, Math.PI / 2 - 0.12);
      addPart(head, new THREE.BoxGeometry(0.185, 0.014, 0.12), mHat, 0, 0.114, 0.108, 0.10);
    } else if (headwear === 'sunhat') {
      // Wide-brimmed woven summer straw sun hat sitting cleanly above brow line
      addPart(head, new THREE.CylinderGeometry(0.285, 0.305, 0.016, 24), mHat, 0, 0.132, -0.008, -0.08);
      addPart(head, new THREE.SphereGeometry(0.134, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), mHat, 0, 0.126, -0.008, -0.08);
      addPart(head, new THREE.CylinderGeometry(0.136, 0.138, 0.026, 18), mCoat, 0, 0.146, -0.008, -0.08);
    }

    // Rig handles for smooth Walk / Wheelchair / Cane / Ghost / Driver / Bus Passenger animation
    root.userData.rig = {
      body, ghost,
      frame: isFem ? 'feminine' : 'masculine',
      hasCane: body === 'cane',
      isWheelchair: body === 'wheelchair',
      bodyRoot, pelvis, torso, head, armL, armR, legL, legR, wcWheels, whiteCane, ghostAura,
      baseHipY: hipY, photographer,
      dispose() {
        for (const g of disposables) if (g && g.dispose) g.dispose();
        for (const m of mats) if (m && m.dispose) m.dispose();
        for (const t of textures) if (t && t.dispose) t.dispose();
      }
    };

    return root;
  }

  function animateFigure(figure, phase, isMoving, timeSec = 0) {
    const r = figure && figure.userData && figure.userData.rig;
    if (!r) return;

    if (r.ghost) {
      r.bodyRoot.position.y = 0.15 + Math.sin(timeSec * 2.1) * 0.065;
      r.torso.rotation.z = Math.sin(timeSec * 1.3) * 0.035;
      if (r.ghostAura) {
        const sc = 0.92 + Math.sin(timeSec * 2.1) * 0.10;
        r.ghostAura.scale.set(sc, 1, sc);
      }
    } else {
      r.bodyRoot.position.y = 0;
      r.torso.rotation.z = 0;
    }

    if (r.body === 'wheelchair') {
      const push = isMoving ? Math.sin(phase) * 0.32 : 0;
      r.armL.rotation.x = -0.55 + push;
      r.armR.rotation.x = -0.55 + push;
      for (const w of r.wcWheels) {
        if (isMoving) w.rotation.x = phase * 0.85;
      }
      r.head.rotation.y = Math.sin(timeSec * 0.8) * 0.06;
      return;
    }

    const s = isMoving ? Math.sin(phase) : 0;
    const bounce = isMoving ? Math.abs(Math.cos(phase)) * 0.032 : Math.sin(timeSec * 1.4) * 0.008;
    r.pelvis.position.y = r.baseHipY + (r.photographer ? 0 : bounce);
    if (r.photographer) r.torso.position.y = .09 + bounce * .5;
    r.legL.rotation.x = s * 0.56;
    r.legR.rotation.x = -s * 0.56;
    r.armL.rotation.x = -s * 0.44;
    if (r.body === 'cane') {
      // Sweeping white cane arc while walking!
      r.armR.rotation.x = -0.22 + s * 0.10;
      r.armR.rotation.z = 0.06 + (isMoving ? Math.sin(phase * 0.9) * 0.28 : Math.sin(timeSec * 1.2) * 0.06);
    } else {
      r.armR.rotation.x = s * 0.44;
      r.armR.rotation.z = 0;
    }
    r.torso.rotation.y = isMoving ? s * 0.07 : 0;
    r.head.rotation.y = Math.sin(timeSec * 0.75) * 0.08;
  }

  // ===========================================================================
  // BUS DRIVER & BUS PASSENGER ADAPTERS (Drop-in replacements for plain white NPCs)
  // ===========================================================================
  function buildFigurenkammerDriverRig(THREE, opts = {}) {
    const npcs = Array.isArray(opts.npcs) ? opts.npcs : [];
    const base = opts.def || npcs.find(n => n && n.role === 'driver') || {
      id: 'uwe_keller',
      name: 'Uwe Keller',
      title: 'Busfahrer · Linie 2',
      frame: 'masculine',
      wheelchair: false,
      cane: false,
      ghost: false,
      era: 'work',
      hairStyle: 'crop',
      headwear: 'peaked',
      neckwear: 'tie',
      coatKind: 'driver',
      under: 'shirt',
      legs: 'trousers',
      shoes: 'oxfords',
      wrap: 'none',
      face: 'stubble',
      prop: 'none',
      colors: { coat: '#1e324a', skin: '#e0b090', trousers: '#181e28', hair: '#5a4e44', hat: '#1a2434', shirt: '#dce8f5' }
    };
    const driverDef = Object.assign({}, base, {
      wheelchair: false,
      cane: false,
      ghost: false,
      prop: 'none' // keep both hands free for steering wheel & Door 2 wheelchair ramp
    });
    const grp = buildFigurenkammerFigure(THREE, driverDef);
    const r = grp.userData.rig;
    return {
      grp,
      body: r.bodyRoot,
      torso: r.torso,
      pelvis: r.pelvis,
      leftArmPivot: r.armL,
      rightArmPivot: r.armR,
      leftLegPivot: r.legL,
      rightLegPivot: r.legR,
      rig: r,
      def: driverDef
    };
  }

  function buildFigurenkammerBusPassenger(THREE, kind, opts = {}) {
    const npcs = Array.isArray(opts.npcs) ? opts.npcs : [];
    const claimedIds = opts.claimedIds || null;
    const stopId = String(opts.stopId || '').toLowerCase();
    const index = Number(opts.index || 0);

    const matchesKind = (n) => {
      if (!n || n.role === 'driver') return false;
      if (kind === 'wheelchair') return !!n.wheelchair;
      if (kind === 'blind') return !!n.cane && !n.wheelchair;
      return !n.wheelchair && !n.cane;
    };

    const stopMatches = (n) => {
      if (!stopId || !n.place || !n.place.id) return false;
      const pid = String(n.place.id).toLowerCase();
      return stopId === pid || stopId.indexOf(pid) === 0 || pid.indexOf(stopId) === 0;
    };

    // 1. Prefer an unclaimed matching passenger from the exported Figurenkammer roster
    let chosen = null;
    const candidates = npcs.filter(n => matchesKind(n) && (!claimedIds || !claimedIds.has(n.id)));
    if (candidates.length) {
      chosen = candidates.find(n => n.role === 'passenger' && stopMatches(n))
        || candidates.find(n => n.role === 'passenger')
        || candidates.find(n => stopMatches(n))
        || null;
      if (chosen && claimedIds) claimedIds.add(chosen.id);
    }

    // 2. Otherwise deterministically synthesize a distinct Weimar citizen (ZERO plain white boxes!)
    if (!chosen) {
      const CITIZEN_BANK = [
        { name: 'Hannah Seidel', frame: 'feminine', era: 'casual', coatKind: 'trench', under: 'turtleneck', legs: 'trousers', shoes: 'boots', headwear: 'beret', neckwear: 'scarf', hairStyle: 'bob', prop: 'satchel', colors: { coat: '#b89b72', skin: '#e8c4a2', trousers: '#242934', hair: '#4a2e1d', hat: '#6b222a', shirt: '#f0e6d6' } },
        { name: 'Jonas Richter', frame: 'masculine', era: 'casual', coatKind: 'denim', under: 'tee', legs: 'jeans', shoes: 'sneakers', headwear: 'beanie', neckwear: 'none', hairStyle: 'crop', prop: 'backpack', colors: { coat: '#38597a', skin: '#d4a574', trousers: '#2b3e56', hair: '#2a1d14', hat: '#46382b', shirt: '#ece8df' } },
        { name: 'Maja Berger', frame: 'feminine', era: 'casual', coatKind: 'cardigan', under: 'blouse', legs: 'skirt', shoes: 'oxfords', headwear: 'glasses', neckwear: 'scarf', hairStyle: 'ponytail', prop: 'book', colors: { coat: '#7d4a3a', skin: '#f3d5c4', trousers: '#2b303a', hair: '#9a5b2c', hat: '#2b2420', shirt: '#f5efe6' } },
        { name: 'Lukas Hoffmann', frame: 'masculine', era: 'casual', coatKind: 'overcoat', under: 'shirt', legs: 'trousers', shoes: 'oxfords', headwear: 'none', neckwear: 'scarf', hairStyle: 'side', prop: 'satchel', colors: { coat: '#3c424b', skin: '#e0b090', trousers: '#1f232a', hair: '#3b2a1a', hat: '#2c2621', shirt: '#d8e2ec' } },
        { name: 'Miriam Novak', frame: 'feminine', era: 'summer', coatKind: 'sundress', under: 'none', legs: 'shorts', shoes: 'sandals', headwear: 'sunglasses', neckwear: 'none', hairStyle: 'long', prop: 'satchel', colors: { coat: '#c86b58', skin: '#c9a27a', trousers: '#c86b58', hair: '#231915', hat: '#3a2c24', shirt: '#f6efe4' } },
        { name: 'Felix Brandt', frame: 'masculine', era: 'casual', coatKind: 'hoodie', under: 'none', legs: 'jeans', shoes: 'sneakers', headwear: 'cap', neckwear: 'none', hairStyle: 'buzz', prop: 'backpack', colors: { coat: '#465e4d', skin: '#e8c4a2', trousers: '#29394d', hair: '#5c4632', hat: '#243028', shirt: '#e6e4de' } },
        { name: 'Nadine Krüger', frame: 'feminine', era: 'casual', coatKind: 'blazer', under: 'blouse', legs: 'trousers', shoes: 'heels', headwear: 'none', neckwear: 'none', hairStyle: 'bun', prop: 'satchel', colors: { coat: '#2b3a4c', skin: '#f7e6dc', trousers: '#202630', hair: '#c49650', hat: '#1a1a1a', shirt: '#f7f4ee' } },
        { name: 'Samir Haddad', frame: 'masculine', era: 'work', coatKind: 'smock', under: 'shirt', legs: 'trousers', shoes: 'workboots', headwear: 'none', neckwear: 'none', hairStyle: 'curls', prop: 'none', colors: { coat: '#6e6456', skin: '#a86b3c', trousers: '#2d3138', hair: '#181412', hat: '#2d2926', shirt: '#e8e2d5' } },
        { name: 'Clara Weiß', frame: 'feminine', era: 'summer', coatKind: 'croptop', under: 'none', legs: 'hotpants', shoes: 'sneakers', headwear: 'none', neckwear: 'choker', hairStyle: 'braids', prop: 'backpack', colors: { coat: '#d48a6a', skin: '#e0b090', trousers: '#324864', hair: '#4a3121', hat: '#26201c', shirt: '#f7f4ee' } },
        { name: 'Stefan Lorenz', frame: 'masculine', era: 'casual', coatKind: 'leather', under: 'tee', legs: 'jeans', shoes: 'boots', headwear: 'none', neckwear: 'none', hairStyle: 'undercut', prop: 'none', colors: { coat: '#2c2624', skin: '#d4a574', trousers: '#222d3d', hair: '#2e241b', hat: '#1c1816', shirt: '#cfd4d8' } },
        { name: 'Amelie Scholz', frame: 'feminine', era: 'casual', coatKind: 'dress', under: 'none', legs: 'stockings', shoes: 'boots', headwear: 'beret', neckwear: 'scarf', hairStyle: 'long', prop: 'umbrella', colors: { coat: '#5c3c4c', skin: '#f3d5c4', trousers: '#262228', hair: '#382218', hat: '#402634', shirt: '#f0e8dc' } },
        { name: 'David Kowalski', frame: 'masculine', era: 'casual', coatKind: 'tee', under: 'none', legs: 'shorts', shoes: 'sneakers', headwear: 'sunglasses', neckwear: 'none', hairStyle: 'crop', prop: 'none', colors: { coat: '#4f6d7a', skin: '#e8c4a2', trousers: '#585247', hair: '#7a5c3a', hat: '#1a1a1a', shirt: '#f2efe8' } }
      ];
      const p = CITIZEN_BANK[Math.abs(index) % CITIZEN_BANK.length];
      chosen = {
        id: 'bus_cit_' + index + '_' + kind,
        name: p.name,
        title: kind === 'wheelchair' ? 'Fahrgast (Rollstuhl)' : (kind === 'blind' ? 'Fahrgast (Blindenstock)' : 'Weimarer Fahrgast'),
        frame: p.frame,
        wheelchair: kind === 'wheelchair',
        cane: kind === 'blind',
        ghost: false,
        era: p.era,
        hairStyle: p.hairStyle === 'bob' ? 'side' : p.hairStyle,
        headwear: kind === 'blind' ? 'sunglasses' : p.headwear,
        neckwear: p.neckwear,
        coatKind: p.coatKind,
        under: p.under,
        legs: kind === 'wheelchair' && (p.legs === 'skirt' || p.legs === 'miniskirt') ? 'trousers' : p.legs,
        shoes: p.shoes,
        wrap: 'none',
        face: p.frame === 'masculine' && (index % 3 === 0) ? 'stubble' : 'none',
        prop: (kind === 'wheelchair' || kind === 'blind') ? 'none' : p.prop,
        role: 'passenger',
        colors: Object.assign({}, p.colors),
        dialogue: ['Warte auf die Linie 2.', 'Guten Tag in Weimar!']
      };
    }

    const finalDef = Object.assign({}, chosen, {
      wheelchair: kind === 'wheelchair',
      cane: kind === 'blind',
      ghost: false
    });
    const mesh = buildFigurenkammerFigure(THREE, finalDef);
    const r = mesh.userData.rig;
    mesh.userData.npcDef = finalDef;
    mesh.userData.limbs = {
      leftLeg: r.legL,
      rightLeg: r.legR,
      leftArm: r.armL,
      rightArm: r.armR,
      wcWheels: r.wcWheels || [],
      bodyRoot: r.bodyRoot,
      pelvis: r.pelvis,
      hasCane: kind === 'blind',
      isWheelchair: kind === 'wheelchair'
    };
    return mesh;
  }

  // ===========================================================================
  // WEIMAR 3D RUNTIME SPAWNER (Used identically by exported weimar_npcs.js!)
  // Includes full Wheelchair-Can't-Access-Stairs enforcement!
  // ===========================================================================
  function spawnFigurenkammerNpcs(opts) {
    const {
      THREE, scene, groundY, llToXZ, blocked,
      sampleWalkable, isWheelchairStairBlocked,
      npcs, skipIds, skipRoles
    } = opts;
    const list = Array.isArray(npcs) ? npcs : [];
    const skipIdSet = skipIds instanceof Set ? skipIds : new Set(Array.isArray(skipIds) ? skipIds : []);
    const skipRoleSet = skipRoles instanceof Set ? skipRoles : new Set(Array.isArray(skipRoles) ? skipRoles : []);
    const group = new THREE.Group();
    group.name = 'Figurenkammer_NPCs';
    scene.add(group);

    function resolveNpcGroundY(x, z, curY, isWheelchair) {
      let baseTerrain = typeof groundY === 'function' ? groundY(x, z) : 0;
      if (typeof sampleWalkable === 'function') {
        const sw = sampleWalkable(x, z, curY, isWheelchair);
        if (sw && sw.y > -1e5) {
          if (sw.allowBelow) return sw.y;
          return Math.max(baseTerrain, sw.y);
        }
      }
      return baseTerrain;
    }

    function isNpcMoveBlocked(nx, nz, curY, isWheelchair, isGhost) {
      if (isGhost) return false;
      const rad = isWheelchair ? 0.42 : 0.35;
      if (typeof blocked === 'function' && blocked(nx, nz, curY, rad, isWheelchair)) return true;
      if (isWheelchair) {
        if (typeof isWheelchairStairBlocked === 'function' && isWheelchairStairBlocked(nx, nz, curY, rad)) {
          return true;
        }
        const nextY = resolveNpcGroundY(nx, nz, curY, true);
        // Wheelchairs cannot climb steps/curbs (> 14 cm sudden rise) or drop down staircases (> 32 cm drop)
        if ((nextY - curY) > 0.14 || (curY - nextY) > 0.32) return true;
      }
      return false;
    }

    const spawned = [];
    for (let idx = 0; idx < list.length; idx++) {
      const def = list[idx];
      if (!def) continue;
      if (skipIdSet.has(def.id)) continue;
      if (def.role && skipRoleSet.has(def.role)) continue;

      const mesh = buildFigurenkammerFigure(THREE, def);
      const [hx, hz] = def.anchor ? [def.anchor.x,def.anchor.z] : llToXZ(def.place.lat, def.place.lon);
      const isWC = !!def.wheelchair;
      // Slight deterministic radial offset so multiple NPCs at same landmark never overlap
      const offAngle = idx * 2.39996;
      const offR = def.anchor || idx === 0 ? 0 : 1.15 + (idx % 3) * 0.55;
      let sx = hx + Math.cos(offAngle) * offR;
      let sz = hz + Math.sin(offAngle) * offR;
      let sy = def.anchor?.y ?? resolveNpcGroundY(sx, sz, typeof groundY === 'function' ? groundY(sx, sz) : 0, isWC);

      // Ensure wheelchair NPCs never spawn directly on top of a staircase
      if (isWC && !def.ghost && typeof isWheelchairStairBlocked === 'function' && isWheelchairStairBlocked(sx, sz, sy, 0.45)) {
        for (let k = 0; k < 8; k++) {
          const a = k * (Math.PI / 4);
          const tx = hx + Math.cos(a) * 2.2;
          const tz = hz + Math.sin(a) * 2.2;
          const ty = resolveNpcGroundY(tx, tz, sy, true);
          if (!isWheelchairStairBlocked(tx, tz, ty, 0.45)) {
            sx = tx; sz = tz; sy = ty;
            break;
          }
        }
      }

      mesh.position.set(sx, sy, sz);
      if (def.anchor) mesh.rotation.y = def.anchor.yaw;
      group.add(mesh);

      const patrolXZ = def.patrolPlace ? llToXZ(def.patrolPlace.lat, def.patrolPlace.lon) : null;
      spawned.push({
        def,
        mesh,
        homeX: sx,
        homeZ: sz,
        x: sx,
        z: sz,
        y: sy,
        yaw: def.anchor?.yaw ?? (idx * 1.1) % (Math.PI * 2),
        targetX: patrolXZ ? patrolXZ[0] : sx,
        targetZ: patrolXZ ? patrolXZ[1] : sz,
        goingToPatrol: true,
        waitTimer: 0.5 + (idx % 4) * 0.7,
        walkPhase: idx * 0.8,
        lineIdx: 0
      });
    }

    let elapsed = 0;

    function update(dt, player) {
      const step = Math.min(0.08, Math.max(0.001, dt || 0.016));
      elapsed += step;
      let nearestPrompt = '';
      let nearestDist = 3.2;

      for (const n of spawned) {
        const b = n.def.behavior || 'idle';
        const isWC = !!n.def.wheelchair;
        let moving = false;

        if (b === 'wander' || b === 'patrol') {
          if (n.waitTimer > 0) {
            n.waitTimer -= step;
            if (n.waitTimer <= 0 && b === 'wander') {
              const r = Math.max(2, n.def.wanderRadius || 8);
              for (let tries = 0; tries < 6; tries++) {
                const ang = Math.random() * Math.PI * 2;
                const d = 1.5 + Math.random() * r;
                const cx = n.homeX + Math.cos(ang) * d;
                const cz = n.homeZ + Math.sin(ang) * d;
                if (!isWC || !isNpcMoveBlocked(cx, cz, n.y, true, !!n.def.ghost)) {
                  n.targetX = cx;
                  n.targetZ = cz;
                  break;
                }
              }
            }
          } else {
            const dx = n.targetX - n.x;
            const dz = n.targetZ - n.z;
            const dist = Math.hypot(dx, dz);
            if (dist < 0.65) {
              n.waitTimer = b === 'patrol' ? 2.2 : (1.5 + Math.random() * 2.5);
              if (b === 'patrol' && n.def.patrolPlace) {
                n.goingToPatrol = !n.goingToPatrol;
                const [px, pz] = llToXZ(n.def.patrolPlace.lat, n.def.patrolPlace.lon);
                n.targetX = n.goingToPatrol ? px : n.homeX;
                n.targetZ = n.goingToPatrol ? pz : n.homeZ;
              }
            } else {
              const spd = Math.max(0.8, Math.min(2.4, (n.def.speed || 3.8) * 0.42));
              const moveLen = spd * step;
              let nx = n.x + (dx / dist) * moveLen;
              let nz = n.z + (dz / dist) * moveLen;
              let hit = isNpcMoveBlocked(nx, nz, n.y, isWC, !!n.def.ghost);

              // If a wheelchair NPC encounters stairs/obstacle, smoothly attempt an accessible side detour
              if (hit && isWC) {
                const baseAng = Math.atan2(dx, dz);
                for (const off of [0.95, -0.95, 1.75, -1.75]) {
                  const tx = n.x + Math.sin(baseAng + off) * moveLen;
                  const tz = n.z + Math.cos(baseAng + off) * moveLen;
                  if (!isNpcMoveBlocked(tx, tz, n.y, true, !!n.def.ghost)) {
                    nx = tx; nz = tz; hit = false;
                    break;
                  }
                }
              }

              if (hit) {
                n.waitTimer = 1.2;
                if (b === 'patrol' && isWC) {
                  // Wheelchair patrol turns back cleanly if stairs block its path
                  n.goingToPatrol = !n.goingToPatrol;
                  if (n.def.patrolPlace) {
                    const [px, pz] = llToXZ(n.def.patrolPlace.lat, n.def.patrolPlace.lon);
                    n.targetX = n.goingToPatrol ? px : n.homeX;
                    n.targetZ = n.goingToPatrol ? pz : n.homeZ;
                  }
                }
              } else {
                const mdx = nx - n.x;
                const mdz = nz - n.z;
                n.x = nx;
                n.z = nz;
                n.yaw = Math.atan2(mdx, mdz);
                moving = true;
              }
            }
          }
        } else if (player && !n.def.anchor) {
          // Idle / wait_stop NPCs gently turn toward passing player within 6m
          const pdx = player.x - n.x;
          const pdz = player.z - n.z;
          const pd = Math.hypot(pdx, pdz);
          if (pd < 6.0 && pd > 0.25) {
            const targetYaw = Math.atan2(pdx, pdz);
            let diff = targetYaw - n.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            n.yaw += diff * Math.min(1, step * 4.0);
          }
        }

        n.y = n.def.anchor?.y ?? resolveNpcGroundY(n.x, n.z, n.y, isWC);
        n.mesh.position.set(n.x, n.y, n.z);
        n.mesh.rotation.y = n.yaw;
        if (moving) n.walkPhase += step * 7.2;
        animateFigure(n.mesh, n.walkPhase, moving, elapsed);

        if (player) {
          const pd = Math.hypot(player.x - n.x, player.z - n.z);
          if (pd < nearestDist && Math.abs((player.y ?? n.y) - n.y) < 2.2) {
            nearestDist = pd;
            nearestPrompt = `[E] Mit ${n.def.name} (${n.def.title}) sprechen`;
          }
        }
      }

      return { promptText: nearestPrompt, count: spawned.length };
    }

    function handleInteractKey(player) {
      if (!player) return null;
      let best = null, bestD = 3.4;
      for (const n of spawned) {
        const d = Math.hypot(player.x - n.x, player.z - n.z);
        if (d < bestD && Math.abs((player.y ?? n.y) - n.y) < 2.2) {
          bestD = d;
          best = n;
        }
      }
      if (!best) return null;
      const lines = best.def.dialogue && best.def.dialogue.length ? best.def.dialogue : ['Guten Tag.'];
      const line = lines[best.lineIdx % lines.length];
      best.lineIdx = (best.lineIdx + 1) % lines.length;
      return `${best.def.name}: „${line}“`;
    }

    function dispose() {
      for (const n of spawned) {
        if (n.mesh && n.mesh.userData && n.mesh.userData.rig) n.mesh.userData.rig.dispose();
      }
      spawned.length = 0;
      if (group.parent) group.parent.remove(group);
    }

    return { group, npcs: spawned, update, handleInteractKey, dispose };
  }

  // ===========================================================================
  // SELF-CONTAINED weimar_npcs.js EXPORTER
  // Generates a single drop-in file that requires ZERO external helper scripts!
  // ===========================================================================
  function generateWeimarNpcsScript(roster) {
    const gameNpcs = (Array.isArray(roster) ? roster : OPENING_BUS_CREW).map(toGameNpc);
    const builderSrc   = buildFigurenkammerFigure.toString();
    const animSrc      = animateFigure.toString();
    const driverSrc    = buildFigurenkammerDriverRig.toString();
    const passengerSrc = buildFigurenkammerBusPassenger.toString();
    const spawnerSrc   = spawnFigurenkammerNpcs.toString();

    return [
      '/* ============================================================================',
      ' * Weimar 3D — Exported Figurenkammer NPCs (weimar_npcs.js)',
      ' * Generated by Figurenkammer · Self-contained Three.js NPC, Driver & Passenger runtime.',
      ' * Includes full Wheelchair-Can\'t-Access-Stairs enforcement for Figurenkammer NPCs.',
      ' * ============================================================================ */',
      '(function (global) {',
      '  \'use strict\';',
      '',
      '  const FIGURENKAMMER_NPCS = ' + JSON.stringify(gameNpcs, null, 2) + ';',
      '',
      '  ' + builderSrc.replace(/\n/g, '\n  '),
      '',
      '  ' + animSrc.replace(/\n/g, '\n  '),
      '',
      '  ' + driverSrc.replace(/\n/g, '\n  '),
      '',
      '  ' + passengerSrc.replace(/\n/g, '\n  '),
      '',
      '  ' + spawnerSrc.replace(/\n/g, '\n  '),
      '',
      '  global.FIGURENKAMMER_NPCS = FIGURENKAMMER_NPCS;',
      '  global.buildFigurenkammerFigure = buildFigurenkammerFigure;',
      '  global.animateFigurenkammerFigure = animateFigure;',
      '  global.buildFigurenkammerDriverRig = function (THREE, opts) {',
      '    return buildFigurenkammerDriverRig(THREE, Object.assign({ npcs: FIGURENKAMMER_NPCS }, opts || {}));',
      '  };',
      '  global.buildFigurenkammerBusPassenger = function (THREE, kind, opts) {',
      '    return buildFigurenkammerBusPassenger(THREE, kind, Object.assign({ npcs: FIGURENKAMMER_NPCS }, opts || {}));',
      '  };',
      '  global.spawnFigurenkammerNpcs = function (opts) {',
      '    return spawnFigurenkammerNpcs(Object.assign({}, opts, { npcs: (opts && opts.npcs) || FIGURENKAMMER_NPCS }));',
      '  };',
      '})(window);',
      ''
    ].join('\n');
  }

  // ===========================================================================
  // STATIC SKYRIM-MANNEQUIN STATUE BUILDER
  // Builds a posed figure with one shared material, then grounds and freezes it.
  // ===========================================================================
  function buildFigurenkammerStatue(THREE, opts = {}) {
    const baseSpec = Object.assign({
      id: opts.id || 'statue_figure',
      frame: 'masculine',
      body: 'standing',
      wheelchair: false,
      cane: false,
      ghost: false,
      hairStyle: 'crop',
      headwear: 'none',
      neckwear: 'none',
      coatKind: 'goethe',
      under: 'waistcoat',
      legs: 'trousers',
      shoes: 'oxfords',
      wrap: 'none',
      face: 'none',
      prop: 'none'
    }, opts.spec || {});
    // Statues are always standing solid figures (never animated ghost/wheelchair)
    baseSpec.body = 'standing';
    baseSpec.wheelchair = false;
    baseSpec.cane = false;
    baseSpec.ghost = false;

    const ownsMat = !opts.material;
    const statueMat = opts.material || new THREE.MeshStandardMaterial({
      color: opts.color !== undefined ? opts.color : 0x354239,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.46,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.60,
      side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
    });

    const fig = buildFigurenkammerFigure(THREE, baseSpec, statueMat);
    const rig = fig.userData && fig.userData.rig;

    // 1. Apply fixed sculptural pose (Euler x/y/z in radians)
    if (rig && opts.pose) {
      const applyEuler = (node, p) => {
        if (!node || !p) return;
        if (Number.isFinite(p.x)) node.rotation.x = p.x;
        if (Number.isFinite(p.y)) node.rotation.y = p.y;
        if (Number.isFinite(p.z)) node.rotation.z = p.z;
      };
      applyEuler(rig.bodyRoot, opts.pose.bodyRoot);
      applyEuler(rig.pelvis, opts.pose.pelvis);
      applyEuler(rig.torso, opts.pose.torso);
      applyEuler(rig.head, opts.pose.head);
      applyEuler(rig.armL, opts.pose.armL);
      applyEuler(rig.armR, opts.pose.armR);
      applyEuler(rig.legL, opts.pose.legL);
      applyEuler(rig.legR, opts.pose.legR);
    }

    fig.traverse(obj => {
      if (!obj.isMesh) return;
      obj.castShadow = opts.castShadow !== false;
      obj.receiveShadow = opts.receiveShadow !== false;
    });

    // 3. Scale cleanly to targetHeight (or uniform scale) & ground flush to y = 0.000
    const root = new THREE.Group();
    root.name = `Statue_${baseSpec.id}`;
    root.add(fig);

    fig.updateMatrixWorld(true);
    const boxBefore = new THREE.Box3().setFromObject(fig);
    const curH = boxBefore.max.y - boxBefore.min.y;
    let sc = Number.isFinite(opts.scale) ? opts.scale : 1.0;
    if (Number.isFinite(opts.targetHeight) && curH > 0.05) {
      sc = opts.targetHeight / curH;
    }
    fig.scale.setScalar(sc);
    fig.updateMatrixWorld(true);
    const boxAfter = new THREE.Box3().setFromObject(fig);
    const centerX = (boxAfter.min.x + boxAfter.max.x) * 0.5;
    const centerZ = (boxAfter.min.z + boxAfter.max.z) * 0.5;
    fig.position.set(
      opts.centerXZ === false ? 0 : -centerX,
      -boxAfter.min.y,
      opts.centerXZ === false ? 0 : -centerZ
    );

    // 4. Strip ALL animation / movement hooks & freeze child transforms (Skyrim mannequin style)
    if (fig.userData) {
      delete fig.userData.rig;
      fig.userData.isStaticStatue = true;
    }
    fig.traverse(obj => {
      obj.updateMatrix();
      obj.matrixAutoUpdate = false;
    });
    root.userData = {
      isStaticStatue: true,
      staticMannequin: true,
      statueMaterial: statueMat,
      dispose() {
        rig?.dispose();
        if (ownsMat && statueMat && statueMat.dispose) statueMat.dispose();
      }
    };
    return root;
  }

  global.buildFigurenkammerStatue = buildFigurenkammerStatue;

  global.WeimarFigurenkammerEngine = {
    BODY_DEFAULTS,
    SKIN_SWATCHES,
    HAIR_SWATCHES,
    GARMENT_SWATCHES,
    WEIMAR_PLACES,
    OPTION_CATALOG,
    OUTFIT_STAMPS,
    NPC_DEFAULTS,
    OPENING_BUS_CREW,
    createNpc,
    getPlaceById,
    toGameNpc,
    buildFigurenkammerFigure,
    buildFigurenkammerStatue,
    animateFigure,
    buildFigurenkammerDriverRig,
    buildFigurenkammerBusPassenger,
    spawnFigurenkammerNpcs,
    generateWeimarNpcsScript
  };
})(window);
