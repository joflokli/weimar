// Weimar 3D — Bauhaus-Universität Weimar Campus Exteriors & Accessibility Module
// Covers all 41 university building entries (~48 wings) from the official
// "Uni für Alle — Gebäude- und Lagepläne zur Orientierung" (Stand Dezember 2026).
// Standalone browser module (IIFE). Load before the main script in weimar3d_herder_chars_dgm.html:
//   <script src="weimar_bauhaus_campus.js"></script>
//   <script src="weimar_bauhaus_interiors.js"></script>
(function (global) {
  'use strict';

  let THREE = global.THREE;

  // =========================================================================
  // 1. COMPLETE 41-BUILDING CATALOG (VERIFIED OSM IDS + PDF SCHEMATICS)
  // =========================================================================
  // Note: Includes Marienstraße 9 (p. 47, omitted from the PDF's TOC on p. 3).
  // Missing PDF floors (Marienstr. 14 EG/2.OG, Trierer Str. 12 upper, Coudraystr. 4 3.OG)
  // render complete exterior massing estimated from OSM levels + Weimar floor heights.
  const BAUHAUS_BUILDINGS = [
    // --- CLUSTER 1: CORE CAMPUS (20 entries) ---
    {
      id: 'amalien13',
      name: 'Amalienstraße 13',
      shortName: 'Amalienstr. 13',
      address: 'Amalienstraße 13',
      cluster: 'core',
      pdfPages: [6],
      osmIds: [110288864],
      street: 'Amalienstraße',
      hnrs: ['13'],
      lat: 50.974959, lon: 11.327480,
      fallbackW: 16, fallbackD: 28, fallbackRot: -1.07,
      archetype: 'historicVilla',
      wallColor: '#e8dfc9', trimColor: '#f5f0e2', roofType: 'hipped', roofColor: '#9e4b35',
      floors: ['KG', 'EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.45,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'gs6',
      name: 'Geschwister-Scholl-Straße 6 (Prellerhaus)',
      shortName: 'GS 6 · Prellerhaus',
      address: 'Geschwister-Scholl-Straße 6',
      cluster: 'core',
      pdfPages: [34],
      osmIds: [110297112],
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['6'],
      lat: 50.973994, lon: 11.329009,
      fallbackW: 18, fallbackD: 15, fallbackRot: -1.07,
      archetype: 'historicVilla',
      wallColor: '#e2d09c', trimColor: '#f4ecd5', roofType: 'mansard', roofColor: '#564d46',
      floors: ['EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.5,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'gs6a',
      name: 'Geschwister-Scholl-Straße 6a (Bauhaus.Atelier)',
      shortName: 'GS 6a · Bauhaus.Atelier',
      address: 'Geschwister-Scholl-Straße 6a',
      cluster: 'core',
      pdfPages: [35],
      osmIds: [110297126],
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['6a'],
      lat: 50.974244, lon: 11.328913,
      fallbackW: 13, fallbackD: 14, fallbackRot: -1.07,
      archetype: 'glassPavilion',
      wallColor: '#c9c2b2', trimColor: '#2f353b', roofType: 'greenhouse', roofColor: '#98b4c4',
      floors: ['EG'],
      aboveGroundLevels: 1, floorH: 4.2,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 0, assemblyPoint: true }
    },
    {
      id: 'gs7',
      name: 'Van-de-Velde-Bau (Geschwister-Scholl-Straße 7)',
      shortName: 'GS 7 · Van-de-Velde-Bau',
      address: 'Geschwister-Scholl-Straße 7',
      cluster: 'core',
      pdfPages: [36, 37],
      osmIds: [110288867],
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['7'],
      lat: 50.974790, lon: 11.328310,
      fallbackW: 44.8, fallbackD: 50.9, fallbackRot: -1.0654,
      archetype: 'unescoVelde',
      wallColor: '#b8bcba', trimColor: '#d0d3d1', roofType: 'gable', roofColor: '#4c4440',
      floors: ['EG', 'ZG', '1.OG'],
      aboveGroundLevels: 2.5, floorH: 4.1,
      hasWalkableInterior: true,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'gs8',
      name: 'Hauptgebäude (Geschwister-Scholl-Straße 8)',
      shortName: 'GS 8 · Hauptgebäude',
      address: 'Geschwister-Scholl-Straße 8',
      cluster: 'core',
      pdfPages: [38, 39],
      osmIds: [110288877],
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['8', '8a', '8b'],
      lat: 50.974551, lon: 11.329194,
      fallbackW: 93.0, fallbackD: 26.5, fallbackRot: 0.5012,
      archetype: 'unescoHaupt',
      wallColor: '#e5c872', trimColor: '#f4ead0', roofType: 'barrelVault', roofColor: '#b84a32',
      floors: ['KG', 'EG', '1.OG', '2.ZG', '2.OG'],
      aboveGroundLevels: 3.5, floorH: 4.1,
      hasWalkableInterior: true,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG', '2.OG'], aed: true, restRoom: true, parking: 2, assemblyPoint: true }
    },
    {
      id: 'gs13',
      name: 'Geschwister-Scholl-Straße 13 (Werkstätten)',
      shortName: 'GS 13 · Werkstätten',
      address: 'Geschwister-Scholl-Straße 13',
      cluster: 'core',
      pdfPages: [40],
      osmIds: [110288868, 110288872],
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['13'],
      lat: 50.975185, lon: 11.328333,
      fallbackW: 48, fallbackD: 24, fallbackRot: -2.64,
      archetype: 'modernWhite',
      wallColor: '#ecece8', trimColor: '#3a4046', roofType: 'flat', roofColor: '#787d82',
      floors: ['EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 3.6,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'gs15',
      name: 'Geschwister-Scholl-Straße 15',
      shortName: 'GS 15',
      address: 'Geschwister-Scholl-Straße 15',
      cluster: 'core',
      pdfPages: [41],
      osmIds: [110288859],
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['15'],
      lat: 50.974998, lon: 11.328836,
      fallbackW: 28, fallbackD: 23, fallbackRot: -2.64,
      archetype: 'modernRedBox',
      wallColor: '#eeefec', trimColor: '#c92e28', roofType: 'flat', roofColor: '#6f7479',
      floors: ['EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.4,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'belv1',
      name: 'Belvederer Allee 1',
      shortName: 'Belvederer Allee 1',
      address: 'Belvederer Allee 1',
      cluster: 'core',
      pdfPages: [14],
      osmIds: [110297130],
      street: 'Belvederer Allee',
      hnrs: ['1'],
      lat: 50.974409, lon: 11.329717,
      fallbackW: 23, fallbackD: 27, fallbackRot: -1.07,
      archetype: 'villaGableGlass',
      wallColor: '#e7dec9', trimColor: '#f5efe0', roofType: 'gable', roofColor: '#964935',
      floors: ['EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.55,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'belv1ab',
      name: 'Belvederer Allee 1a & 1b (Kubus / Werkstattkubus)',
      shortName: 'Belvederer Allee 1a/b',
      address: 'Belvederer Allee 1a, b',
      cluster: 'core',
      pdfPages: [15],
      osmIds: [179304310, 179304308],
      street: 'Belvederer Allee',
      hnrs: ['1a', '1b'],
      lat: 50.974243, lon: 11.329307,
      fallbackW: 21, fallbackD: 19, fallbackRot: -1.07,
      archetype: 'modernGlassCube',
      wallColor: '#c4c7ca', trimColor: '#2d3339', roofType: 'flat', roofColor: '#666b70',
      floors: ['KG', 'EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.3,
      accessibility: { ramp: true, elevators: 2, accessibleWC: ['EG', '1.OG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'belv4',
      name: 'Belvederer Allee 4 (Architektur & Urbanistik)',
      shortName: 'Belvederer Allee 4',
      address: 'Belvederer Allee 4',
      cluster: 'core',
      pdfPages: [16],
      osmIds: [138922516],
      street: 'Belvederer Allee',
      hnrs: ['4'],
      lat: 50.973507, lon: 11.330608,
      fallbackW: 22, fallbackD: 20, fallbackRot: -0.95,
      archetype: 'historicVilla',
      wallColor: '#e5d9bc', trimColor: '#f5efe1', roofType: 'hipped', roofColor: '#8d4836',
      floors: ['KG', 'EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 3.6,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'belv5',
      name: 'Belvederer Allee 5 (IfEU)',
      shortName: 'Belvederer Allee 5',
      address: 'Belvederer Allee 5',
      cluster: 'core',
      pdfPages: [17],
      osmIds: [110297132],
      street: 'Belvederer Allee',
      hnrs: ['5'],
      lat: 50.973214, lon: 11.330884,
      fallbackW: 28, fallbackD: 24, fallbackRot: -0.95,
      archetype: 'villaTower',
      wallColor: '#d39a86', trimColor: '#f0e2d0', roofType: 'hipped', roofColor: '#7a4538',
      floors: ['KG', 'EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.6,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'belv6',
      name: 'Belvederer Allee 6',
      shortName: 'Belvederer Allee 6',
      address: 'Belvederer Allee 6',
      cluster: 'core',
      pdfPages: [18],
      osmIds: [199808613],
      street: 'Belvederer Allee',
      hnrs: ['6'],
      lat: 50.972640, lon: 11.331487,
      fallbackW: 20, fallbackD: 18, fallbackRot: -0.95,
      archetype: 'historicVilla',
      wallColor: '#e6d39a', trimColor: '#f6eed6', roofType: 'hipped', roofColor: '#8f4a37',
      floors: ['EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.5,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'marien1ab',
      name: 'Marienstraße 1a, b / Bettina-von-Arnim-Straße 1',
      shortName: 'Marienstr. 1a/b',
      address: 'Marienstraße 1a, b',
      cluster: 'core',
      pdfPages: [43, 44],
      osmIds: [113156811, 183863568, 233599677],
      street: 'Marienstraße',
      hnrs: ['1', '1a', '1b'],
      altStreet: 'Bettina-von-Arnim-Straße', altHnrs: ['1'],
      lat: 50.976748, lon: 11.328675,
      fallbackW: 36, fallbackD: 32, fallbackRot: -1.08,
      archetype: 'historicBlock',
      wallColor: '#e5dac3', trimColor: '#f5efe2', roofType: 'mansard', roofColor: '#484d54',
      floors: ['EG', '1.OG', '2.OG', '3.OG', 'DG'],
      aboveGroundLevels: 4, floorH: 3.45,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'marien5_7',
      name: 'Marienstraße 5 und 7 A, B',
      shortName: 'Marienstr. 5 & 7',
      address: 'Marienstraße 5 / 7 A, B',
      cluster: 'core',
      pdfPages: [45, 46],
      osmIds: [313604458, 268623926, 313604459],
      street: 'Marienstraße',
      hnrs: ['5', '7', '7a', '7b'],
      lat: 50.976187, lon: 11.328940,
      fallbackW: 28, fallbackD: 36, fallbackRot: -1.08,
      archetype: 'historicBlock',
      wallColor: '#ece6d8', trimColor: '#f7f4ec', roofType: 'hipped', roofColor: '#9b4d37',
      floors: ['EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.4,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'marien9',
      name: 'Marienstraße 9 (Lehrgebäude / Alumni Büro)',
      shortName: 'Marienstr. 9',
      address: 'Marienstraße 9',
      cluster: 'core',
      pdfPages: [47],
      osmIds: [123475059],
      street: 'Marienstraße',
      hnrs: ['9'],
      lat: 50.975739, lon: 11.329232,
      fallbackW: 20, fallbackD: 22, fallbackRot: -1.08,
      archetype: 'historicBlock',
      wallColor: '#e4d8be', trimColor: '#f3ecdc', roofType: 'gable', roofColor: '#924835',
      floors: ['EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.4,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'marien13',
      name: 'Marienstraße 13 A–E (Hörsaalgebäude)',
      shortName: 'M13 · Hörsaalgebäude',
      address: 'Marienstraße 13 A–E',
      cluster: 'core',
      pdfPages: [48, 49],
      osmIds: [123475056, 123475055, 123475061, 123475062, 123475060],
      street: 'Marienstraße',
      hnrs: ['13', '13a', '13b', '13c', '13d', '13e'],
      lat: 50.975716, lon: 11.330044,
      fallbackW: 54.2, fallbackD: 14.1, fallbackRot: -2.6469,
      archetype: 'historicBlock',
      wallColor: '#e6dcc5', trimColor: '#f4eee0', roofType: 'hipped', roofColor: '#8f4734',
      floors: ['EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.55,
      hasWalkableInterior: true,
      accessibility: { ramp: true, elevators: 2, stairlifts: 1, accessibleWC: ['EG', '1.OG'], aed: true, restRoom: false, parking: 2, assemblyPoint: true }
    },
    {
      id: 'marien14',
      name: 'Marienstraße 14 (M14)',
      shortName: 'Marienstr. 14',
      address: 'Marienstraße 14',
      cluster: 'core',
      pdfPages: [50],
      osmIds: [156797578],
      street: 'Marienstraße',
      hnrs: ['14'],
      lat: 50.975350, lon: 11.328981,
      fallbackW: 38, fallbackD: 30, fallbackRot: -1.08,
      archetype: 'historicBlock',
      wallColor: '#ddd5c2', trimColor: '#f1ece0', roofType: 'hipped', roofColor: '#5c554e',
      floors: ['1.OG', '3.OG'], // PDF only maps university-rented floors; full exterior estimated from OSM (4 levels)
      partialPdfFloors: true,
      aboveGroundLevels: 4, floorH: 3.4,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'marien15',
      name: 'Marienstraße 15',
      shortName: 'Marienstr. 15',
      address: 'Marienstraße 15',
      cluster: 'core',
      pdfPages: [51],
      osmIds: [123475057],
      street: 'Marienstraße',
      hnrs: ['15'],
      lat: 50.975314, lon: 11.329690,
      fallbackW: 25, fallbackD: 28, fallbackRot: -1.08,
      archetype: 'historicVilla',
      wallColor: '#e7dec9', trimColor: '#f6f1e4', roofType: 'hipped', roofColor: '#984c36',
      floors: ['EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 3.55,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'marien15b',
      name: 'Mensa am Park (Marienstraße 15 B)',
      shortName: 'M15 B · Mensa am Park',
      address: 'Marienstraße 15 B',
      cluster: 'core',
      pdfPages: [52],
      osmIds: [768781622, 768781623],
      street: 'Marienstraße',
      hnrs: ['15a', '15b'],
      lat: 50.975360, lon: 11.330581,
      fallbackW: 42.4, fallbackD: 54.7, fallbackRot: -1.0869,
      archetype: 'modernGlassConcrete',
      wallColor: '#c9ccce', trimColor: '#2d343b', roofType: 'flat', roofColor: '#6d7378',
      floors: ['EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 4.3,
      hasWalkableInterior: true,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: true, restRoom: false, parking: 2, assemblyPoint: true }
    },
    {
      id: 'marien18',
      name: 'Marienstraße 18 (M18 · Haus der Studierenden)',
      shortName: 'M18',
      address: 'Marienstraße 18',
      cluster: 'core',
      pdfPages: [53],
      osmIds: [110288875],
      street: 'Marienstraße',
      hnrs: ['18'],
      lat: 50.974995, lon: 11.329478,
      fallbackW: 19, fallbackD: 21, fallbackRot: -1.08,
      archetype: 'historicVilla',
      wallColor: '#e7cf7d', trimColor: '#f6eed2', roofType: 'hipped', roofColor: '#984c35',
      floors: ['EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.45,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },

    // --- CLUSTER 2: STEUBENSTRASSE / LIBRARY & LIMONA (3 entries) ---
    {
      id: 'steuben6a',
      name: 'Steubenstraße 6 A (Zuse Medienzentrum)',
      shortName: 'Steubenstr. 6 A',
      address: 'Steubenstraße 6 A',
      cluster: 'steuben',
      pdfPages: [54, 55],
      osmIds: [110919724],
      street: 'Steubenstraße',
      hnrs: ['6a'],
      lat: 50.977888, lon: 11.327132,
      fallbackW: 44, fallbackD: 20, fallbackRot: -0.22,
      archetype: 'modernGlassBrick',
      wallColor: '#a65442', trimColor: '#374049', roofType: 'flat', roofColor: '#666c72',
      floors: ['EG', 'ZG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.4,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'steuben6fg',
      name: 'Universitätsbibliothek & Audimax (Steubenstraße 6 G, F)',
      shortName: 'Bibliothek & Audimax',
      address: 'Steubenstraße 6 G, F',
      cluster: 'steuben',
      pdfPages: [56, 57],
      osmIds: [110919726],
      street: 'Steubenstraße',
      hnrs: ['6', '6f', '6g'],
      lat: 50.977527, lon: 11.327472,
      fallbackW: 44, fallbackD: 64, fallbackRot: -0.22,
      archetype: 'libraryConcrete',
      wallColor: '#bdbbb4', trimColor: '#3a4046', roofType: 'flat', roofColor: '#767a7e',
      floors: ['Ebene -2', 'Ebene -1', 'Ebene 0', 'Ebene +1', 'Ebene +2'],
      aboveGroundLevels: 3.5, floorH: 3.9,
      accessibility: { ramp: true, elevators: 2, accessibleWC: ['Ebene -1', 'Ebene 0', 'Ebene +1'], aed: true, restRoom: true, parking: 2, assemblyPoint: true }
    },
    {
      id: 'steuben8',
      name: 'Limona (Steubenstraße 8)',
      shortName: 'Limona · Steubenstr. 8',
      address: 'Steubenstraße 8',
      cluster: 'steuben',
      pdfPages: [58, 59],
      osmIds: [110919716],
      street: 'Steubenstraße',
      hnrs: ['8'],
      lat: 50.977496, lon: 11.326788,
      fallbackW: 30, fallbackD: 34, fallbackRot: -0.22,
      archetype: 'limonaBrickTower',
      wallColor: '#ad5836', trimColor: '#c88c5c', roofType: 'flat', roofColor: '#3d434a',
      floors: ['KG', 'EG', '1.OG', '2.OG', '3.OG', '4.OG', '5.OG', '6.OG'],
      aboveGroundLevels: 7, floorH: 3.3,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: true, restRoom: false, parking: 1, assemblyPoint: true }
    },

    // --- CLUSTER 3: BAUHAUSSTRASSE & BERKAER STRASSE SOUTH CAMPUS (8 entries) ---
    {
      id: 'bauhaus7b',
      name: 'Bauhausstraße 7b',
      shortName: 'Bauhausstr. 7b',
      address: 'Bauhausstraße 7b',
      cluster: 'south',
      pdfPages: [7],
      osmIds: [98414739],
      street: 'Bauhausstraße',
      hnrs: ['7b'],
      lat: 50.973387, lon: 11.330129,
      fallbackW: 26, fallbackD: 40, fallbackRot: -1.07,
      archetype: 'modernConcrete',
      wallColor: '#cfd2d4', trimColor: '#454c52', roofType: 'flat', roofColor: '#75797d',
      floors: ['EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.35,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'bauhaus9a',
      name: 'Bauhausstraße 9a (Digital Bauhaus Lab)',
      shortName: 'Bauhausstr. 9a · DBL',
      address: 'Bauhausstraße 9a',
      cluster: 'south',
      pdfPages: [8],
      osmIds: [185481382],
      street: 'Bauhausstraße',
      hnrs: ['9a'],
      lat: 50.973218, lon: 11.329779,
      fallbackW: 21, fallbackD: 19, fallbackRot: -1.07,
      archetype: 'modernGlassCube',
      wallColor: '#c9cfd4', trimColor: '#2c343d', roofType: 'flat', roofColor: '#656c73',
      floors: ['KG', 'EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.4,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'bauhaus9c',
      name: 'Bauhausstraße 9c (green:house / Holzbeton)',
      shortName: 'Bauhausstr. 9c',
      address: 'Bauhausstraße 9c',
      cluster: 'south',
      pdfPages: [9],
      osmIds: [149956904],
      street: 'Bauhausstraße',
      hnrs: ['9c'],
      lat: 50.973005, lon: 11.330023,
      fallbackW: 20, fallbackD: 18, fallbackRot: -1.07,
      archetype: 'modernAnthracite',
      wallColor: '#464b50', trimColor: '#25292d', roofType: 'flat', roofColor: '#50555a',
      floors: ['EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.3,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'bauhaus9d',
      name: 'Bauhausstraße 9d (Werkstatthalle)',
      shortName: 'Bauhausstr. 9d',
      address: 'Bauhausstraße 9d',
      cluster: 'south',
      pdfPages: [10],
      osmIds: [110297116],
      street: 'Bauhausstraße',
      hnrs: ['9d'],
      lat: 50.972647, lon: 11.329988,
      fallbackW: 32, fallbackD: 36, fallbackRot: -1.07,
      archetype: 'workshopMetal',
      wallColor: '#a6adb3', trimColor: '#485057', roofType: 'flat', roofColor: '#686e74',
      floors: ['EG'],
      aboveGroundLevels: 1, floorH: 5.4,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: false }
    },
    {
      id: 'bauhaus11',
      name: 'Bauhausstraße 11',
      shortName: 'Bauhausstr. 11',
      address: 'Bauhausstraße 11',
      cluster: 'south',
      pdfPages: [11, 12],
      osmIds: [149956899],
      street: 'Bauhausstraße',
      hnrs: ['11'],
      lat: 50.972827, lon: 11.329353,
      fallbackW: 26, fallbackD: 22, fallbackRot: -1.07,
      archetype: 'historicBlock',
      wallColor: '#e5dac2', trimColor: '#f5efe2', roofType: 'mansard', roofColor: '#5c534c',
      floors: ['EG', '1.OG', 'ZG', '2.OG', 'DG'],
      aboveGroundLevels: 4, floorH: 3.45,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: false, restRoom: true, parking: 1, assemblyPoint: true }
    },
    {
      id: 'bauhaus15',
      name: 'Bauhausstraße 15',
      shortName: 'Bauhausstr. 15',
      address: 'Bauhausstraße 15',
      cluster: 'south',
      pdfPages: [13],
      osmIds: [169343787],
      street: 'Bauhausstraße',
      hnrs: ['15'],
      lat: 50.972300, lon: 11.329582,
      fallbackW: 23, fallbackD: 21, fallbackRot: -1.07,
      archetype: 'historicVilla',
      wallColor: '#eee0a8', trimColor: '#f8f3de', roofType: 'hipped', roofColor: '#994b36',
      floors: ['KG', 'EG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.45,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'berkaer1',
      name: 'Berkaer Straße 1',
      shortName: 'Berkaer Str. 1',
      address: 'Berkaer Straße 1',
      cluster: 'south',
      pdfPages: [20],
      osmIds: [199808614],
      street: 'Berkaer Straße',
      hnrs: ['1'],
      lat: 50.972419, lon: 11.330860,
      fallbackW: 19, fallbackD: 19, fallbackRot: -0.95,
      archetype: 'historicVilla',
      wallColor: '#e7d088', trimColor: '#f6edd4', roofType: 'hipped', roofColor: '#914834',
      floors: ['EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 3.55,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'berkaer11',
      name: 'Berkaer Straße 11',
      shortName: 'Berkaer Str. 11',
      address: 'Berkaer Straße 11',
      cluster: 'south',
      pdfPages: [21],
      osmIds: [202111891],
      street: 'Berkaer Straße',
      hnrs: ['11'],
      lat: 50.971910, lon: 11.329710,
      fallbackW: 20, fallbackD: 20, fallbackRot: -0.95,
      archetype: 'villaRoofStudio',
      wallColor: '#d79e8d', trimColor: '#f4e6de', roofType: 'hipped', roofColor: '#8d4938',
      floors: ['EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 3.6,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },

    // --- CLUSTER 4: COUDRAYSTRASSE ENGINEERING CAMPUS (5 entries) ---
    {
      id: 'coudray4',
      name: 'Coudraystraße 4 (CIB · Centrum Intelligentes Bauen)',
      shortName: 'C4 · CIB',
      address: 'Coudraystraße 4',
      cluster: 'coudray',
      pdfPages: [22, 23],
      osmIds: [55995387],
      street: 'Coudraystraße',
      hnrs: ['4'],
      lat: 50.980731, lon: 11.323340,
      fallbackW: 32, fallbackD: 22, fallbackRot: -0.18,
      archetype: 'modernAnthraciteRed',
      wallColor: '#3f454c', trimColor: '#cf2d27', roofType: 'flat', roofColor: '#595f66',
      floors: ['UG', 'EG', '1.OG', '2.OG'], // PDF table mentions OG3 WC; full 4-story exterior built from OSM
      partialPdfFloors: true,
      aboveGroundLevels: 4, floorH: 3.4,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG', '2.OG'], aed: true, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'coudray7_9',
      name: 'Coudraystraße 7 + 9 A, B (b.is / MFPA)',
      shortName: 'C7 / C9 A, B',
      address: 'Coudraystraße 7 / 9 A, B',
      cluster: 'coudray',
      pdfPages: [24, 25, 26],
      osmIds: [98414740, 183865488, 754217451],
      street: 'Coudraystraße',
      hnrs: ['7', '9', '9a', '9b'],
      lat: 50.980780, lon: 11.322450,
      fallbackW: 46, fallbackD: 28, fallbackRot: -0.18,
      archetype: 'modernConcrete',
      wallColor: '#c9cdd0', trimColor: '#3b4a59', roofType: 'flat', roofColor: '#6e7378',
      floors: ['UG', 'EG', '1.OG', '2.OG', '3.OG', '4.OG', 'DG'],
      aboveGroundLevels: 5, floorH: 3.35,
      accessibility: { ramp: true, elevators: 2, accessibleWC: ['EG', '1.OG', '2.OG'], aed: true, restRoom: false, parking: 2, assemblyPoint: true }
    },
    {
      id: 'coudray10',
      name: 'Coudraystraße 10 (Technikum)',
      shortName: 'C10 · Technikum',
      address: 'Coudraystraße 10',
      cluster: 'coudray',
      pdfPages: [27],
      osmIds: [89166138],
      street: 'Coudraystraße',
      hnrs: ['10'],
      lat: 50.982157, lon: 11.322923,
      fallbackW: 26, fallbackD: 22, fallbackRot: -0.18,
      archetype: 'industrialHipped',
      wallColor: '#b7bcc0', trimColor: '#4a5056', roofType: 'hipped', roofColor: '#9e4733',
      floors: ['EG', 'ZG', '1.OG', '2.OG'],
      aboveGroundLevels: 3, floorH: 3.6,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: true }
    },
    {
      id: 'coudray11',
      name: 'Coudraystraße 11 A–C (F.A.-Finger-Institut)',
      shortName: 'C11 A–C',
      address: 'Coudraystraße 11 A–C',
      cluster: 'coudray',
      pdfPages: [28, 29, 30],
      osmIds: [89166164, 89166150, 98414780, 98414766],
      street: 'Coudraystraße',
      hnrs: ['11', '11a', '11b', '11c'],
      lat: 50.981577, lon: 11.322375,
      fallbackW: 48, fallbackD: 18, fallbackRot: -0.18,
      archetype: 'limestoneMint',
      wallColor: '#ded7c5', trimColor: '#7eb59d', roofType: 'flat', roofColor: '#6e7275',
      floors: ['KG', 'EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.45,
      accessibility: { ramp: true, elevators: 1, accessibleWC: ['EG', '1.OG'], aed: true, restRoom: false, parking: 2, assemblyPoint: true }
    },
    {
      id: 'coudray13',
      name: 'Coudraystraße 13 A–D (Hörsäle 2 & 3)',
      shortName: 'C13 A–D',
      address: 'Coudraystraße 13 A–D',
      cluster: 'coudray',
      pdfPages: [31, 32],
      osmIds: [89166172, 89166152, 98414728, 1409573191],
      street: 'Coudraystraße',
      hnrs: ['13', '13a', '13b', '13c', '13d'],
      lat: 50.982287, lon: 11.321964,
      fallbackW: 52, fallbackD: 22, fallbackRot: -0.18,
      archetype: 'limestoneModern',
      wallColor: '#ded9cc', trimColor: '#484f56', roofType: 'flat', roofColor: '#6d7277',
      floors: ['KG', 'EG', '1.OG', '2.OG', '3.OG'],
      aboveGroundLevels: 4, floorH: 3.5,
      accessibility: { ramp: true, elevators: 3, accessibleWC: ['EG', '1.OG', '2.OG'], aed: true, restRoom: true, parking: 2, assemblyPoint: true }
    },

    // --- CLUSTER 5: OUTLYING WEIMAR SITES (5 entries) ---
    {
      id: 'duerer2',
      name: 'Albrecht-Dürer-Straße 2',
      shortName: 'Albrecht-Dürer-Str. 2',
      address: 'Albrecht-Dürer-Straße 2',
      cluster: 'outlying',
      pdfPages: [5],
      osmIds: [110297121],
      street: 'Albrecht-Dürer-Straße',
      hnrs: ['2'],
      lat: 50.978602, lon: 11.341581,
      fallbackW: 20, fallbackD: 16, fallbackRot: 0.15,
      archetype: 'historicVilla',
      wallColor: '#c96d59', trimColor: '#f0dfd2', roofType: 'hipped', roofColor: '#7d4133',
      floors: ['KG', 'EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 3.5,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'belv25a',
      name: 'Universitätssporthalle (Belvederer Allee 25a)',
      shortName: 'Uni-Sporthalle',
      address: 'Belvederer Allee 25a',
      cluster: 'outlying',
      pdfPages: [19],
      osmIds: [233365293],
      street: 'Belvederer Allee',
      hnrs: ['25a'],
      lat: 50.966831, lon: 11.338217,
      fallbackW: 44, fallbackD: 26, fallbackRot: -0.82,
      archetype: 'sportsHall',
      wallColor: '#d7dad8', trimColor: '#3b4a56', roofType: 'flat', roofColor: '#697077',
      floors: ['EG', '1.OG'],
      aboveGroundLevels: 2, floorH: 4.5,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: true, restRoom: false, parking: 2, assemblyPoint: true }
    },
    {
      id: 'cranach47',
      name: 'Cranachstraße 47 (Villa Dürckheim)',
      shortName: 'Cranachstr. 47',
      address: 'Cranachstraße 47',
      cluster: 'outlying',
      pdfPages: [33],
      osmIds: [202371846],
      street: 'Cranachstraße',
      hnrs: ['47'],
      lat: 50.974950, lon: 11.316650,
      fallbackW: 20, fallbackD: 18, fallbackRot: 0.25,
      archetype: 'historicVilla',
      wallColor: '#e7d48e', trimColor: '#f6efe0', roofType: 'mansard', roofColor: '#5c524a',
      floors: ['EG', '1.OG'],
      aboveGroundLevels: 2.5, floorH: 3.6,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'haussknecht7',
      name: 'Karl-Haußknecht-Straße 7',
      shortName: 'Karl-Haußknecht-Str. 7',
      address: 'Karl-Haußknecht-Straße 7',
      cluster: 'outlying',
      pdfPages: [42],
      osmIds: [148460121],
      street: 'Karl-Haußknecht-Straße',
      hnrs: ['7'],
      lat: 50.973216, lon: 11.326973,
      fallbackW: 16, fallbackD: 23, fallbackRot: -0.35,
      archetype: 'gruenderzeitBrick',
      wallColor: '#a6513e', trimColor: '#d9ccb2', roofType: 'mansard', roofColor: '#484d54',
      floors: ['EG', 'ZG', '1.OG'],
      aboveGroundLevels: 2.5, floorH: 3.6,
      accessibility: { ramp: false, elevators: 0, accessibleWC: [], aed: false, restRoom: false, parking: 0, assemblyPoint: false }
    },
    {
      id: 'trierer12',
      name: 'Trierer Straße 12',
      shortName: 'Trierer Str. 12',
      address: 'Trierer Straße 12',
      cluster: 'outlying',
      pdfPages: [60],
      osmIds: [198136764],
      street: 'Trierer Straße',
      hnrs: ['12'],
      lat: 50.976024, lon: 11.321928,
      fallbackW: 22, fallbackD: 18, fallbackRot: 0.22,
      archetype: 'historicVilla',
      wallColor: '#e0c6a6', trimColor: '#f5ece0', roofType: 'hipped', roofColor: '#984a35',
      floors: ['EG'], // PDF only maps EG; full 3-story exterior estimated from photo & OSM
      partialPdfFloors: true,
      aboveGroundLevels: 3, floorH: 3.45,
      accessibility: { ramp: true, elevators: 0, accessibleWC: ['EG'], aed: false, restRoom: false, parking: 1, assemblyPoint: false }
    }
  ];

  // Fast O(1) OSM ID -> Building spec index
  const OSM_ID_MAP = new Map();
  for (const b of BAUHAUS_BUILDINGS) {
    for (const oid of b.osmIds) OSM_ID_MAP.set(oid, b);
  }

  function normStr(s) {
    return String(s || '').trim().toLowerCase().replace(/\s+/g, '');
  }

  function matchOsmBuilding(id, tags, outer, helpers) {
    if (OSM_ID_MAP.has(id)) return OSM_ID_MAP.get(id);
    const t = tags || {};
    const st = String(t['addr:street'] || '').trim();
    const hn = normStr(t['addr:housenumber']);
    if (st && hn) {
      const tokens = hn.split(/[;,/-]/).filter(Boolean);
      for (const b of BAUHAUS_BUILDINGS) {
        if (b.street === st && b.hnrs.some(h => hn === h || tokens.includes(h))) return b;
        if (b.altStreet && b.altStreet === st && b.altHnrs && b.altHnrs.some(h => hn === h || tokens.includes(h))) return b;
      }
    }
    // Name match for unmistakable university landmarks
    const nm = String(t.name || '');
    if (nm) {
      if (/van-de-velde/i.test(nm)) return BAUHAUS_BUILDINGS.find(b => b.id === 'gs7');
      if (/mensa am park|mensa bauhaus/i.test(nm)) return BAUHAUS_BUILDINGS.find(b => b.id === 'marien15b');
      if (/limona/i.test(nm)) return BAUHAUS_BUILDINGS.find(b => b.id === 'steuben8');
      if (/digital bauhaus lab/i.test(nm)) return BAUHAUS_BUILDINGS.find(b => b.id === 'bauhaus9a');
      if (/bauhaus\.atelier/i.test(nm)) return BAUHAUS_BUILDINGS.find(b => b.id === 'gs6a');
      if (/prellerhaus/i.test(nm)) return BAUHAUS_BUILDINGS.find(b => b.id === 'gs6');
    }
    return null;
  }

  // =========================================================================
  // 2. PROCEDURAL PBR TEXTURE & MATERIAL POOL
  // =========================================================================
  function createCampusMaterials(maxAniso) {
    const cache = new Map();
    const textures = [];
    const materials = [];
    const aniso = Math.min(8, maxAniso || 4);

    function makeTex(w, h, draw, repX, repY) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      draw(ctx, w, h);
      const tex = (global.WeimarDenkmalTextures?.pixelTexture?.(THREE,c,128) || new THREE.CanvasTexture(c));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX || 1, repY || 1);
      tex.anisotropy = aniso;
      textures.push(tex);
      return tex;
    }

    function regMat(m) { materials.push(m); return m; }

    function getFacadeMaterial(spec, floorsCount, osmId, surface) {
      const denkmalApi = global.WeimarDenkmalTextures;
      const denkmalSpec = spec.osmIds.includes(osmId) ? denkmalApi?.matchBuilding(osmId) : null;
      if (denkmalSpec) {
        const dKey = `denkmal_${denkmalSpec.id}_${surface?.side ? "side" : "front"}_${surface?.aspect?.toFixed(2) || "default"}`;
        if (cache.has(dKey)) return cache.get(dKey);
        const dTex = denkmalApi.createDenkmalFacadeTexture(THREE, denkmalSpec, aniso, surface);
        textures.push(dTex);
        const dMat = regMat(new THREE.MeshStandardMaterial({ map: dTex, roughness: 0.84, metalness: 0.04 }));
        dMat.userData.isDenkmalFullHeight = true;
        cache.set(dKey, dMat);
        return dMat;
      }
      const key = `${spec.archetype}_${spec.wallColor}_${spec.trimColor}_${floorsCount}`;
      if (cache.has(key)) return cache.get(key);

      const isBrick = spec.archetype === 'limonaBrickTower' || spec.archetype === 'gruenderzeitBrick';
      const isGlass = spec.archetype === 'modernGlassCube' || spec.archetype === 'modernGlassConcrete' || spec.archetype === 'modernGlassBrick' || spec.archetype === 'glassPavilion';
      const isDark = spec.archetype === 'modernAnthracite' || spec.archetype === 'modernAnthraciteRed';
      const isUnesco = spec.archetype === 'unescoVelde' || spec.archetype === 'unescoHaupt';
      const isLimestone = spec.archetype === 'limestoneModern' || spec.archetype === 'limestoneMint' || spec.archetype === 'libraryConcrete';
      const isMetal = spec.archetype === 'workshopMetal' || spec.archetype === 'sportsHall';

      const tex = makeTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = spec.wallColor;
        ctx.fillRect(0, 0, w, h);

        // Subtle surface grain / masonry
        if (isBrick) {
          const rows = 32, cols = 16;
          const rh = h / rows, cw = w / cols;
          for (let r = 0; r < rows; r++) {
            const off = (r % 2) * (cw * 0.5);
            for (let c = -1; c <= cols; c++) {
              const shade = ((r * 13 + c * 7) % 5) * 7 - 14;
              ctx.fillStyle = `rgba(${145 + shade}, ${68 + shade * 0.5}, ${52 + shade * 0.4}, 0.85)`;
              ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
            }
          }
          ctx.strokeStyle = 'rgba(215,205,190,0.35)';
          ctx.lineWidth = 1;
          for (let r = 0; r <= rows; r++) {
            ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke();
          }
        } else if (isMetal) {
          for (let x = 0; x < w; x += 12) {
            ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)';
            ctx.fillRect(x, 0, 6, h);
          }
        } else {
          for (let i = 0; i < 4200; i++) {
            const v = (i * 41) % 30 - 15;
            ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.008})` : `rgba(0,0,0,${-v * 0.008})`;
            ctx.fillRect((i * 89) % w, (i * 157) % h, 2, 2);
          }
        }

        // Architectural horizontal floor bands & windows (tileable: 4 bays wide x 2 stories high)
        const bays = isUnesco ? 3 : isGlass ? 4 : 4;
        const rows = 2;
        const bw = w / bays;
        const rh = h / rows;

        for (let r = 0; r < rows; r++) {
          const y0 = r * rh;
          // Cornice / floor slab band
          ctx.fillStyle = isDark ? 'rgba(28,32,36,0.9)' : spec.trimColor;
          ctx.fillRect(0, y0, w, isLimestone ? 14 : 9);
          ctx.fillStyle = 'rgba(0,0,0,0.16)';
          ctx.fillRect(0, y0 + (isLimestone ? 14 : 9), w, 3);

          for (let c = 0; c < bays; c++) {
            const x0 = c * bw;
            if (isGlass) {
              // Curtain-wall floor-to-ceiling glazing
              const padX = 7, padY = 18;
              ctx.fillStyle = '#253544';
              ctx.fillRect(x0 + padX, y0 + padY, bw - padX * 2, rh - padY - 10);
              const grad = ctx.createLinearGradient(x0, y0 + padY, x0, y0 + rh);
              grad.addColorStop(0, '#729bb5');
              grad.addColorStop(0.5, '#3b576d');
              grad.addColorStop(1, '#263847');
              ctx.fillStyle = grad;
              ctx.fillRect(x0 + padX + 4, y0 + padY + 4, bw - padX * 2 - 8, rh - padY - 18);
              // Mullions
              ctx.fillStyle = spec.trimColor;
              ctx.fillRect(x0 + bw * 0.5 - 2, y0 + padY, 4, rh - padY - 10);
              ctx.fillRect(x0 + padX, y0 + padY + (rh - padY - 10) * 0.65, bw - padX * 2, 3);
            } else if (isUnesco) {
              // Tall Van-de-Velde studio windows with multi-pane grid
              const padX = 16, padY = 22;
              const ww = bw - padX * 2, wh = rh - padY - 16;
              ctx.fillStyle = spec.trimColor;
              ctx.fillRect(x0 + padX - 4, y0 + padY - 4, ww + 8, wh + 8);
              const grad = ctx.createLinearGradient(x0, y0 + padY, x0, y0 + padY + wh);
              grad.addColorStop(0, '#5a7487');
              grad.addColorStop(1, '#2d3d4a');
              ctx.fillStyle = grad;
              ctx.fillRect(x0 + padX, y0 + padY, ww, wh);
              ctx.strokeStyle = '#efe6d0';
              ctx.lineWidth = 3;
              ctx.strokeRect(x0 + padX + 1.5, y0 + padY + 1.5, ww - 3, wh - 3);
              ctx.lineWidth = 2;
              for (let m = 1; m <= 2; m++) {
                ctx.beginPath(); ctx.moveTo(x0 + padX + (ww * m) / 3, y0 + padY); ctx.lineTo(x0 + padX + (ww * m) / 3, y0 + padY + wh); ctx.stroke();
              }
              for (let m = 1; m <= 2; m++) {
                ctx.beginPath(); ctx.moveTo(x0 + padX, y0 + padY + (wh * m) / 3); ctx.lineTo(x0 + padX + ww, y0 + padY + (wh * m) / 3); ctx.stroke();
              }
            } else if (isLimestone) {
              // Ribbon horizontal modernist windows
              const padX = 4, padY = 38, wh = rh * 0.48;
              ctx.fillStyle = '#2d3b46';
              ctx.fillRect(x0 + padX, y0 + padY, bw - padX * 2, wh);
              ctx.fillStyle = '#536f82';
              ctx.fillRect(x0 + padX + 3, y0 + padY + 3, bw - padX * 2 - 6, wh - 6);
              ctx.fillStyle = '#d4d0c5';
              ctx.fillRect(x0 + bw * 0.5 - 2, y0 + padY, 4, wh);
            } else {
              // Historic Weimar / Gründerzeit punched windows with sill & architrave
              const padX = 24, padY = 34;
              const ww = bw - padX * 2, wh = rh * 0.58;
              ctx.fillStyle = spec.trimColor;
              ctx.fillRect(x0 + padX - 5, y0 + padY - 6, ww + 10, wh + 12);
              ctx.fillStyle = '#334656';
              ctx.fillRect(x0 + padX, y0 + padY, ww, wh);
              ctx.fillStyle = '#5b768c';
              ctx.fillRect(x0 + padX + 3, y0 + padY + 3, ww - 6, wh * 0.45);
              ctx.strokeStyle = '#f2ede0';
              ctx.lineWidth = 3;
              ctx.strokeRect(x0 + padX + 1.5, y0 + padY + 1.5, ww - 3, wh - 3);
              ctx.beginPath();
              ctx.moveTo(x0 + padX + ww * 0.5, y0 + padY); ctx.lineTo(x0 + padX + ww * 0.5, y0 + padY + wh);
              ctx.moveTo(x0 + padX, y0 + padY + wh * 0.36); ctx.lineTo(x0 + padX + ww, y0 + padY + wh * 0.36);
              ctx.stroke();
              // Sill shadow
              ctx.fillStyle = 'rgba(0,0,0,0.22)';
              ctx.fillRect(x0 + padX - 6, y0 + padY + wh + 6, ww + 12, 5);
            }
          }
        }
      }, 1, 1);

      const mat = regMat(new THREE.MeshStandardMaterial({
        map: tex,
        roughness: isGlass ? 0.32 : isMetal ? 0.48 : 0.84,
        metalness: isGlass ? 0.18 : isMetal ? 0.42 : 0.04
      }));
      cache.set(key, mat);
      return mat;
    }

    function getRoofMaterial(roofColor, roofType) {
      const key = `roof_${roofColor}_${roofType}`;
      if (cache.has(key)) return cache.get(key);
      if (roofType === 'greenhouse') {
        const m = regMat(new THREE.MeshPhysicalMaterial({
          color: 0xaad0e6, roughness: 0.12, metalness: 0.1,
          transparent: true, opacity: 0.46, depthWrite: false, side: THREE.DoubleSide
        }));
        cache.set(key, m);
        return m;
      }
      const tex = makeTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = roofColor;
        ctx.fillRect(0, 0, w, h);
        if (roofType === 'flat') {
          for (let i = 0; i < 3800; i++) {
            const g = (i * 53) % 36 - 18;
            ctx.fillStyle = g > 0 ? `rgba(255,255,255,${g * 0.009})` : `rgba(0,0,0,${-g * 0.009})`;
            ctx.fillRect((i * 73) % w, (i * 131) % h, 2, 2);
          }
        } else {
          // Tile / slate courses
          for (let y = 0; y < h; y += 16) {
            ctx.fillStyle = (y / 16) % 2 === 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.06)';
            ctx.fillRect(0, y, w, 3);
            for (let x = 0; x < w; x += 24) {
              ctx.fillStyle = 'rgba(0,0,0,0.10)';
              ctx.fillRect(x + ((y / 16) % 2) * 12, y, 2, 16);
            }
          }
        }
      }, 2, 2);
      tex.name='dach';
      const m = regMat(new THREE.MeshStandardMaterial({
        map: tex,
        roughness: roofType === 'flat' ? 0.92 : 0.72,
        metalness: 0.05
      }));
      cache.set(key, m);
      return m;
    }

    const shared = {
      plinth: regMat(new THREE.MeshStandardMaterial({ color: 0x8e8980, roughness: 0.88, metalness: 0.04 })),
      trimLight: regMat(new THREE.MeshStandardMaterial({ color: 0xf1eadc, roughness: 0.72, metalness: 0.04 })),
      darkSteel: regMat(new THREE.MeshStandardMaterial({ color: 0x2f353c, roughness: 0.36, metalness: 0.68 })),
      steel: regMat(new THREE.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.28, metalness: 0.78 })),
      bauhausRed: regMat(new THREE.MeshStandardMaterial({ color: 0xc92c25, roughness: 0.48, metalness: 0.08 })),
      mintGreen: regMat(new THREE.MeshStandardMaterial({ color: 0x7db79e, roughness: 0.56, metalness: 0.08 })),
      rampConcrete: regMat(new THREE.MeshStandardMaterial({ color: 0xbcbab4, roughness: 0.86, metalness: 0.03 })),
      glass: regMat(new THREE.MeshPhysicalMaterial({
        color: 0x99bfd6, roughness: 0.10, metalness: 0.12,
        transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide
      })),
      parkingBlue: regMat(new THREE.MeshStandardMaterial({
        color: 0x1e60ad, roughness: 0.65, metalness: 0.04,
        polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
      })),
      assemblyGreen: regMat(new THREE.MeshStandardMaterial({ color: 0x1f8a4c, roughness: 0.45, metalness: 0.06 })),
      chairYellow: regMat(new THREE.MeshStandardMaterial({ color: 0xd9a226, roughness: 0.42, metalness: 0.14 }))
    };

    function makeSignTexture(bg, fg, line1, line2) {
      return makeTex(256, 128, (ctx, w, h) => {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = fg;
        ctx.lineWidth = 5;
        ctx.strokeRect(5, 5, w - 10, h - 10);
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(line1.slice(0, 22), w / 2, line2 ? 52 : 72);
        if (line2) {
          ctx.font = '18px sans-serif';
          ctx.fillText(line2.slice(0, 28), w / 2, 92);
        }
      }, 1, 1);
    }

    function makeAccessibilityBadgeTexture(spec) {
      const a = spec.accessibility || {};
      const tags = [];
      if (a.elevators > 0) tags.push('AUFZUG');
      if (a.accessibleWC && a.accessibleWC.length) tags.push('WC');
      if (a.ramp) tags.push('RAMPE');
      if (a.aed) tags.push('AED');
      if (a.restRoom) tags.push('RUHE');
      if (spec.hasWalkableInterior) tags.push('BEGEHBAR');
      const subtitle = tags.length ? tags.join(' · ') : 'Bauhaus-Universität';

      return makeTex(512, 144, (ctx, w, h) => {
        ctx.fillStyle = 'rgba(20, 26, 34, 0.92)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = spec.hasWalkableInterior ? '#2fb66a' : '#f0c419';
        ctx.fillRect(0, 0, 14, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 3;
        ctx.strokeRect(2, 2, w - 4, h - 4);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.font = 'bold 30px sans-serif';
        ctx.fillText(spec.shortName.slice(0, 26), 28, 56);
        ctx.fillStyle = spec.hasWalkableInterior ? '#7ef0ae' : '#ffe27a';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(subtitle.slice(0, 38), 28, 106);
      }, 1, 1);
    }

    function dispose() {
      textures.forEach(t => t.dispose());
      materials.forEach(m => m.dispose());
      cache.clear();
    }

    return { getFacadeMaterial, getRoofMaterial, shared, makeSignTexture, makeAccessibilityBadgeTexture, regMat, dispose };
  }

  // =========================================================================
  // 3. POLYGON-DRIVEN EXTERIOR & ROOF GEOMETRY BUILDER
  // =========================================================================
  function computeBuildingHeight(spec, osmTags) {
    const t = osmTags || {};
    if (t.height) {
      const h = parseFloat(String(t.height).replace(',', '.'));
      if (Number.isFinite(h) && h > 3.2 && h < 55) return h;
    }
    let levels = spec.aboveGroundLevels;
    if (t['building:levels']) {
      const lv = parseFloat(String(t['building:levels']).replace(',', '.'));
      if (Number.isFinite(lv) && lv >= 1 && lv <= 10) {
        levels = Math.max(levels, lv);
      }
    }
    return Math.max(4.0, levels * spec.floorH + 0.65);
  }

  function buildPolygonWallsGeo(outer, holes, yBottom, yTop, tileW, tileH) {
    // Build extruded side walls with world-scale UVs so windows never stretch
    const rings = [outer].concat(holes || []);
    const pos = [], norm = [], uv = [];

    function pushQuad(ax, az, bx, bz, y0, y1, u0, u1, v0, v1) {
      const dx = bx - ax, dz = bz - az;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      // Two triangles
      pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz);
      pos.push(ax, y0, az, bx, y1, bz, ax, y1, az);
      for (let i = 0; i < 6; i++) norm.push(nx, 0, nz);
      uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    }

    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const ring = rings[rIdx];
      if (!ring || ring.length < 3) continue;
      // Ensure outer ring is CCW in (x, y) -> consistent outward normal in (x, -y)
      let area = 0;
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        area += a.x * b.y - b.x * a.y;
      }
      const pts = ((rIdx === 0 && area < 0) || (rIdx > 0 && area > 0)) ? ring.slice().reverse() : ring;
      let uAcc = 0;
      const vSpan = (yTop - yBottom) / tileH;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const ax = a.x, az = -a.y, bx = b.x, bz = -b.y;
        const segLen = Math.hypot(bx - ax, bz - az);
        if (segLen < 0.05) continue;
        const uNext = uAcc + segLen / tileW;
        pushQuad(ax, az, bx, bz, yBottom, yTop, uAcc, uNext, 0, vSpan);
        uAcc = uNext;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    return geo;
  }

  function makeFlatPolygonCap(outer, holes, yLevel, thickness) {
    const shape = new THREE.Shape();
    outer.forEach((p, i) => (i === 0 ? shape.moveTo(p.x, p.y) : shape.lineTo(p.x, p.y)));
    shape.closePath();
    if (holes && holes.length) {
      for (const h of holes) {
        if (h.length < 3) continue;
        const path = new THREE.Path();
        h.forEach((p, i) => (i === 0 ? path.moveTo(p.x, p.y) : path.lineTo(p.x, p.y)));
        path.closePath();
        shape.holes.push(path);
      }
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, yLevel, 0);
    return geo;
  }

  function makeFallbackRing(cx, cz, w, d, rotY) {
    const hw = w * 0.5, hd = d * 0.5;
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const local = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
    return local.map(([lx, lz]) => {
      const wx = cx + lx * c + lz * s;
      const wz = cz - lx * s + lz * c;
      return new THREE.Vector2(wx, -wz);
    });
  }

  function computeOrient(outer) {
    let bestLen = 0, angle = 0;
    for (let i = 0; i < outer.length; i++) {
      const a = outer[i], b = outer[(i + 1) % outer.length];
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
      if (L > bestLen) { bestLen = L; angle = Math.atan2(dy, dx); }
    }
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (const p of outer) {
      const u = p.x * ca - p.y * sa;
      const v = p.x * sa + p.y * ca;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const cu = (minU + maxU) * 0.5, cv = (minV + maxV) * 0.5;
    const cx = cu * Math.cos(angle) - cv * Math.sin(angle);
    const cy = cu * Math.sin(angle) + cv * Math.cos(angle);
    return { cx, cz: -cy, angle, spanU: maxU - minU, spanV: maxV - minV };
  }

  // GS7 has two perpendicular wings. Fit the street wing on its own
  // cross-section, then pick the transverse gable at the far end of the return.
  function workshopOrientation(outer) {
    if (outer.length<8) return computeOrient(outer);
    const edges=outer.map((a,i)=>{
      const b=outer[(i+1)%outer.length],dx=b.x-a.x,dy=b.y-a.y;
      return {dx,dy,length:Math.hypot(dx,dy)};
    }).filter(e=>Math.abs(e.dx)>Math.abs(e.dy)*1.3).sort((a,b)=>b.length-a.length);
    if (!edges.length) return computeOrient(outer);
    const e=edges[0], sign=e.dx>0 ? -1 : 1;
    const angle=Math.atan2(e.dy*sign,e.dx*sign), c=Math.cos(angle), s=Math.sin(angle);
    const ring=outer.map(p=>({x:p.x*c+p.y*s,z:p.x*s-p.y*c}));
    const maxZ=Math.max(...ring.map(p=>p.z)),minZ=Math.min(...ring.map(p=>p.z));
    const elevationEdges=ring.map((a,i)=>({a,b:ring[(i+1)%ring.length]}))
      .filter(({a,b})=>Math.abs(b.z-a.z)<0.6 && Math.abs(b.x-a.x)>3);
    const faces=elevationEdges.map(({a,b})=>({z:(a.z+b.z)/2,length:Math.abs(b.x-a.x)}));
    const coverage=z=>faces.reduce((sum,f)=>sum+(Math.abs(f.z-z)<.7 ? f.length : 0),0);
    function primary(list) {return list.sort((a,b)=>coverage(b.z)-coverage(a.z))[0];}
    const front=primary(faces.filter(f=>f.z>maxZ-5));
    const rear=primary(faces.filter(f=>f.z<maxZ-8 && f.z>minZ+8));
    const end=elevationEdges.find(({a,b})=>Math.abs((a.z+b.z)/2-minZ)<1);
    if (!front || !rear || !end) return computeOrient(outer);
    const cz=(front.z+rear.z)/2;
    const crossings=[];
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length];
      if ((a.z>cz)!==(b.z>cz)) crossings.push(a.x+(b.x-a.x)*(cz-a.z)/(b.z-a.z));
    });
    if(crossings.length<2)return computeOrient(outer);
    const left=Math.min(...crossings),right=Math.max(...crossings),cx=(left+right)/2;
    return {cx:cx*c+cz*s,cz:-cx*s+cz*c,angle,spanU:right-left,spanV:front.z-rear.z,
      workshopReturn:{left:Math.min(end.a.x,end.b.x)-cx,right:Math.max(end.a.x,end.b.x)-cx,
        back:(end.a.z+end.b.z)/2-cz}};
  }

  function buildRoofForFootprint(group, spec, outer, holes, orient, eaveY, matPool) {
    const roofMat = matPool.getRoofMaterial(spec.roofColor, spec.roofType);
    const roofGroup = new THREE.Group();
    const spanU = orient.spanU, spanV = orient.spanV;

    // Always place an exact-footprint cornice & flat cap so irregular polygons never show gaps
    const corniceMesh = new THREE.Mesh(makeFlatPolygonCap(outer, holes, eaveY - 0.14, 0.24), matPool.shared.trimLight);
    corniceMesh.castShadow = true; corniceMesh.receiveShadow = true;
    roofGroup.add(corniceMesh);

    if (spec.roofType === 'flat') {
      const deckMesh = new THREE.Mesh(makeFlatPolygonCap(outer, holes, eaveY + 0.08, 0.34), roofMat);
      deckMesh.receiveShadow = true;
      roofGroup.add(deckMesh);
      // Rooftop mechanical / skylight box for realistic modern silhouette
      const skyW = Math.min(spanU * 0.42, 12), skyD = Math.min(spanV * 0.36, 7);
      const sky = new THREE.Mesh(new THREE.BoxGeometry(skyW, 0.95, skyD), matPool.shared.darkSteel);
      sky.position.set(orient.cx, eaveY + 0.85, orient.cz);
      sky.rotation.y = orient.angle;
      sky.castShadow = true;
      roofGroup.add(sky);
    } else if (spec.roofType === 'barrelVault') {
      // UNESCO Van-de-Velde / Hauptgebäude curved atelier roof + north-light skylights
      const cap = new THREE.Mesh(makeFlatPolygonCap(outer, holes, eaveY + 0.06, 0.28), roofMat);
      roofGroup.add(cap);
      const ridgeH = Math.min(4.2, Math.max(2.4, Math.min(spanU, spanV) * 0.18));
      const vaultLen = Math.max(6, spanU * 0.86);
      const vaultRad = Math.min(spanV * 0.42, 8.5);
      const cyl = new THREE.CylinderGeometry(vaultRad, vaultRad, vaultLen, 16, 1, false, 0, Math.PI);
      cyl.rotateZ(Math.PI / 2);
      cyl.scale(1, ridgeH / Math.max(0.5, vaultRad), 1);
      const vault = new THREE.Mesh(cyl, roofMat);
      vault.position.set(orient.cx, eaveY + 0.25, orient.cz);
      vault.rotation.y = orient.angle;
      vault.castShadow = true; vault.receiveShadow = true;
      roofGroup.add(vault);
      // Curved glazed atelier skylight strip
      const glassStrip = new THREE.Mesh(
        new THREE.BoxGeometry(vaultLen * 0.72, 1.35, Math.min(3.6, spanV * 0.24)),
        matPool.shared.glass
      );
      glassStrip.position.set(orient.cx, eaveY + ridgeH * 0.68, orient.cz);
      glassStrip.rotation.y = orient.angle;
      roofGroup.add(glassStrip);
    } else if (spec.roofType === 'greenhouse') {
      // Geschwister-Scholl-Str. 6a Café Pavilion glazed pyramid roof + steel ribs
      const rH = 2.6;
      const pyr = new THREE.ConeGeometry(Math.max(spanU, spanV) * 0.62, rH, 4);
      pyr.rotateY(Math.PI / 4);
      const glassRoof = new THREE.Mesh(pyr, roofMat);
      glassRoof.position.set(orient.cx, eaveY + rH * 0.5 + 0.08, orient.cz);
      glassRoof.rotation.y = orient.angle;
      glassRoof.scale.set(spanU / Math.max(spanU, spanV), 1, spanV / Math.max(spanU, spanV));
      roofGroup.add(glassRoof);
    } else if (spec.roofType === 'mansard') {
      // Two-tier mansard roof (lower steep skirt + upper cap)
      const cap = new THREE.Mesh(makeFlatPolygonCap(outer, holes, eaveY + 0.08, 0.2), roofMat);
      roofGroup.add(cap);
      const mH = Math.min(3.4, Math.max(2.1, Math.min(spanU, spanV) * 0.16));
      const cone = new THREE.CylinderGeometry(0.68, 1.0, mH, 4);
      cone.rotateY(Math.PI / 4);
      const mansard = new THREE.Mesh(cone, roofMat);
      mansard.position.set(orient.cx, eaveY + mH * 0.5 + 0.1, orient.cz);
      mansard.rotation.y = orient.angle;
      mansard.scale.set(spanU * 0.69, 1, spanV * 0.69);
      mansard.castShadow = true; mansard.receiveShadow = true;
      roofGroup.add(mansard);
    } else {
      // Hipped or Gable pitched roof scaled to footprint
      const cap = new THREE.Mesh(makeFlatPolygonCap(outer, holes, eaveY + 0.06, 0.2), roofMat);
      roofGroup.add(cap);
      const rH = Math.min(4.6, Math.max(2.0, Math.min(spanU, spanV) * 0.24));
      if (spec.roofType === 'gable') {
        const sh = new THREE.Shape();
        const hw = spanV * 0.5, hl = spanU * 0.96;
        sh.moveTo(-hw, 0); sh.lineTo(hw, 0); sh.lineTo(0, rH); sh.closePath();
        const gGeo = new THREE.ExtrudeGeometry(sh, { depth: hl, bevelEnabled: false });
        gGeo.translate(0, 0, -hl * 0.5);
        gGeo.rotateY(Math.PI / 2);
        const gable = new THREE.Mesh(gGeo, roofMat);
        gable.position.set(orient.cx, eaveY + 0.12, orient.cz);
        gable.rotation.y = orient.angle;
        gable.castShadow = true; gable.receiveShadow = true;
        roofGroup.add(gable);
      } else {
        const cone = new THREE.CylinderGeometry(0.08, 1.0, rH, 4);
        cone.rotateY(Math.PI / 4);
        const hip = new THREE.Mesh(cone, roofMat);
        hip.position.set(orient.cx, eaveY + rH * 0.5 + 0.1, orient.cz);
        hip.rotation.y = orient.angle;
        hip.scale.set(spanU * 0.70, 1, spanV * 0.70);
        hip.castShadow = true; hip.receiveShadow = true;
        roofGroup.add(hip);
      }
    }

    group.add(roofGroup);
  }

  function addSignatureAccents(group, spec, orient, baseY, height, matPool, outer, groundY) {
    const accent = new THREE.Group();
    accent.position.set(orient.cx, baseY, orient.cz);
    accent.rotation.y = orient.angle;
    const hu = orient.spanU * 0.5, hv = orient.spanV * 0.5;

    if (spec.archetype === 'villaTower') {
      // Belvederer Allee 5: Italianate corner tower
      const tw = 4.6, th = height + 4.8;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), matPool.getFacadeMaterial(spec, 4));
      tower.position.set(hu * 0.52, th * 0.5, -hv * 0.42);
      tower.castShadow = true; tower.receiveShadow = true;
      accent.add(tower);
      const tRoof = new THREE.Mesh(new THREE.ConeGeometry(tw * 0.76, 2.4, 4), matPool.getRoofMaterial(spec.roofColor, 'hipped'));
      tRoof.rotation.y = Math.PI / 4;
      tRoof.position.set(hu * 0.52, th + 1.2, -hv * 0.42);
      accent.add(tRoof);
    } else if (spec.archetype === 'villaGableGlass') {
      // Belvederer Allee 1: Attached modern glazed stairwell + crenelated gable
      const stairGlass = new THREE.Mesh(new THREE.BoxGeometry(3.6, height * 0.92, 3.2), matPool.shared.glass);
      stairGlass.position.set(hu + 1.2, height * 0.46, 0);
      accent.add(stairGlass);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 3.4), matPool.shared.darkSteel);
      frame.position.set(hu + 1.2, height * 0.92, 0);
      accent.add(frame);
    } else if (spec.archetype === 'villaRoofStudio') {
      // Berkaer Straße 11: Rooftop glass atelier box
      const studio = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.0, 5.2), matPool.shared.glass);
      studio.position.set(0, height + 1.6, 0);
      accent.add(studio);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 5.6), matPool.shared.darkSteel);
      cap.position.set(0, height + 3.15, 0);
      accent.add(cap);
    } else if (spec.archetype === 'modernRedBox' || spec.archetype === 'modernAnthraciteRed') {
      // Geschwister-Scholl-Str. 15 & Coudraystr. 4 (CIB): Iconic Bauhaus red entrance cube
      const redBox = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.2, 2.6), matPool.shared.bauhausRed);
      redBox.position.set(0, 2.1, hv + 0.9);
      redBox.castShadow = true;
      accent.add(redBox);
      const glassDoor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 0.16), matPool.shared.glass);
      glassDoor.position.set(0, 1.45, hv + 2.22);
      accent.add(glassDoor);
    } else if (spec.archetype === 'limestoneMint') {
      // Coudraystraße 11 C: Cantilevered mint-green upper block
      const mint = new THREE.Mesh(new THREE.BoxGeometry(Math.min(18, orient.spanU * 0.44), 6.2, Math.min(11, orient.spanV * 0.72)), matPool.shared.mintGreen);
      mint.position.set(hu * 0.35, height * 0.62, hv * 0.35);
      mint.castShadow = true;
      accent.add(mint);
    } else if (spec.archetype === 'limonaBrickTower') {
      // Limona (Steubenstraße 8): Rooftop glass pavilion crown + iconic oversized chair sculpture outside
      const ca = Math.cos(orient.angle), sa = Math.sin(orient.angle);
      const toWorld = (x,z) => [orient.cx+x*ca+z*sa,orient.cz-x*sa+z*ca];
      function inside(x,z) {
        const [wx,wz] = toWorld(x,z);
        let hit = false;
        for (let i=0,j=outer.length-1;i<outer.length;j=i++) {
          const a=outer[i], b=outer[j], y=-wz;
          if ((a.y>y)!==(b.y>y) && wx<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) hit = !hit;
        }
        return hit;
      }
      let w = orient.spanU*0.56, d = orient.spanV*0.48;
      const supported = () => [-1,0,1].every(x => [-1,0,1].every(z =>
        inside(x*(w+0.65)/2,z*(d+0.65)/2)));
      while (w>2 && d>2 && !supported()) { w*=0.82; d*=0.82; }
      if (w>2 && d>2) {
        const crown = new THREE.Mesh(new THREE.BoxGeometry(w,3.8,d),matPool.shared.glass);
        crown.position.set(0,height+2.0,0);
        accent.add(crown);
        const crownRoof = new THREE.Mesh(new THREE.BoxGeometry(w+0.65,0.35,d+0.65),matPool.shared.darkSteel);
        crownRoof.position.set(0,height+4.05,0);
        accent.add(crownRoof);
      }
      const chair = new THREE.Group();
      const x=-hu*0.35, z=hv+4.2;
      const [wx,wz]=toWorld(x,z);
      chair.position.set(x,groundY(wx,wz)-baseY,z);
      const legPositions = [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]];
      for (const [lx, lz] of legPositions) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.6, 0.24), matPool.shared.chairYellow);
        leg.position.set(lx, 1.3, lz);
        leg.castShadow = true;
        chair.add(leg);
      }
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 2.6), matPool.shared.chairYellow);
      seat.position.set(0, 2.65, 0);
      chair.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 0.22), matPool.shared.chairYellow);
      back.position.set(0, 4.1, -1.18);
      chair.add(back);
      accent.add(chair);
    }

    if (accent.children.length > 0) group.add(accent);
  }

  // =========================================================================
  // 4. 3D ACCESSIBILITY INFRASTRUCTURE & TOGGLEABLE OVERLAY PINS
  // =========================================================================
  function addAccessibilityElements(group, overlayGroup, spec, orient, baseY, height, matPool, registerWalkableQuad) {
    const a = spec.accessibility || {};
    const hu = orient.spanU * 0.5, hv = orient.spanV * 0.5;
    const cosR = Math.cos(orient.angle), sinR = Math.sin(orient.angle);
    const ux = cosR, uz = -sinR, vx = sinR, vz = cosR;
    const toWorld = (lx, lz) => ({ wx: orient.cx + lx * ux + lz * vx, wz: orient.cz + lx * uz + lz * vz });

    // 1. Bauhaus Address Plaque right beside main street-facing side
    const signGroup = new THREE.Group();
    const sPos = spec.id === 'gs8' ? toWorld(-3.2, -hv - 2.2) : toWorld(0, hv + 0.55);
    signGroup.position.set(sPos.wx, baseY, sPos.wz);
    signGroup.rotation.y = spec.id === 'gs8' ? orient.angle + Math.PI : orient.angle;

    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.95, 8), matPool.shared.darkSteel);
    postL.position.set(-0.72, 0.975, 0);
    const postR = postL.clone();
    postR.position.set(0.72, 0.975, 0);
    signGroup.add(postL, postR);

    const plaqueTex = matPool.makeSignTexture('#f6f3eb', '#1e242b', spec.shortName, spec.address);
    const plaqueMat = matPool.regMat(new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.45, metalness: 0.05 }));
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.78, 0.08), plaqueMat);
    plaque.position.set(0, 1.62, 0);
    plaque.castShadow = true;
    signGroup.add(plaque);
    group.add(signGroup);

    // 2. Concrete wheelchair entry ramp + brushed steel handrails (for non-interior buildings;
    //    walkable flagships build their own precision-integrated ramps inside the interior module!)
    if (a.ramp && !spec.hasWalkableInterior) {
      const rampLen = 4.6, rampW = 1.6, rampRise = 0.45;
      const rampAnchor = toWorld(Math.min(3.5, hu * 0.35), hv + rampW * 0.5 + 0.22);
      const rGroup = new THREE.Group();
      rGroup.position.set(rampAnchor.wx, baseY, rampAnchor.wz);
      rGroup.rotation.y = orient.angle;

      // Sloped concrete wedge
      const rShape = new THREE.Shape();
      rShape.moveTo(0, 0); rShape.lineTo(rampLen, 0); rShape.lineTo(rampLen, rampRise); rShape.closePath();
      const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: rampW, bevelEnabled: false });
      rGeo.translate(-rampLen * 0.5, 0, -rampW * 0.5);
      const rMesh = new THREE.Mesh(rGeo, matPool.shared.rampConcrete);
      rMesh.castShadow = true; rMesh.receiveShadow = true;
      rGroup.add(rMesh);

      // Handrails
      const railAng = Math.atan2(rampRise, rampLen);
      for (const rz of [-rampW * 0.46, rampW * 0.46]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(rampLen, rampRise), 0.05, 0.05), matPool.shared.steel);
        rail.position.set(0, rampRise * 0.5 + 0.92, rz);
        rail.rotation.z = railAng;
        rGroup.add(rail);
        for (const rx of [-rampLen * 0.44, 0, rampLen * 0.44]) {
          const pH = 0.92 + ((rx + rampLen * 0.5) / rampLen) * rampRise;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, pH, 6), matPool.shared.steel);
          post.position.set(rx, pH * 0.5, rz);
          rGroup.add(post);
        }
      }
      group.add(rGroup);

      if (typeof registerWalkableQuad === 'function') {
        registerWalkableQuad({
          cx: rampAnchor.wx, cz: rampAnchor.wz,
          ux, uz, vx, vz,
          halfU: rampLen * 0.5, halfV: rampW * 0.5,
          y0: baseY + 0.02, y1: baseY + rampRise + 0.02,
          slopeAxis: 'u', wheelchairAllowed: true,
          kind: 'bauhaus_ramp', multiStory: false
        });
      }
    }

    // 3. Blue Accessible Parking Bay & Sign (if PDF shows disabled parking)
    if (a.parking > 0) {
      const pPos = toWorld(-Math.min(5.5, hu * 0.45), hv + 3.2);
      const pGroup = new THREE.Group();
      pGroup.position.set(pPos.wx, baseY + 0.04, pPos.wz);
      pGroup.rotation.y = orient.angle;
      const bay = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.8), matPool.shared.parkingBlue);
      bay.rotation.x = -Math.PI / 2;
      pGroup.add(bay);
      const pPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), matPool.shared.steel);
      pPost.position.set(0, 1.1, -2.55);
      pGroup.add(pPost);
      const pSignTex = matPool.makeSignTexture('#1e60ad', '#ffffff', 'P · BARRIEREFREI', `${a.parking} Stellpl.`);
      const pSignMat = matPool.regMat(new THREE.MeshStandardMaterial({ map: pSignTex, roughness: 0.42 }));
      const pSign = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.06), pSignMat);
      pSign.position.set(0, 2.15, -2.55);
      pGroup.add(pSign);
      group.add(pGroup);
    }

    // 4. Emergency Assembly Point Sign ("Sammelplatz")
    if (a.assemblyPoint) {
      const aPos = toWorld(Math.min(6.5, hu * 0.55) + 2.2, hv + 2.8);
      const aGroup = new THREE.Group();
      aGroup.position.set(aPos.wx, baseY, aPos.wz);
      aGroup.rotation.y = orient.angle;
      const aPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.35, 8), matPool.shared.steel);
      aPost.position.set(0, 1.175, 0);
      const aTex = matPool.makeSignTexture('#1f8a4c', '#ffffff', 'SAMMELPLATZ', spec.shortName);
      const aMat = matPool.regMat(new THREE.MeshStandardMaterial({ map: aTex, roughness: 0.42 }));
      const aBoard = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.06), aMat);
      aBoard.position.set(0, 2.25, 0);
      aGroup.add(aPost, aBoard);
      group.add(aGroup);
    }

    // 5. Toggleable Static 3D Accessibility Overlay Badge (clean billboard, zero pulsing dots)
    const badgeTex = matPool.makeAccessibilityBadgeTexture(spec);
    const badgeMat = matPool.regMat(new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: true }));
    const sprite = new THREE.Sprite(badgeMat);
    sprite.position.set(orient.cx, baseY + height + 5.8, orient.cz);
    sprite.scale.set(11.5, 3.2, 1);
    overlayGroup.add(sprite);
  }

  // =========================================================================
  // 5. CAMPUS RUNTIME MANAGER (EXTERIORS + WALKABLE INTERIOR DELEGATION)
  // =========================================================================
  function createBauhausCampusManager(input) {
    if (input && input.THREE) THREE = input.THREE;
    const {
      scene,
      groundY,
      llToXZ,
      registerWalkableQuad,
      registerInteriorCollider,
      maxAnisotropy
    } = input;

    const rootGroup = new THREE.Group();
    rootGroup.name = 'Bauhaus_Universitaet_Weimar_Campus';
    const overlayGroup = new THREE.Group();
    overlayGroup.name = 'Bauhaus_Accessibility_Overlay';
    overlayGroup.visible = true;
    rootGroup.add(overlayGroup);

    const matPool = createCampusMaterials(maxAnisotropy || 4);
    const matchedIds = new Set();
    const mountedBuildings = [];
    const interiorInstances = [];
    const interiorFlagshipsMounted = new Set();

    function mountOsmBuilding(osmBldg, spec) {
      matchedIds.add(spec.id);
      const outer = osmBldg.outer;
      const holes = osmBldg.holes || [];
      const orient = spec.id === "gs7" ? workshopOrientation(outer) : computeOrient(outer);

      // Ground sampling across footprint corners so sloped terrain never leaves gaps
      let minG = Infinity, avgG = 0;
      for (const p of outer) {
        const g = groundY(p.x, -p.y);
        if (g < minG) minG = g;
        avgG += g;
      }
      avgG /= Math.max(1, outer.length);
      const baseY = avgG;
      const height = computeBuildingHeight(spec, osmBldg.tags);

      // If this building is one of the 4 walkable Core Campus Flagships AND the interior module is loaded,
      // mount the full multi-story walkable building on its exact primary OSM wing!
      const primaryOsmId = spec.osmIds[0];
      const isPrimaryWing = osmBldg.isFallback || (
        spec.id === 'marien13' ? (osmBldg.id === 123475056) : // Hörsaalgebäude M13C main hall wing
        spec.id === 'marien15b' ? (osmBldg.id === 768781622) : // Mensa am Park main building
        (osmBldg.id === primaryOsmId || !interiorFlagshipsMounted.has(spec.id))
      );

      // Canonicalize Hauptgebäude (gs8) orientation so local +X ALWAYS points East-Northeast
      // along Geschwister-Scholl-Straße (cos(angle) > 0, ~+0.5012 rad), local -Z points North
      // (Main Portal + 5 Curved Atelier Roof Bays), and local +Z points South (Cylindrical Rotunda + L-Wing).
      if (spec.id === 'gs8' && Math.cos(orient.angle) < 0) {
        orient.angle = Math.atan2(-Math.sin(orient.angle), -Math.cos(orient.angle));
      }

      if (spec.hasWalkableInterior && isPrimaryWing && !interiorFlagshipsMounted.has(spec.id) &&
          global.WeimarBauhausInteriors && typeof global.WeimarBauhausInteriors.createFlagshipInterior === 'function') {
        interiorFlagshipsMounted.add(spec.id);
        const inst = global.WeimarBauhausInteriors.createFlagshipInterior({
          THREE,
          spec,
          centerX: orient.cx,
          centerZ: orient.cz,
          baseY,
          rotY: orient.angle,
          workshopReturn: orient.workshopReturn,
          spanU: orient.spanU,
          spanV: orient.spanV,
          height,
          outer,
          maxAnisotropy: maxAnisotropy || 4,
          registerWalkableQuad,
          registerInteriorCollider
        });
        if (inst) {
          rootGroup.add(inst.group);
          interiorInstances.push(inst);
          // Add accessibility badge + parking/assembly signs outside the walkable flagship
          addAccessibilityElements(rootGroup, overlayGroup, spec, orient, baseY, height, matPool, registerWalkableQuad);
          mountedBuildings.push({ spec, orient, baseY, height, walkable: true });
          return { group: inst.group, height, skipOuterCollider: true };
        }
      }

      // Standard custom architectural exterior grounded to exact OSM polygon
      const bGroup = new THREE.Group();
      bGroup.name = `Bauhaus_${spec.id}_${osmBldg.id || 'fallback'}`;

      const yPlinthBot = minG - 3.2;
      const yPlinthTop = baseY + 0.85;
      const yTop = baseY + height;

      // 1. Rusticated / Concrete Plinth
      const plinthGeo = buildPolygonWallsGeo(outer, holes, yPlinthBot, yPlinthTop, 6, 3.2);
      const plinthMesh = new THREE.Mesh(plinthGeo, matPool.shared.plinth);
      plinthMesh.castShadow = true; plinthMesh.receiveShadow = true;
      bGroup.add(plinthMesh);

      // 2. Photo-Matched / Tokenized Facade Walls
      const api = global.WeimarDenkmalTextures;
      const heritage = spec.osmIds.includes(osmBldg.id) && api?.matchBuilding(osmBldg.id);
      const levels = Math.round(spec.aboveGroundLevels);
      let wallMesh;
      if (heritage && api.selectFrontage) {
        const front = api.selectFrontage(outer, spec.id === 'steuben8' ? {x:0,y:-1} : null);
        const side = matPool.getFacadeMaterial(spec, levels, osmBldg.id, {side:true,aspect:1});
        const face = matPool.getFacadeMaterial(spec, levels, osmBldg.id, {aspect:front?.len/(yTop-yPlinthTop)});
        const geometry = api.buildPolygonWallsGeo(THREE,outer,holes,yPlinthTop,yTop,15,front);
        wallMesh = new THREE.Mesh(geometry,[side,matPool.shared.trimLight,face]);
      } else {
        const mat = matPool.getFacadeMaterial(spec,levels,osmBldg.id);
        const geometry = mat.userData.isDenkmalFullHeight
          ? api.buildPolygonWallsGeo(THREE,outer,holes,yPlinthTop,yTop,15)
          : buildPolygonWallsGeo(outer,holes,yPlinthTop,yTop,12,spec.floorH*2);
        wallMesh = new THREE.Mesh(geometry,mat.userData.isDenkmalFullHeight ? [mat,matPool.shared.trimLight] : mat);
      }
      wallMesh.castShadow = true; wallMesh.receiveShadow = true;
      bGroup.add(wallMesh);

      // 3. Roof Assembly
      buildRoofForFootprint(bGroup, spec, outer, holes, orient, yTop, matPool);

      // 4. Building-Specific Signature Accents (towers, red entrance box, giant Limona chair, etc.)
      addSignatureAccents(bGroup, spec, orient, baseY, height, matPool, outer, groundY);

      // 5. Accessibility Layer (plaque, ramp, disabled parking, assembly point, toggleable badge)
      addAccessibilityElements(bGroup, overlayGroup, spec, orient, baseY, height, matPool, registerWalkableQuad);

      rootGroup.add(bGroup);
      mountedBuildings.push({ spec, orient, baseY, height, walkable: false });
      return { group: bGroup, height, skipOuterCollider: false };
    }

    function mountMissingFallbacks() {
      // If any of the 41 PDF buildings was absent from an offline/partial OSM file, mount at verified GPS anchor
      if (typeof llToXZ !== 'function') return;
      for (const spec of BAUHAUS_BUILDINGS) {
        if (matchedIds.has(spec.id)) continue;
        const [cx, cz] = llToXZ(spec.lat, spec.lon);
        const outer = makeFallbackRing(cx, cz, spec.fallbackW || 20, spec.fallbackD || 18, spec.fallbackRot || 0);
        mountOsmBuilding({ id: spec.osmIds[0], outer, holes: [], tags: {}, isFallback: true }, spec);
      }
    }

    function setAccessibilityOverlayVisible(visible) {
      overlayGroup.visible = !!visible;
      return overlayGroup.visible;
    }

    function toggleAccessibilityOverlay() {
      overlayGroup.visible = !overlayGroup.visible;
      return overlayGroup.visible;
    }

    // Per-frame update: delegates ONLY to walkable interiors near the player (zero idle CPU cost)
    let activeInterior = null;
    function update(dt, player, isWheelchair, flying) {
      activeInterior = null;
      let combined = {
        inBuilding: false,
        buildingName: '',
        floorLabel: '',
        nearElevator: false,
        inElevator: false,
        promptText: '',
        inUnderground: false
      };
      for (const inst of interiorInstances) {
        const dist = Math.hypot(player.x - inst.centerX, player.z - inst.centerZ);
        if (dist > Math.max(inst.radius, 65)) continue;
        const st = inst.update(dt, player, isWheelchair, flying);
        if (st && (st.inBuilding || st.nearElevator || st.promptText)) {
          activeInterior = inst;
          combined = st;
          break;
        }
      }
      return combined;
    }

    function handleInteractKey(player) {
      if (activeInterior) {
        if (activeInterior.lastState && (activeInterior.lastState.nearElevator || activeInterior.lastState.inElevator)) {
          return activeInterior.callOrCycleElevator(player.y);
        }
        const msg = activeInterior.toggleNearestDoor(player.x, player.y, player.z);
        if (msg) return msg;
      }
      // Fallback check across all walkable interiors within 55m
      for (const inst of interiorInstances) {
        if (Math.hypot(player.x - inst.centerX, player.z - inst.centerZ) > 55) continue;
        const msg = inst.toggleNearestDoor(player.x, player.y, player.z);
        if (msg) return msg;
      }
      return null;
    }

    function handleFloorDigit(digit) {
      if (!activeInterior) return null;
      if (activeInterior.lastState && (activeInterior.lastState.inElevator || activeInterior.lastState.nearElevator)) {
        return activeInterior.selectElevatorFloor(digit);
      }
      return null;
    }

    function isColliderPassable(col) {
      if (!col) return false;
      for (const inst of interiorInstances) {
        if (col.campusBuildingId && col.campusBuildingId !== inst.id) continue;
        if (col.doorId && inst.isDoorOpen(col.doorId)) return true;
        if (col.elevatorDoor && inst.isElevatorDoorOpen(col.elevatorId, col.elevatorFloorIdx)) return true;
      }
      return false;
    }

    function dispose() {
      for (const inst of interiorInstances) {
        if (typeof inst.dispose === 'function') inst.dispose();
      }
      interiorInstances.length = 0;
      rootGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
      });
      matPool.dispose();
      if (rootGroup.parent) rootGroup.parent.remove(rootGroup);
    }

    if (scene) scene.add(rootGroup);

    return {
      rootGroup,
      overlayGroup,
      buildings: BAUHAUS_BUILDINGS,
      mountedBuildings,
      interiorInstances,
      matchOsmBuilding,
      mountOsmBuilding,
      mountMissingFallbacks,
      setAccessibilityOverlayVisible,
      toggleAccessibilityOverlay,
      update,
      handleInteractKey,
      handleFloorDigit,
      isColliderPassable,
      dispose
    };
  }

  function getFastTravelGroup() {
    return {
      plz: 'BUW',
      label: 'Bauhaus-Universität Weimar · Campus (41 Gebäude)',
      places: [
        { id: 'buw_gs8', name: 'Hauptgebäude (GS 8 · Begehbar)', lat: 50.97442, lon: 11.32928, landmarkId: 110288877 },
        { id: 'buw_gs7', name: 'Van-de-Velde-Bau (GS 7 · Begehbar)', lat: 50.97468, lon: 11.32842, landmarkId: 110288867 },
        { id: 'buw_mensa', name: 'Mensa am Park (M15 B · Begehbar)', lat: 50.97524, lon: 11.33045, landmarkId: 768781622 },
        { id: 'buw_m13', name: 'Hörsaalgebäude (M13 A–E · Begehbar)', lat: 50.97560, lon: 11.32992, landmarkId: 123475056 },
        { id: 'buw_bib', name: 'Universitätsbibliothek & Audimax (Steubenstr. 6)', lat: 50.97738, lon: 11.32740, landmarkId: 110919726 },
        { id: 'buw_limona', name: 'Limona (Steubenstraße 8)', lat: 50.97732, lon: 11.32675, landmarkId: 110919716 },
        { id: 'buw_coudray', name: 'Coudraystraße Campus (C4–C13)', lat: 50.98155, lon: 11.32260, landmarkId: 89166164 },
        { id: 'buw_bauhausstr', name: 'Digital Bauhaus Lab (Bauhausstr. 9a)', lat: 50.97315, lon: 11.32965, landmarkId: 185481382 },
        { id: 'buw_sporthalle', name: 'Universitätssporthalle (Belvederer Allee 25a)', lat: 50.96685, lon: 11.33805, landmarkId: 233365293 }
      ]
    };
  }

  global.WeimarBauhausCampus = {
    BUILDINGS: BAUHAUS_BUILDINGS,
    matchOsmBuilding,
    createBauhausCampusManager,
    getFastTravelGroup
  };
})(window);
