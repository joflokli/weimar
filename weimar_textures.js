// ============================================================================
// Weimarer Denkmalfassaden: gezeichnete Pixeltexturen.
// Include before the main module script in weimar3d_herder_chars_dgm.html:
//   <script src="weimar_textures.js"></script>
// ============================================================================
(function (global) {
  'use strict';

  // ==========================================================================
  // 1. COMPLETE 37-BUILDING REGISTRY (EXACT ADDRESSES, OSM WAYS & TOKENS)
  // ==========================================================================
  const DENKMAL_BUILDINGS = [
    {
      id: 'abraham_lincoln_1',
      name: 'Versicherungsgebäude',
      adresse: 'Abraham-Lincoln-Straße 1',
      street: 'Abraham-Lincoln-Straße',
      hnrs: ['1'],
      osmWayId: 29975321,
      lat: 50.978324, lon: 11.319652,
      merkmale: ['rot-weisse-fassade', 'rundbogenportal', 'eckquaderung', 'dachueberstand'],
      stories: 3, floorH: 3.7,
      palette: {
        wall: '#d6cebe', wall2: '#8e5147', trim: '#8e5147', plinth: '#884c42',
        frame: '#5a3a30', glass: '#273542', roof: '#5d3932', accent: '#d8cdb6'
      },
      extras: { ashlarWall: true, blindArchUpper: false }
    },
    {
      id: 'abraham_lincoln_23',
      name: 'Wohnhaus',
      adresse: 'Abraham-Lincoln-Straße 23',
      street: 'Abraham-Lincoln-Straße',
      hnrs: ['23'],
      osmWayId: 198007488,
      lat: 50.97824, lon: 11.31675,
      merkmale: ['ockerfassade', 'gerundete-fensterfront', 'eckturm'],
      stories: 3, floorH: 3.55,
      palette: {
        wall: '#cca45d', wall2: '#bf954e', trim: '#dfc284', plinth: '#99896d',
        frame: '#274035', glass: '#22333b', roof: '#7c3f34', accent: '#545e68'
      },
      extras: { checkerFrieze: '#334d6a' }
    },
    {
      id: 'am_horn_61',
      name: 'Haus Am Horn',
      adresse: 'Am Horn 61',
      street: 'Am Horn',
      hnrs: ['61'],
      osmWayId: 35984274,
      lat: 50.9739, lon: 11.3394,
      merkmale: ['weisse-fassade', 'flachdach', 'kubischer-baukoerper', 'erhoehter-mittelbau'],
      stories: 1, floorH: 4.1, heightOverride: 4.2,
      palette: {
        wall: '#ece9df', wall2: '#e4e0d5', trim: '#f5f3ec', plinth: '#c2beb3',
        frame: '#f4f2ea', glass: '#2d3d4a', roof: '#747775', accent: '#575b5e'
      },
      extras: { bauhausSmooth: true }
    },
    {
      id: 'am_palais_1',
      name: 'Wohn- und Geschäftshaus',
      adresse: 'Am Palais 1',
      street: 'Am Palais',
      hnrs: ['1'],
      osmWayId: 200395473,
      lat: 50.979903, lon: 11.327393,
      merkmale: ['gruene-fassade', 'rote-dachziegel', 'giebelgauben'],
      stories: 2, floorH: 3.3,
      palette: {
        wall: '#6b8b7b', wall2: '#5f7e6f', trim: '#dbd7cc', plinth: '#7c7b72',
        frame: '#6b4d34', glass: '#24313a', roof: '#8f4432', accent: '#6b8b7b'
      }
    },
    {
      id: 'am_schoenblick_4',
      name: 'Wohnhaus',
      adresse: 'Am Schönblick 4',
      street: 'Am Schönblick',
      hnrs: ['4'],
      osmWayId: 202681894,
      lat: 50.973295, lon: 11.313708,
      merkmale: ['rote-fassade', 'walmdach', 'fensterlaeden', 'sprossenfenster'],
      stories: 2, floorH: 3.3,
      palette: {
        wall: '#a84730', wall2: '#9a3f2a', trim: '#dcd8cf', plinth: '#8f8779',
        frame: '#f2f0ea', glass: '#263643', roof: '#c45838', shutter: '#8b9da8', accent: '#948d7e'
      }
    },
    {
      id: 'amalienstrasse_6',
      name: 'Museum für Ur- und Frühgeschichte Thüringens',
      adresse: 'Humboldtstraße 11',
      street: 'Humboldtstraße',
      hnrs: ['11'],
      altAddresses: [{ street: 'Amalienstraße', hnrs: ['6'] }],
      osmWayId: 169343796,
      lat: 50.97544, lon: 11.32624,
      merkmale: ['gelbe-fassade', 'dreiecksgiebel', 'ovalfenster'],
      stories: 3, floorH: 3.6,
      palette: {
        wall: '#ebd68c', wall2: '#e1ca7c', trim: '#f4ecd4', plinth: '#999284',
        frame: '#345e5e', glass: '#243a40', roof: '#944a3a', accent: '#2f6b6b'
      },
      extras: { signText: 'MUSEUM FÜR UR- UND FRÜHGESCHICHTE', signSub: 'THÜRINGENS', archedEntryColor: '#2b6b6a' }
    },
    {
      id: 'belvederer_allee_3',
      name: 'Wohnhaus',
      adresse: 'Belvederer Allee 3',
      street: 'Belvederer Allee',
      hnrs: ['3'],
      osmWayId: 156797587,
      lat: 50.973866, lon: 11.330279,
      merkmale: ['helle-fassade', 'dreiecksgiebel', 'fensterverdachungen', 'horizontale-gesimse'],
      stories: 2, floorH: 3.8,
      palette: {
        wall: '#c7d5cb', wall2: '#b9c8be', trim: '#e4ede7', plinth: '#8e8d82',
        frame: '#49524c', glass: '#2b3d48', roof: '#51575e', accent: '#dbe6de'
      },
      extras: { groovedLower: true, upperArchWindows: true }
    },
    {
      id: 'berkaer_strasse_2',
      name: 'Altenheim',
      adresse: 'Berkaer Straße 2',
      street: 'Berkaer Straße',
      hnrs: ['2'],
      osmWayId: 202927141,
      lat: 50.971194, lon: 11.327475,
      merkmale: ['rote-fassade', 'zierfachwerk', 'giebel', 'turmaufsatz'],
      stories: 3, floorH: 3.5,
      palette: {
        wall: '#9f4434', wall2: '#e5d8be', trim: '#ddd2bc', plinth: '#8b8478',
        frame: '#4b3324', glass: '#273542', roof: '#863e30', accent: '#4d3525'
      }
    },
    {
      id: 'brauhausgasse_13',
      name: 'Eckermannhaus',
      adresse: 'Brauhausgasse 13',
      street: 'Brauhausgasse',
      hnrs: ['13'],
      osmWayId: 199476455,
      lat: 50.97805, lon: 11.32757,
      merkmale: ['ockerfassade', 'krueppelwalmdach', 'rechteckfenster'],
      stories: 2, floorH: 3.3,
      palette: {
        wall: '#d9b576', wall2: '#cfa868', trim: '#927c5e', plinth: '#8a8175',
        frame: '#6b4e38', glass: '#27343e', roof: '#6e3934', accent: '#c9a66b'
      }
    },
    {
      id: 'bruehl_28_28a',
      name: 'Carlsmühle',
      adresse: 'Brühl 28, 28a',
      street: 'Brühl',
      hnrs: ['28', '28a'],
      osmWayId: 101694398,
      lat: 50.984439, lon: 11.332092,
      merkmale: ['helle-fassade', 'rechteckfenster', 'schmuckarme-fassade'],
      stories: 4, floorH: 3.4,
      palette: {
        wall: '#cfc6b2', wall2: '#b8967c', trim: '#b7ae9c', plinth: '#8f887a',
        frame: '#5a4434', glass: '#28333c', roof: '#7c483a', accent: '#a89f8e'
      },
      extras: { roughRubble: true }
    },
    {
      id: 'carl_august_allee_9',
      name: 'Stegmannsches Haus',
      adresse: 'Carl-August-Allee 9',
      street: 'Carl-August-Allee',
      hnrs: ['9'],
      osmWayId: 98414719,
      lat: 50.988226, lon: 11.326109,
      merkmale: ['helle-fassade', 'rechteckfenster', 'dachgesims'],
      stories: 3, floorH: 3.7,
      palette: {
        wall: '#dce0dc', wall2: '#d2d6d2', trim: '#b68e42', plinth: '#9a968c',
        frame: '#294038', glass: '#22333a', roof: '#564c48', accent: '#9c5540'
      },
      extras: { terracottaFrieze: '#9a5440', eavesColor: '#69362b' }
    },
    {
      id: 'cranachstrasse_3',
      name: 'Wohnhaus',
      adresse: 'Cranachstraße 3',
      street: 'Cranachstraße',
      hnrs: ['3'],
      osmWayId: 202650379,
      lat: 50.973255, lon: 11.323399,
      merkmale: ['gelbe-fassade', 'erker', 'geschweifter-giebel'],
      stories: 3, floorH: 3.55,
      palette: {
        wall: '#e0b458', wall2: '#7c493e', trim: '#5f6f7c', plinth: '#7c493e',
        frame: '#f2f0e8', glass: '#283946', roof: '#7c383d', accent: '#5a6672'
      },
      extras: { sandstoneGround: '#7e4a3f', slateErker: true }
    },
    {
      id: 'cranachstrasse_30',
      name: 'Wohnhaus',
      adresse: 'Cranachstraße 30',
      street: 'Cranachstraße',
      hnrs: ['30'],
      osmWayId: 202650320,
      lat: 50.9747, lon: 11.319012,
      merkmale: ['helle-fassade', 'rundbogenfenster', 'rustiziertes-erdgeschoss'],
      stories: 3, floorH: 3.65,
      palette: {
        wall: '#e2e1d5', wall2: '#d2ceb9', trim: '#ecebe2', plinth: '#bdb7a4',
        frame: '#f4f4ee', glass: '#334d60', roof: '#535b63', accent: '#d6d4c6'
      }
    },
    {
      id: 'freiherr_vom_stein_allee_22',
      name: 'Wohnhaus',
      adresse: 'Freiherr-vom-Stein-Allee 22',
      street: 'Freiherr-vom-Stein-Allee',
      hnrs: ['22'],
      osmWayId: 202281493,
      lat: 50.969201, lon: 11.330865,
      merkmale: ['rote-fassade', 'spitzbogenfenster', 'giebel'],
      stories: 2, floorH: 3.6,
      palette: {
        wall: '#a63d26', wall2: '#943520', trim: '#d5ceb8', plinth: '#8f8b80',
        frame: '#ece8dc', glass: '#263642', roof: '#5a423a', accent: '#d8d1bc'
      },
      extras: { brickTexture: true, stonePlinth: true, twinTurrets: true }
    },
    {
      id: 'friedensgasse_5',
      name: 'Wohnhaus',
      adresse: 'Friedensgasse 5',
      street: 'Friedensgasse',
      hnrs: ['5'],
      osmWayId: 230222713,
      lat: 50.984056, lon: 11.327045,
      merkmale: ['helle-fassade', 'gauben', 'rechteckfenster'],
      stories: 2, floorH: 3.25,
      palette: {
        wall: '#d8cbb2', wall2: '#cfc1a6', trim: '#5c4632', plinth: '#8e8674',
        frame: '#6b452d', glass: '#2a3640', roof: '#6f4438', accent: '#52565e'
      },
      extras: { timberBelt: '#5c4632' }
    },
    {
      id: 'geschwister_scholl_7',
      name: 'Bauhaus-Universität',
      adresse: 'Geschwister-Scholl-Straße 7',
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['7'],
      osmWayId: 110288867,
      lat: 50.974816, lon: 11.328313,
      merkmale: ['graue-fassade', 'fensterband', 'grossformatiges-tor'],
      stories: 2, floorH: 4.1,
      palette: {
        wall: '#b8bcba', wall2: '#a8adaa', trim: '#d0d3d1', plinth: '#8a8e8d',
        frame: '#2f3d4c', glass: '#2a3d52', roof: '#4c4440', accent: '#6d757c'
      },
      extras: { bauhausSmooth: true, gateColor: '#6d757c' }
    },
    {
      id: 'geschwister_scholl_8',
      name: 'Hauptgebäude der Bauhaus-Universität Weimar',
      adresse: 'Geschwister-Scholl-Straße 8',
      street: 'Geschwister-Scholl-Straße',
      hnrs: ['8', '8a', '8b'],
      osmWayId: 110288877,
      lat: 50.974534, lon: 11.329112,
      merkmale: ['gelbe-fassade', 'atelierfenster', 'rotes-dach'],
      stories: 3, floorH: 4.1,
      palette: {
        wall: '#e5c872', wall2: '#d9ba62', trim: '#f4ead0', plinth: '#c8c0ae',
        frame: '#3d4c54', glass: '#365063', roof: '#b84a32', accent: '#f4ead0'
      }
    },
    {
      id: 'goetheplatz_7_8',
      name: 'Hauptpost',
      adresse: 'Goetheplatz 7/8',
      street: 'Goetheplatz',
      hnrs: ['7', '8', '7/8'],
      osmWayId: 89178911,
      lat: 50.98216, lon: 11.325003,
      merkmale: ['rotbraune-fassade', 'fensterverdachungen', 'mittelrisalit', 'flachdach'],
      stories: 2, floorH: 6.0, heightOverride: 12.0,
      palette: {
        wall: '#ab806f', wall2: '#d2cdc0', trim: '#9c7163', plinth: '#804c46',
        frame: '#3d3632', glass: '#263440', roof: '#4c4b4e', accent: '#945b52'
      },
      extras: { postBiMaterial: true, hasClock: true, signText: 'POSTAMT' }
    },
    {
      id: 'gropiusstrasse_8',
      name: 'Wohn- und Geschäftshaus',
      adresse: 'Gropiusstraße 8',
      street: 'Gropiusstraße',
      hnrs: ['8'],
      osmWayId: 194233469,
      lat: 50.978901, lon: 11.324749,
      merkmale: ['helle-fassade', 'abgeschraegte-ecke', 'horizontale-gesimse'],
      stories: 2.5, floorH: 3.7,
      palette: {
        wall: '#bab7ae', wall2: '#e4e0ce', trim: '#e4e0ce', plinth: '#9a968c',
        frame: '#26322b', glass: '#1f2d34', roof: '#4e4f52', accent: '#a65741'
      },
      extras: { stoneBand: '#a65741', creamAttic: '#e4e0ce' }
    },
    {
      id: 'hegelstrasse_2a',
      name: 'Geschäftshaus',
      adresse: 'Hegelstraße 2a',
      street: 'Hegelstraße',
      hnrs: ['2a'],
      osmWayId: 194233476,
      lat: 50.978864, lon: 11.325236,
      merkmale: ['gelbe-fassade', 'mansarddach', 'gauben'],
      stories: 2, floorH: 3.6,
      palette: {
        wall: '#d6b44c', wall2: '#c9a642', trim: '#e8e5d8', plinth: '#9c9688',
        frame: '#294c38', glass: '#243640', roof: '#4e5862', accent: '#e8e5d8'
      },
      extras: { groovedLower: true }
    },
    {
      id: 'herderplatz_5',
      name: 'Wohnhaus',
      adresse: 'Herderplatz 5',
      street: 'Herderplatz',
      hnrs: ['5'],
      osmWayId: 233480425,
      lat: 50.980753, lon: 11.328961,
      merkmale: ['helle-fassade', 'zwerchhaus', 'dreiecksgiebel'],
      stories: 4, floorH: 3.3,
      palette: {
        wall: '#c7ced1', wall2: '#bcc4c8', trim: '#adb5ba', plinth: '#9a968c',
        frame: '#8c6230', glass: '#26333d', roof: '#9e4332', accent: '#72382b'
      },
      extras: { signText: 'BRIEFMARKEN', groundArchedShops: true }
    },
    {
      id: 'herderplatz_8',
      name: 'Herderhaus',
      adresse: 'Herderplatz 8',
      street: 'Herderplatz',
      hnrs: ['8'],
      osmWayId: 200395485,
      lat: 50.981471, lon: 11.328905,
      merkmale: ['rosa-fassade', 'dreiecksgiebel', 'bogenportal'],
      stories: 3, floorH: 3.4,
      palette: {
        wall: '#e3d7c3', wall2: '#d9c6c8', trim: '#cc9188', plinth: '#b8a99e',
        frame: '#dce0de', glass: '#2c3d49', roof: '#a64636', accent: '#cc9188'
      },
      extras: { pinkPilasters: '#cc9188', hasZwerchhaus: true }
    },
    {
      id: 'humboldtstrasse_17',
      name: 'Jugendherberge',
      adresse: 'Humboldtstraße 17',
      street: 'Humboldtstraße',
      hnrs: ['17'],
      osmWayId: 202681925,
      lat: 50.974903, lon: 11.324313,
      merkmale: ['gelbe-fassade', 'fensterverdachungen', 'sockelgeschoss'],
      stories: 3, floorH: 3.65,
      palette: {
        wall: '#e3cd7d', wall2: '#d5bd6c', trim: '#c49862', plinth: '#a39e90',
        frame: '#5a5136', glass: '#2a3946', roof: '#52565c', accent: '#c49862'
      }
    },
    {
      id: 'hummelstrasse_4',
      name: 'Wohnhaus',
      adresse: 'Hummelstraße 4',
      street: 'Hummelstraße',
      hnrs: ['4'],
      osmWayId: 194599378,
      lat: 50.979169, lon: 11.32552,
      merkmale: ['helle-fassade', 'rundbogenfenster', 'fensterverdachungen'],
      stories: 2.5, floorH: 3.8,
      palette: {
        wall: '#d6d2c7', wall2: '#e6dfb8', trim: '#c8c2b2', plinth: '#a8a294',
        frame: '#4c382c', glass: '#24313b', roof: '#543d32', accent: '#e6dfb8'
      },
      extras: { ashlarWall: true, creamAttic: '#e6dfb8', deepEaves: true }
    },
    {
      id: 'jakobstrasse_18',
      name: 'Wohn- und Geschäftshaus',
      adresse: 'Jakobstraße 18',
      street: 'Jakobstraße',
      hnrs: ['18'],
      osmWayId: 231193765,
      lat: 50.98221, lon: 11.330024,
      merkmale: ['zweifarbige-fassade', 'spitzgiebel', 'schaufenster'],
      stories: 3, floorH: 3.3,
      palette: {
        wall: '#b8b191', wall2: '#dea878', trim: '#706a56', plinth: '#8f8878',
        frame: '#2c3d38', glass: '#212f36', roof: '#9c402e', accent: '#dea878'
      }
    },
    {
      id: 'karl_liebknecht_5_7_9',
      name: 'Stadtmuseum im Bertuchhaus',
      adresse: 'Karl-Liebknecht-Straße 5/7/9',
      street: 'Karl-Liebknecht-Straße',
      hnrs: ['5', '7', '9', '5/7/9', '5-9'],
      osmWayId: 230222759,
      lat: 50.983363, lon: 11.3255,
      merkmale: ['ockerfassade', 'mansarddach', 'gauben'],
      stories: 2, floorH: 3.7, heightOverride: 7.4,
      palette: {
        wall: '#d5b78b', wall2: '#c59c54', trim: '#eee5cf', plinth: '#9e9585',
        frame: '#f0ead8', glass: '#293947', roof: '#a4563c', accent: '#eee5cf'
      }
    },
    {
      id: 'karlstrasse_5',
      name: 'ehem. Lager- und Geschäftshaus',
      adresse: 'Karlstraße 5',
      street: 'Karlstraße',
      hnrs: ['5'],
      osmWayId: 198571436,
      lat: 50.981389, lon: 11.327421,
      merkmale: ['roter-backstein', 'segmentbogenfenster', 'gesimsbaender'],
      stories: 3, floorH: 3.55,
      palette: {
        wall: '#9f3c26', wall2: '#8d331f', trim: '#c9c2b2', plinth: '#b5afa0',
        frame: '#224034', glass: '#243746', roof: '#4c5056', accent: '#224034'
      }
    },
    {
      id: 'lisztstrasse_28',
      name: 'Wohnhaus',
      adresse: 'Lisztstraße 28',
      street: 'Lisztstraße',
      hnrs: ['28'],
      osmWayId: 202540208,
      lat: 50.974044, lon: 11.318868,
      merkmale: ['gelbe-fassade', 'eckquaderung', 'bogenloggia'],
      stories: 2.5, floorH: 3.65,
      palette: {
        wall: '#daca92', wall2: '#cdbc82', trim: '#f0ede2', plinth: '#b0a894',
        frame: '#665b44', glass: '#2b3c49', roof: '#44505e', accent: '#f0ede2'
      }
    },
    {
      id: 'marienstrasse_16',
      name: 'Wohnhaus',
      adresse: 'Marienstraße 16',
      street: 'Marienstraße',
      hnrs: ['16'],
      osmWayId: 178944996,
      lat: 50.975152, lon: 11.329345,
      merkmale: ['ockerfassade', 'dreiecksgiebel', 'gesimsbaender'],
      stories: 3, floorH: 3.55,
      palette: {
        wall: '#d6a47c', wall2: '#c8956d', trim: '#be8b64', plinth: '#968f82',
        frame: '#ebeae4', glass: '#2a3c4a', roof: '#9c4634', accent: '#d6a47c'
      },
      extras: { wideAtticPediment: true }
    },
    {
      id: 'marktstrasse_11',
      name: 'Wohn- und Geschäftshaus',
      adresse: 'Marktstraße 11',
      street: 'Marktstraße',
      hnrs: ['11'],
      osmWayId: 199171000,
      lat: 50.979727, lon: 11.328376,
      merkmale: ['helle-fassade', 'gruppenfenster', 'giebelgauben'],
      stories: 3, floorH: 3.4,
      palette: {
        wall: '#c8c4ba', wall2: '#beb9ae', trim: '#b09d78', plinth: '#9e9788',
        frame: '#ece7d8', glass: '#2c3d4a', roof: '#8a4134', accent: '#5a5046'
      },
      extras: { groundArchedShops: true }
    },
    {
      id: 'schopenhauerstrasse_2',
      name: 'Hauptbahnhof',
      adresse: 'Schopenhauerstraße 2, 2a, 2b',
      street: 'Schopenhauerstraße',
      hnrs: ['2', '2a', '2b'],
      osmWayId: 29024687,
      lat: 50.991214, lon: 11.326393,
      merkmale: ['helle-fassade', 'rundbogenfenster', 'rotes-dach', 'symmetrische-front'],
      stories: 2.5, floorH: 4.5,
      palette: {
        wall: '#d6d2c3', wall2: '#cac5b4', trim: '#e6e2d4', plinth: '#a59f90',
        frame: '#eceae2', glass: '#335068', roof: '#b0442e', accent: '#d6d2c3'
      },
      extras: { hasClock: true, hasBalustrade: true, hasDormers: true }
    },
    {
      id: 'sophienstiftsplatz_1',
      name: 'Johann-Peter-Eckermann-Schule',
      adresse: 'Sophienstiftsplatz 1',
      street: 'Sophienstiftsplatz',
      hnrs: ['1'],
      osmWayId: 236237136,
      lat: 50.979074, lon: 11.323704,
      merkmale: ['roter-backstein', 'rundbogenfenster', 'gesimsbaender'],
      stories: 3, floorH: 3.9,
      palette: {
        wall: '#a9523b', wall2: '#c79a6b', trim: '#c79a6b', plinth: '#c4bfb2',
        frame: '#3d352e', glass: '#263644', roof: '#4c4e52', accent: '#c79a6b'
      },
      extras: { pairedArches: true, stonePlinth: true }
    },
    {
      id: 'steubenstrasse_1',
      name: 'Stadtbibliothek',
      adresse: 'Steubenstraße 1',
      street: 'Steubenstraße',
      hnrs: ['1'],
      osmWayId: 141756721,
      lat: 50.977025, lon: 11.326801,
      merkmale: ['helle-fassade', 'rundbogenfenster', 'gauben'],
      stories: 3, floorH: 3.9,
      palette: {
        wall: '#c7c5b8', wall2: '#bdbab0', trim: '#dcdad0', plinth: '#5b5d5a',
        frame: '#294438', glass: '#213338', roof: '#827367', accent: '#4d5862'
      },
      extras: { ashlarWall: true, groundArchArcade: true, signText: 'STADTBÜCHEREI' }
    },
    {
      id: 'steubenstrasse_8',
      name: 'Limona der Universitätsbibliothek',
      adresse: 'Steubenstraße 8',
      street: 'Steubenstraße',
      hnrs: ['8'],
      osmWayId: 110919716,
      lat: 50.977426, lon: 11.326723,
      merkmale: ['roter-backstein', 'eckbau', 'dachaufsatz'],
      stories: 5, floorH: 3.4,
      palette: {
        wall: '#ad5836', wall2: '#8f3f30', trim: '#c88c5c', plinth: '#b2aba0',
        frame: '#4c5750', glass: '#2c3d46', roof: '#3d434a', accent: '#333a42'
      },
      extras: { limonaBrick: true, stonePlinth: true }
    },
    {
      id: 'tiefurter_allee_6',
      name: 'Villa',
      adresse: 'Tiefurter Allee 6',
      street: 'Tiefurter Allee',
      hnrs: ['6'],
      osmWayId: 202272561,
      lat: 50.982486, lon: 11.338147,
      merkmale: ['zweifarbige-fassade', 'ziergiebel', 'bogenportal'],
      stories: 2.5, floorH: 3.6,
      palette: {
        wall: '#c9b796', wall2: '#e5d8b8', trim: '#9e4e3a', plinth: '#8f887a',
        frame: '#f0ece0', glass: '#293a47', roof: '#4a525c', accent: '#9e4e3a'
      }
    },
    {
      id: 'washingtonstrasse_53',
      name: 'Wohnhaus',
      adresse: 'Washingtonstraße 53',
      street: 'Washingtonstraße',
      hnrs: ['53'],
      osmWayId: 205260856,
      lat: 50.983178, lon: 11.319093,
      merkmale: ['steinfassade', 'mansarddach', 'rundbogenfenster'],
      stories: 2.5, floorH: 3.7,
      palette: {
        wall: '#7e786c', wall2: '#6e685d', trim: '#d5cdbc', plinth: '#a8a294',
        frame: '#7d4b30', glass: '#263542', roof: '#47505a', accent: '#943f32'
      },
      extras: { brickQuoinsAndVoussoirs: '#943f32' }
    },
    {
      id: 'windischenstrasse_19_21_23',
      name: 'Geschäftshaus',
      adresse: 'Windischenstraße 19/21/23',
      street: 'Windischenstraße',
      hnrs: ['19', '21', '23', '19/21/23', '19-23'],
      osmWayId: 235453469,
      lat: 50.979452, lon: 11.327702,
      merkmale: ['helle-fassade', 'schaufenster', 'dreiecksgiebel'],
      stories: 3, floorH: 3.55,
      palette: {
        wall: '#dfdcd0', wall2: '#a6a090', trim: '#c7c1b0', plinth: '#8f897a',
        frame: '#4a3a2d', glass: '#23313a', roof: '#8d4638', accent: '#9e4b3c'
      },
      extras: { pentRoofBand: '#9e4b3c' }
    }
  ];

  // Fast O(1) OSM way ID lookup
  const WAY_ID_MAP = new Map();
  for (const b of DENKMAL_BUILDINGS) {
    if (b.osmWayId) WAY_ID_MAP.set(b.osmWayId, b);
  }

  function hasTok(spec, tok) {
    return !!(spec && spec.merkmale && spec.merkmale.indexOf(tok) !== -1);
  }

  function hasAnyTok(spec, list) {
    if (!spec || !spec.merkmale) return false;
    for (let i = 0; i < list.length; i++) {
      if (spec.merkmale.indexOf(list[i]) !== -1) return true;
    }
    return false;
  }

  function pointInPoly2D(px, py, outer) {
    let inside = false;
    for (let i = 0, j = outer.length - 1; i < outer.length; j = i++) {
      const xi = outer[i].x, yi = outer[i].y;
      const xj = outer[j].x, yj = outer[j].y;
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / ((yj - yi) || 1e-9) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  // OSM way IDs are verified against the bundled map. Nearby footprints and
  // shared addresses may be annexes or unrelated buildings.
  function matchBuilding(id) {
    if (typeof id !== 'number' && !/^\d+$/.test(String(id))) return null;
    return WAY_ID_MAP.get(Number(id)) || null;
  }

  // ==========================================================================
  // 3. TOKENIZED PROCEDURAL CANVAS2D FACADE & ROOF TEXTURE SYNTHESIZER
  // ==========================================================================
  function hexToRgb(hex) {
    const clean = String(hex || '#cccccc').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function shadeHex(hex, delta) {
    const [r, g, b] = hexToRgb(hex);
    const cl = v => Math.max(0, Math.min(255, Math.round(v + delta)));
    return `rgb(${cl(r)},${cl(g)},${cl(b)})`;
  }

  function drawWallBase(ctx, w, h, spec) {
    const pal = spec.palette;
    const ex = spec.extras || {};
    const isBrick = hasTok(spec, 'roter-backstein') || ex.brickTexture;
    const isStone = hasTok(spec, 'steinfassade') || ex.roughRubble;
    const isTwoTone = hasTok(spec, 'zweifarbige-fassade');
    const isRedWhite = hasTok(spec, 'rot-weisse-fassade');
    const isSmooth = ex.bauhausSmooth || hasTok(spec, 'weisse-fassade') || hasTok(spec, 'graue-fassade');

    // Fill primary wall background
    ctx.fillStyle = pal.wall;
    ctx.fillRect(0, 0, w, h);

    // Two-tone vertical split (e.g. Jakobstraße 18, Tiefurter Allee 6)
    if (isTwoTone) {
      const splitY = Math.round(h * 0.44);
      ctx.fillStyle = pal.wall2 || pal.accent;
      ctx.fillRect(0, 0, w, splitY);
      ctx.fillStyle = pal.wall;
      ctx.fillRect(0, splitY, w, h - splitY);
    }

    // Hauptpost bi-material: red-brown rusticated base & corner piers + pale stone upper infill
    if (ex.postBiMaterial) {
      ctx.fillStyle = pal.wall2;
      ctx.fillRect(0, 0, w, Math.round(h * 0.54));
      ctx.fillStyle = pal.wall;
      ctx.fillRect(0, Math.round(h * 0.54), w, h - Math.round(h * 0.54));
      // Corner red sandstone piers
      ctx.fillRect(0, 0, 44, h);
      ctx.fillRect(w - 44, 0, 44, h);
    }

    // Cranachstraße 3: red sandstone ground story + warm yellow upper plaster
    if (ex.sandstoneGround) {
      const gy = Math.round(h * 0.62);
      ctx.fillStyle = ex.sandstoneGround;
      ctx.fillRect(0, gy, w, h - gy);
    }

    // Windischenstraße 19/21/23: darker stone ground arcade + pale ivory upper stories
    if (ex.pentRoofBand) {
      const gy = Math.round(h * 0.67);
      ctx.fillStyle = pal.wall2;
      ctx.fillRect(0, gy, w, h - gy);
    }

    // Surface material texture
    if (isBrick) {
      const [br, bg, bb] = hexToRgb(pal.wall);
      const rows = 80, cols = 26;
      const rh = h / rows, cw = w / cols;
      // Mortar background
      ctx.fillStyle = shadeHex(pal.wall, 19);
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const jitter = (((r * 17 + c * 11 + 77) % 7) - 3) * 2;
          ctx.fillStyle = `rgb(${Math.max(40, Math.min(240, br + jitter))},${Math.max(20, Math.min(200, bg + jitter * 0.6))},${Math.max(15, Math.min(180, bb + jitter * 0.5))})`;
          ctx.fillRect(c * cw + off + 1, r * rh + 1, cw - 1.8, rh - 1.8);
        }
      }
      // Subtle dark brick decorative horizontal courses on Limona
      if (ex.limonaBrick) {
        ctx.fillStyle = 'rgba(72, 32, 24, 0.45)';
        for (const ry of [0.16, 0.38, 0.62, 0.78]) {
          ctx.fillRect(0, Math.round(h * ry), w, 6);
        }
      }
    } else if (isStone) {
      const [sr, sg, sb] = hexToRgb(pal.wall);
      const rows = 26;
      const rh = h / rows;
      ctx.fillStyle = 'rgba(48,44,38,0.45)';
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) {
        let x = -((r * 23) % 34);
        let idx = 0;
        while (x < w) {
          const bw = 26 + ((r * 13 + idx * 19) % 28);
          const v = ((r * 29 + idx * 17) % 9 - 4) * 7;
          ctx.fillStyle = `rgb(${Math.max(50, Math.min(235, sr + v))},${Math.max(48, Math.min(230, sg + v))},${Math.max(42, Math.min(220, sb + v))})`;
          ctx.fillRect(x + 1, r * rh + 1, bw - 2, rh - 2);
          x += bw;
          idx++;
        }
      }
    } else if (ex.ashlarWall) {
      // Smooth cut stone ashlar courses (Abraham-Lincoln-Str. 1, Hummelstr. 4, Steubenstr. 1)
      const rows = 24;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        ctx.fillStyle = 'rgba(70,62,52,0.16)';
        ctx.fillRect(0, y, w, 1.5);
        const off = (r % 2) * 32;
        for (let x = off; x < w; x += 64) {
          ctx.fillRect(x, y, 1.2, rh);
        }
      }
    } else {
      // Fine architectural plaster grain
      const dots = isSmooth ? 1600 : 4200;
      const amp = isSmooth ? 0.004 : 0.008;
      for (let i = 0; i < dots; i++) {
        const v = ((i * 41) % 26) - 13;
        ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v * amp})` : `rgba(40,32,24,${-v * amp})`;
        ctx.fillRect((i * 89) % w, (i * 157) % h, 2, 2);
      }
    }

    // Gropiusstraße 8: travertine stone striped with terracotta red brick bands + cream attic
    if (ex.stoneBand) {
      const atticH = Math.round(h * 0.19);
      ctx.fillStyle = ex.creamAttic || '#e4e0ce';
      ctx.fillRect(0, 0, w, atticH);
      for (let y = atticH + 14; y < h - 42; y += 30) {
        ctx.fillStyle = ex.stoneBand;
        ctx.fillRect(0, y, w, 9);
        ctx.fillStyle = 'rgba(255,235,215,0.22)';
        ctx.fillRect(0, y + 4, w, 1);
      }
    } else if (ex.creamAttic) {
      ctx.fillStyle = ex.creamAttic;
      ctx.fillRect(0, 0, w, Math.round(h * 0.18));
    }

    // Abraham-Lincoln-Straße 1: bold red-brown sandstone rusticated ground story
    if (isRedWhite) {
      const rustY = Math.round(h * 0.62);
      ctx.fillStyle = pal.wall2;
      ctx.fillRect(0, rustY, w, h - rustY);
      for (let y = rustY; y < h; y += 14) {
        ctx.fillStyle = 'rgba(35,14,12,0.34)';
        ctx.fillRect(0, y, w, 2);
        ctx.fillStyle = 'rgba(255,215,200,0.12)';
        ctx.fillRect(0, y + 2, w, 1.5);
      }
    }
  }

  function drawPlinthAndRustication(ctx, w, h, spec) {
    const pal = spec.palette;
    const ex = spec.extras || {};
    const hasRust = hasTok(spec, 'rustiziertes-erdgeschoss') || ex.groovedLower || ex.postBiMaterial || ex.groundArchArcade;
    const hasSockel = hasTok(spec, 'sockelgeschoss') || ex.stonePlinth || hasTok(spec, 'steinfassade') || hasTok(spec, 'roter-backstein');

    // Rusticated ground story
    if (hasRust) {
      const yStart = Math.round(h * 0.60);
      const yEnd = Math.round(h * 0.90);
      if (hasTok(spec, 'rustiziertes-erdgeschoss')) {
        ctx.fillStyle = pal.wall2 || shadeHex(pal.wall, -14);
        ctx.fillRect(0, yStart, w, yEnd - yStart);
      }
      const step = 14;
      for (let y = yStart; y < yEnd; y += step) {
        ctx.fillStyle = 'rgba(42,36,30,0.28)';
        ctx.fillRect(0, y, w, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(0, y + 2, w, 1);
      }
    }

    // Ground-level basement plinth (sockelgeschoss)
    const plinthH = hasTok(spec, 'sockelgeschoss') ? Math.round(h * 0.14) : (hasSockel ? Math.round(h * 0.10) : Math.round(h * 0.055));
    const py = h - plinthH;
    ctx.fillStyle = pal.plinth || '#928c80';
    ctx.fillRect(0, py, w, plinthH);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, py, w, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.fillRect(0, py + 3, w, 2);

    // Quarry stone coursing & cellar windows in sockelgeschoss
    if (hasSockel) {
      const courseH = Math.max(10, Math.round(plinthH / 3));
      for (let y = py; y < h; y += courseH) {
        ctx.fillStyle = 'rgba(38,34,28,0.26)';
        ctx.fillRect(0, y, w, 1.5);
        for (let x = ((y / courseH) % 2) * 24; x < w; x += 48) {
          ctx.fillRect(x, y, 1.5, courseH);
        }
      }
      if (hasTok(spec, 'sockelgeschoss') || hasTok(spec, 'steinfassade')) {
        for (let i = 0; i < 4; i++) {
          const cx = Math.round((i + 0.5) * (w / 4));
          ctx.fillStyle = '#20262c';
          ctx.beginPath();
          ctx.arc(cx, py + plinthH * 0.62, 11, Math.PI, 0);
          ctx.lineTo(cx + 11, h - 6);
          ctx.lineTo(cx - 11, h - 6);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(220,214,200,0.55)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }
  }

  function drawQuoinsAndTimbering(ctx, w, h, spec) {
    const pal = spec.palette;
    const ex = spec.extras || {};

    // Corner quoins (eckquaderung / eckbau / brickQuoinsAndVoussoirs)
    if (hasTok(spec, 'eckquaderung') || hasTok(spec, 'eckbau') || ex.brickQuoinsAndVoussoirs) {
      const qStep = 18;
      const isAlt = !!ex.brickQuoinsAndVoussoirs;
      const qColA = isAlt ? ex.brickQuoinsAndVoussoirs : (hasTok(spec, 'rot-weisse-fassade') ? pal.wall2 : pal.trim);
      const qColB = isAlt ? pal.trim : shadeHex(qColA, -12);
      for (let r = 0; r * qStep < h - 36; r++) {
        const y = 26 + r * qStep;
        const qw = (r % 2 === 0) ? 28 : 18;
        ctx.fillStyle = (r % 2 === 0) ? qColA : qColB;
        // Left & right seam quoins so edges wrap cleanly across corners
        ctx.fillRect(0, y, qw, qStep - 2);
        ctx.fillRect(w - qw, y, qw, qStep - 2);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(0, y + qStep - 2, qw, 2);
        ctx.fillRect(w - qw, y + qStep - 2, qw, 2);
      }
      // Limona corner pilasters + brick diamond medallions
      if (ex.limonaBrick) {
        ctx.fillStyle = shadeHex(pal.wall, 14);
        ctx.fillRect(0, 18, 22, h - 52);
        ctx.fillRect(w - 22, 18, 22, h - 52);
        ctx.strokeStyle = 'rgba(55,22,16,0.45)';
        ctx.lineWidth = 2;
        for (const dy of [150, 275]) {
          for (const dx of [11, w - 11]) {
            ctx.beginPath();
            ctx.moveTo(dx, dy - 12); ctx.lineTo(dx + 9, dy); ctx.lineTo(dx, dy + 12); ctx.lineTo(dx - 9, dy);
            ctx.closePath(); ctx.stroke();
          }
        }
      }
    }

    // Herderhaus dusty salmon-pink vertical pilasters
    if (ex.pinkPilasters) {
      ctx.fillStyle = ex.pinkPilasters;
      for (const px of [0, Math.round(w * 0.48), w - 22]) {
        ctx.fillRect(px, 16, 22, h - 44);
      }
    }

    // Decorative half-timbering (zierfachwerk — e.g., Berkaer Straße 2)
    if (hasTok(spec, 'zierfachwerk')) {
      const zH = Math.round(h * 0.36);
      ctx.fillStyle = pal.wall2 || '#e6dac0';
      ctx.fillRect(0, 14, w, zH);
      ctx.strokeStyle = pal.accent || '#4b3324';
      ctx.fillStyle = pal.accent || '#4b3324';
      // Horizontal sill & wall plate beams
      ctx.fillRect(0, 14, w, 9);
      ctx.fillRect(0, 14 + Math.round(zH * 0.5), w, 7);
      ctx.fillRect(0, 14 + zH - 8, w, 9);
      // Vertical posts & St. Andrew diagonal braces
      const bay = w / 4;
      ctx.lineWidth = 6;
      for (let i = 0; i <= 4; i++) {
        const x = Math.round(i * bay);
        ctx.fillRect(x - 4, 14, 8, zH);
        if (i < 4) {
          ctx.beginPath();
          ctx.moveTo(x, 18); ctx.lineTo(x + bay, 14 + Math.round(zH * 0.5));
          ctx.moveTo(x + bay, 18); ctx.lineTo(x, 14 + Math.round(zH * 0.5));
          ctx.stroke();
        }
      }
    }
  }

  function drawCornicesAndFriezes(ctx, w, h, spec, storyYs) {
    const pal = spec.palette;
    const ex = spec.extras || {};
    const hasBands = hasAnyTok(spec, ['horizontale-gesimse', 'gesimsbaender', 'symmetrische-front', 'rotbraune-fassade']);
    const hasTopCornice = hasAnyTok(spec, ['dachgesims', 'dachueberstand', 'horizontale-gesimse', 'gesimsbaender', 'dreiecksgiebel', 'mansarddach', 'walmdach']);

    // Top eaves / cornice
    if (hasTopCornice || !hasTok(spec, 'flachdach')) {
      const cH = hasTok(spec, 'dachueberstand') || hasTok(spec, 'dachgesims') || ex.deepEaves ? 24 : 13;
      ctx.fillStyle = ex.eavesColor || (hasTok(spec, 'dachueberstand') ? pal.roof : pal.trim);
      ctx.fillRect(0, 0, w, cH);
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fillRect(0, cH, w, 4);
      // Dentils / timber rafter brackets for dachgesims & dachueberstand
      if (hasTok(spec, 'dachgesims') || hasTok(spec, 'dachueberstand') || ex.deepEaves) {
        ctx.fillStyle = 'rgba(25,18,14,0.34)';
        for (let x = 6; x < w; x += 18) {
          ctx.fillRect(x, cH - 9, 7, 9);
        }
      }
    } else {
      // Modernist Bauhaus flat roof metal coping trim
      ctx.fillStyle = pal.accent || '#5a5e60';
      ctx.fillRect(0, 0, w, 7);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, 7, w, 3);
    }

    // Blue-white checkerboard tile frieze under eaves (Abraham-Lincoln-Straße 23)
    if (ex.checkerFrieze) {
      const fy = 18;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < w / 10; c++) {
          ctx.fillStyle = ((r + c) % 2 === 0) ? ex.checkerFrieze : '#eceae2';
          ctx.fillRect(c * 10, fy + r * 9, 10, 9);
        }
      }
    }

    // Terracotta relief frieze (Carl-August-Allee 9)
    if (ex.terracottaFrieze && storyYs.length >= 2) {
      const fy = storyYs[storyYs.length - 1] - 18;
      ctx.fillStyle = ex.terracottaFrieze;
      ctx.fillRect(0, fy, w, 20);
      ctx.fillStyle = 'rgba(255,215,185,0.22)';
      for (let x = 6; x < w; x += 16) ctx.fillRect(x, fy + 4, 8, 12);
      ctx.fillStyle = 'rgba(40,15,10,0.32)';
      ctx.fillRect(0, fy + 20, w, 3);
    }

    // Red-tile pent-roof band (Windischenstraße 19/21/23)
    if (ex.pentRoofBand) {
      const py = Math.round(h * 0.42);
      ctx.fillStyle = ex.pentRoofBand;
      ctx.fillRect(0, py, w, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      for (let x = 0; x < w; x += 12) ctx.fillRect(x, py, 2, 16);
      ctx.fillRect(0, py + 16, w, 4);
    }

    // Carved dark timber story beam (Friedensgasse 5)
    if (ex.timberBelt && storyYs.length >= 2) {
      const by = storyYs[storyYs.length - 1] - 12;
      ctx.fillStyle = ex.timberBelt;
      ctx.fillRect(0, by, w, 12);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      for (let x = 8; x < w; x += 22) ctx.fillRect(x, by + 6, 10, 6);
    }

    // Horizontal story stringcourses (gesimsbaender / horizontale-gesimse)
    const bandH = hasBands ? 10 : 5;
    for (let i = 1; i < storyYs.length; i++) {
      const y = storyYs[i] - bandH;
      if (hasBands || !hasTok(spec, 'schmuckarme-fassade')) {
        ctx.fillStyle = pal.trim;
        ctx.fillRect(0, y, w, bandH);
        ctx.fillStyle = 'rgba(255,255,255,0.26)';
        ctx.fillRect(0, y, w, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(0, y + bandH, w, 3);
      }
    }
  }

  function drawWindowUnit(ctx, x, y, ww, wh, opts) {
    const {
      shape, frame, glass, trim, hasPediment, hasShutters, shutterCol,
      panesX, panesY, voussoirCol, isGround, isPlacid
    } = opts;

    const archR = shape === 'round' ? ww * 0.5 : (shape === 'segment' ? ww * 0.22 : (shape === 'pointed' ? ww * 0.52 : 0));

    // Louvered wooden shutters flanking the window (fensterlaeden)
    if (hasShutters) {
      const sw = Math.max(12, Math.round(ww * 0.42));
      for (const sx of [x - sw - 3, x + ww + 3]) {
        ctx.fillStyle = shutterCol || '#7e939e';
        ctx.fillRect(sx, y, sw, wh);
        ctx.strokeStyle = 'rgba(25,35,40,0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx + 0.75, y + 0.75, sw - 1.5, wh - 1.5);
        ctx.fillStyle = 'rgba(20,30,38,0.25)';
        for (let ly = y + 6; ly < y + wh - 4; ly += 6) {
          ctx.fillRect(sx + 3, ly, sw - 6, 2);
        }
      }
    }

    // Outer architectural stone/plaster surround
    const pad = isPlacid ? 2 : 6;
    ctx.fillStyle = trim || '#e8e2d4';
    if (shape === 'round') {
      ctx.beginPath();
      ctx.arc(x + ww * 0.5, y + archR, ww * 0.5 + pad, Math.PI, 0);
      ctx.lineTo(x + ww + pad, y + wh + 5);
      ctx.lineTo(x - pad, y + wh + 5);
      ctx.closePath();
      ctx.fill();
      // Alternating red brick & pale stone voussoirs (Washingtonstraße 53)
      if (voussoirCol) {
        const cx = x + ww * 0.5, cy = y + archR;
        const rIn = ww * 0.5, rOut = ww * 0.5 + pad + 5;
        const segs = 9;
        for (let s = 0; s < segs; s++) {
          const a0 = Math.PI + (s / segs) * Math.PI;
          const a1 = Math.PI + ((s + 1) / segs) * Math.PI;
          ctx.fillStyle = (s % 2 === 0) ? voussoirCol : trim;
          ctx.beginPath();
          ctx.arc(cx, cy, rOut, a0, a1);
          ctx.arc(cx, cy, rIn, a1, a0, true);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (shape === 'pointed') {
      ctx.beginPath();
      ctx.moveTo(x - pad, y + wh + 5);
      ctx.lineTo(x - pad, y + archR);
      ctx.quadraticCurveTo(x - pad, y - pad, x + ww * 0.5, y - pad - 6);
      ctx.quadraticCurveTo(x + ww + pad, y - pad, x + ww + pad, y + archR);
      ctx.lineTo(x + ww + pad, y + wh + 5);
      ctx.closePath();
      ctx.fill();
    } else if (shape === 'segment') {
      ctx.beginPath();
      ctx.moveTo(x - pad, y + wh + 5);
      ctx.lineTo(x - pad, y + archR * 0.5);
      ctx.quadraticCurveTo(x + ww * 0.5, y - archR * 0.7 - pad, x + ww + pad, y + archR * 0.5);
      ctx.lineTo(x + ww + pad, y + wh + 5);
      ctx.closePath();
      ctx.fill();
    } else if (!isPlacid) {
      ctx.fillRect(x - pad, y - pad, ww + pad * 2, wh + pad + 5);
    }

    // Window hood / pediment (fensterverdachungen)
    if (hasPediment && !isGround) {
      const py = y - pad - 4;
      ctx.fillStyle = trim || '#e4dcc8';
      ctx.fillRect(x - pad - 7, py - 5, ww + (pad + 7) * 2, 7);
      // Alternating triangular pediment hood
      ctx.beginPath();
      ctx.moveTo(x - pad - 6, py - 5);
      ctx.lineTo(x + ww * 0.5, py - 19);
      ctx.lineTo(x + ww + pad + 6, py - 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Corbel brackets
      ctx.fillStyle = shadeHex(trim || '#d8d0be', -16);
      ctx.fillRect(x - pad - 4, py + 2, 5, 9);
      ctx.fillRect(x + ww + pad - 1, py + 2, 5, 9);
    }

    // Glazed opening clip path
    ctx.save();
    ctx.beginPath();
    if (shape === 'round') {
      ctx.arc(x + ww * 0.5, y + archR, ww * 0.5, Math.PI, 0);
      ctx.lineTo(x + ww, y + wh);
      ctx.lineTo(x, y + wh);
    } else if (shape === 'pointed') {
      ctx.moveTo(x, y + wh);
      ctx.lineTo(x, y + archR);
      ctx.quadraticCurveTo(x, y + 2, x + ww * 0.5, y - 3);
      ctx.quadraticCurveTo(x + ww, y + 2, x + ww, y + archR);
      ctx.lineTo(x + ww, y + wh);
    } else if (shape === 'segment') {
      ctx.moveTo(x, y + wh);
      ctx.lineTo(x, y + archR * 0.5);
      ctx.quadraticCurveTo(x + ww * 0.5, y - archR * 0.55, x + ww, y + archR * 0.5);
      ctx.lineTo(x + ww, y + wh);
    } else {
      ctx.rect(x, y, ww, wh);
    }
    ctx.closePath();
    ctx.clip();

    // Sky reflection gradient on window glass
    const grad = ctx.createLinearGradient(x, y, x, y + wh);
    grad.addColorStop(0, shadeHex(glass || '#2a3c4a', 32));
    grad.addColorStop(0.45, glass || '#2a3c4a');
    grad.addColorStop(1, shadeHex(glass || '#2a3c4a', -16));
    ctx.fillStyle = grad;
    ctx.fillRect(x - 2, y - 8, ww + 4, wh + 10);

    // Subtle interior diagonal glint
    ctx.fillStyle = 'rgba(215, 235, 250, 0.14)';
    ctx.beginPath();
    ctx.moveTo(x + 2, y); ctx.lineTo(x + ww * 0.52, y);
    ctx.lineTo(x + ww * 0.22, y + wh); ctx.lineTo(x + 2, y + wh);
    ctx.closePath(); ctx.fill();

    // Mullions / muntins
    ctx.strokeStyle = frame || '#e8e4da';
    ctx.lineWidth = panesX >= 4 ? 2 : 3;
    for (let px = 1; px < panesX; px++) {
      const mx = x + (ww * px) / panesX;
      ctx.beginPath(); ctx.moveTo(mx, y - 6); ctx.lineTo(mx, y + wh); ctx.stroke();
    }
    for (let py = 1; py < panesY; py++) {
      const my = y + (wh * py) / panesY;
      ctx.beginPath(); ctx.moveTo(x, my); ctx.lineTo(x + ww, my); ctx.stroke();
    }
    // Radial fanlight spokes in arched tops
    if (shape === 'round' && ww >= 34) {
      const cx = x + ww * 0.5, cy = y + archR;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + ww, cy); ctx.stroke();
      for (const a of [Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * archR, cy + Math.sin(a) * archR);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Crisp outer window frame stroke + projecting sill
    ctx.strokeStyle = frame || '#ece8de';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1, shape === 'round' ? y + archR : y + 1, ww - 2, shape === 'round' ? wh - archR - 1 : wh - 2);
    ctx.fillStyle = trim || '#ddd6c5';
    ctx.fillRect(x - pad - 2, y + wh + 1, ww + (pad + 2) * 2, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.fillRect(x - pad - 2, y + wh + 6, ww + (pad + 2) * 2, 3);
  }

  const facadeBays = {
    abraham_lincoln_1: 4,
    abraham_lincoln_23: 3,
    am_horn_61: 3,
    am_palais_1: 4,
    am_schoenblick_4: 3,
    amalienstrasse_6: 3,
    belvederer_allee_3: 5,
    berkaer_strasse_2: 6,
    brauhausgasse_13: 3,
    bruehl_28_28a: 4,
    carl_august_allee_9: 5,
    cranachstrasse_3: 3,
    cranachstrasse_30: 3,
    freiherr_vom_stein_allee_22: 3,
    friedensgasse_5: 3,
    geschwister_scholl_7: 1,
    geschwister_scholl_8: 5,
    goetheplatz_7_8: 8,
    gropiusstrasse_8: 4,
    hegelstrasse_2a: 4,
    herderplatz_5: 4,
    herderplatz_8: 3,
    humboldtstrasse_17: 4,
    hummelstrasse_4: 3,
    jakobstrasse_18: 4,
    karl_liebknecht_5_7_9: 9,
    karlstrasse_5: 6,
    lisztstrasse_28: 3,
    marienstrasse_16: 7,
    marktstrasse_11: 3,
    schopenhauerstrasse_2: 3,
    sophienstiftsplatz_1: 6,
    steubenstrasse_1: 7,
    steubenstrasse_8: 4,
    tiefurter_allee_6: 3,
    washingtonstrasse_53: 5,
    windischenstrasse_19_21_23: 10,
  };
  function drawStoriesAndOpenings(ctx, w, h, spec) {
    const pal = spec.palette;
    const ex = spec.extras || {};
    const numRows = Math.max(1, Math.min(9, Math.round(spec.stories || 3)));
    const topMargin = (hasTok(spec, 'dachueberstand') || hasTok(spec, 'dachgesims') || ex.creamAttic || ex.stoneBand) ? 44 : 26;
    const botMargin = hasTok(spec, 'sockelgeschoss') ? 68 : 40;
    const usableH = h - topMargin - botMargin;
    const rowH = usableH / numRows;
    const storyYs = [];
    for (let r = 0; r < numRows; r++) storyYs.push(Math.round(topMargin + r * rowH));

    // Draw cornices & friezes aligned to exact storyYs
    drawCornicesAndFriezes(ctx, w, h, spec, storyYs);

    // Determine primary window shape & pane subdivision from tokens
    let winShape = 'rect';
    if (hasTok(spec, 'spitzbogenfenster')) winShape = 'pointed';
    else if (hasTok(spec, 'segmentbogenfenster')) winShape = 'segment';
    else if (hasTok(spec, 'rundbogenfenster') || ex.upperArchWindows) winShape = 'round';

    const hasSprossen = hasTok(spec, 'sprossenfenster') || hasTok(spec, 'atelierfenster');
    const hasShutters = hasTok(spec, 'fensterlaeden');
    const hasPediment = hasTok(spec, 'fensterverdachungen');
    const isPlacid = hasTok(spec, 'schmuckarme-fassade');
    const isGrouped = hasTok(spec, 'gruppenfenster');
    const isRibbon = hasTok(spec, 'fensterband');
    const isAtelier = hasTok(spec, 'atelierfenster');
    const isRoundedBay = hasTok(spec, 'gerundete-fensterfront');
    const isSymFront = hasTok(spec, 'symmetrische-front');

    for (let r = 0; r < numRows; r++) {
      const y0 = storyYs[r];
      const isGround = (r === numRows - 1);
      const isTop = (r === 0);

      // SPECIAL GROUND FLOOR TOKENS
      if (isGround && hasTok(spec, 'grossformatiges-tor')) {
        // Geschwister-Scholl-Straße 7: huge double-leaf grey workshop gate + side studio windows
        const gw = 166, gh = Math.min(rowH - 14, 152);
        const gx = Math.round(w * 0.5 - gw * 0.5);
        const gy = Math.round(y0 + rowH - gh);
        // Glazed workshop entry core
        ctx.fillStyle = '#222d38';
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = pal.frame;
        ctx.lineWidth = 4;
        ctx.strokeRect(gx + 2, gy + 2, gw - 4, gh - 4);
        ctx.beginPath();
        ctx.moveTo(gx + gw * 0.5, gy); ctx.lineTo(gx + gw * 0.5, gy + gh);
        ctx.moveTo(gx, gy + gh * 0.45); ctx.lineTo(gx + gw, gy + gh * 0.45);
        ctx.stroke();
        // Open wooden/steel grey-blue double gate wings flanking the opening
        const leafW = 54;
        for (const lx of [gx - leafW - 2, gx + gw + 2]) {
          ctx.fillStyle = ex.gateColor || '#6d757c';
          ctx.fillRect(lx, gy + 2, leafW, gh - 2);
          ctx.strokeStyle = '#474f56';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(lx + 1, gy + 3, leafW - 2, gh - 4);
          // Cross Z-bracing on workshop gate leaf
          ctx.beginPath();
          ctx.moveTo(lx + 4, gy + 10); ctx.lineTo(lx + leafW - 4, gy + gh * 0.5);
          ctx.lineTo(lx + 4, gy + gh - 8);
          ctx.stroke();
        }
        continue;
      }

      if (isGround && hasTok(spec, 'schaufenster')) {
        // Ground-floor commercial shopfronts (Jakobstraße 18, Windischenstraße 19/21/23)
        const bays = 3;
        const bw = (w - 44) / bays;
        const sh = Math.min(rowH - 20, 108);
        const sy = Math.round(y0 + rowH - sh - 4);
        for (let b = 0; b < bays; b++) {
          const sx = Math.round(22 + b * bw + 8);
          const sw = Math.round(bw - 16);
          ctx.fillStyle = pal.frame;
          ctx.fillRect(sx - 4, sy - 6, sw + 8, sh + 10);
          const g = ctx.createLinearGradient(sx, sy, sx, sy + sh);
          g.addColorStop(0, '#3a505e'); g.addColorStop(0.5, '#202d36'); g.addColorStop(1, '#141d24');
          ctx.fillStyle = g;
          ctx.fillRect(sx, sy, sw, sh);
          ctx.strokeStyle = pal.trim;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(sx, sy + sh * 0.24); ctx.lineTo(sx + sw, sy + sh * 0.24);
          if (b === 1) { ctx.moveTo(sx + sw * 0.5, sy); ctx.lineTo(sx + sw * 0.5, sy + sh); }
          ctx.stroke();
        }
        continue;
      }

      if (isGround && (hasTok(spec, 'rundbogenportal') || hasTok(spec, 'bogenportal') || ex.groundArchArcade || ex.groundArchedShops)) {
        const bays = ex.groundArchArcade ? 4 : 3;
        const bw = (w - 56) / bays;
        const wh = Math.min(rowH - 16, 118);
        const wy = Math.round(y0 + rowH - wh - 2);
        for (let b = 0; b < bays; b++) {
          const cx = Math.round(28 + (b + 0.5) * bw);
          const isPortal = !ex.groundArchArcade && (b === 1 || (b === 0 && hasTok(spec, 'bogenportal')));
          const aw = isPortal ? Math.min(82, bw * 0.72) : Math.min(72, bw * 0.68);
          if (isPortal) {
            // Carved stone arched portal + double timber doors
            ctx.fillStyle = pal.accent || pal.trim;
            ctx.beginPath();
            ctx.arc(cx, wy + aw * 0.5, aw * 0.5 + 10, Math.PI, 0);
            ctx.lineTo(cx + aw * 0.5 + 10, wy + wh);
            ctx.lineTo(cx - aw * 0.5 - 10, wy + wh);
            ctx.closePath(); ctx.fill();
            // Dark recessed portal opening
            ctx.fillStyle = '#2d241f';
            ctx.beginPath();
            ctx.arc(cx, wy + aw * 0.5, aw * 0.5, Math.PI, 0);
            ctx.lineTo(cx + aw * 0.5, wy + wh);
            ctx.lineTo(cx - aw * 0.5, wy + wh);
            ctx.closePath(); ctx.fill();
            // Wooden double door leaves below transom
            const doorY = wy + aw * 0.52;
            ctx.fillStyle = ex.archedEntryColor || '#5c3c28';
            ctx.fillRect(cx - aw * 0.44, doorY, aw * 0.88, wy + wh - doorY);
            ctx.strokeStyle = 'rgba(255,240,220,0.35)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(cx, doorY); ctx.lineTo(cx, wy + wh); ctx.stroke();
            // Radial fanlight in arch top
            ctx.strokeStyle = pal.trim;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, wy + aw * 0.5, aw * 0.46, Math.PI, 0);
            ctx.moveTo(cx - aw * 0.46, wy + aw * 0.5); ctx.lineTo(cx + aw * 0.46, wy + aw * 0.5);
            ctx.stroke();
          } else {
            drawWindowUnit(ctx, Math.round(cx - aw * 0.5), wy, Math.round(aw), Math.round(wh - 8), {
              shape: ex.groundArchArcade || ex.groundArchedShops ? 'round' : winShape,
              frame: pal.frame, glass: pal.glass, trim: pal.trim,
              hasPediment: false, hasShutters: false,
              panesX: ex.groundArchArcade ? 4 : 2, panesY: 3, isGround: true, isPlacid
            });
          }
        }
        continue;
      }

      // SPECIAL UPPER FLOOR TOKENS
      if (!isGround && isRibbon) {
        // Geschwister-Scholl-Straße 7: wide continuous horizontal ribbon studio window (fensterband)
        const rx = 22, rw = w - 44;
        const rh = Math.min(rowH - 22, 118);
        const ry = Math.round(y0 + (rowH - rh) * 0.46);
        ctx.fillStyle = '#243242';
        ctx.fillRect(rx - 4, ry - 4, rw + 8, rh + 8);
        const g = ctx.createLinearGradient(rx, ry, rx, ry + rh);
        g.addColorStop(0, '#5a7491'); g.addColorStop(0.55, '#314459'); g.addColorStop(1, '#1e2c3b');
        ctx.fillStyle = g;
        ctx.fillRect(rx, ry, rw, rh);
        // Fine industrial steel mullions
        ctx.strokeStyle = '#1f2830';
        ctx.lineWidth = 3;
        const panes = 10;
        for (let p = 0; p <= panes; p++) {
          const mx = rx + (rw * p) / panes;
          ctx.beginPath(); ctx.moveTo(mx, ry); ctx.lineTo(mx, ry + rh); ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(rx, ry + rh * 0.34); ctx.lineTo(rx + rw, ry + rh * 0.34);
        ctx.moveTo(rx, ry + rh * 0.72); ctx.lineTo(rx + rw, ry + rh * 0.72);
        ctx.stroke();
        continue;
      }

      if (isAtelier) {
        // Geschwister-Scholl-Straße 8: monumental Van-de-Velde Bauhaus atelier studio glazing
        const bays = 3;
        const bw = (w - 36) / bays;
        const aw = Math.round(bw - 18);
        const ah = Math.round(rowH - 18);
        const ay = Math.round(y0 + 10);
        for (let b = 0; b < bays; b++) {
          const ax = Math.round(18 + b * bw + 9);
          drawWindowUnit(ctx, ax, ay, aw, ah, {
            shape: 'rect', frame: pal.trim, glass: pal.glass, trim: pal.trim,
            hasPediment: false, hasShutters: false,
            panesX: 4, panesY: isTop ? 4 : 3, isGround, isPlacid: false
          });
        }
        continue;
      }

      if (isSymFront && !isGround) {
        // Hauptbahnhof: 3 monumental symmetrical arched hall windows + balustrade + station clock
        const bays = 3;
        const bw = (w - 48) / bays;
        const aw = Math.round(bw - 24);
        const ah = Math.round(rowH * 1.12);
        const ay = Math.round(y0 + 6);
        for (let b = 0; b < bays; b++) {
          const ax = Math.round(24 + b * bw + 12);
          drawWindowUnit(ctx, ax, ay, aw, Math.min(ah, Math.round(rowH - 10)), {
            shape: 'round', frame: pal.frame, glass: pal.glass, trim: pal.trim,
            hasPediment: false, hasShutters: false, panesX: 4, panesY: 4, isGround: false, isPlacid: false
          });
        }
        // Center clock dial on middle arched window
        if (ex.hasClock && isTop) {
          const cx = w * 0.5, cy = ay + Math.min(ah, Math.round(rowH - 10)) * 0.74;
          ctx.fillStyle = '#f6f4ec';
          ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#2d343a'; ctx.lineWidth = 3; ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 11);
          ctx.moveTo(cx, cy); ctx.lineTo(cx + 8, cy + 4);
          ctx.stroke();
        }
        continue;
      }

      if (isGrouped) {
        // Marktstraße 11: paired and tripled sandstone-framed window groups (gruppenfenster)
        const groups = [
          { x: 26, count: 2, winW: 44 },
          { x: 164, count: 2, winW: 44 },
          { x: 302, count: 3, winW: 40 }
        ];
        const wh = Math.round(rowH * 0.58);
        const wy = Math.round(y0 + (rowH - wh) * 0.52);
        for (const g of groups) {
          const totalW = g.count * g.winW + (g.count - 1) * 6;
          ctx.fillStyle = pal.trim;
          ctx.fillRect(g.x - 8, wy - 8, totalW + 16, wh + 16);
          for (let k = 0; k < g.count; k++) {
            drawWindowUnit(ctx, g.x + k * (g.winW + 6), wy, g.winW, wh, {
              shape: 'rect', frame: pal.frame, glass: pal.glass, trim: pal.trim,
              hasPediment: false, hasShutters: false, panesX: 2, panesY: 2, isGround, isPlacid: true
            });
          }
        }
        continue;
      }

      if (isRoundedBay) {
        // Abraham-Lincoln-Straße 23: wide curved multi-pane bay window center + flanking windows
        const wh = Math.round(rowH * 0.62);
        const wy = Math.round(y0 + (rowH - wh) * 0.54);
        // Flanking narrow windows
        drawWindowUnit(ctx, 34, wy, 56, wh, {
          shape: 'rect', frame: pal.frame, glass: pal.glass, trim: pal.trim,
          hasPediment: false, hasShutters: false, panesX: 2, panesY: 2, isGround, isPlacid: false
        });
        drawWindowUnit(ctx, w - 90, wy, 56, wh, {
          shape: 'rect', frame: pal.frame, glass: pal.glass, trim: pal.trim,
          hasPediment: false, hasShutters: false, panesX: 2, panesY: 2, isGround, isPlacid: false
        });
        // Wide curved multi-pane bow window (gerundete-fensterfront)
        const bx = 136, bw = 240;
        ctx.fillStyle = pal.trim;
        ctx.fillRect(bx - 10, wy - 8, bw + 20, wh + 18);
        drawWindowUnit(ctx, bx, wy, bw, wh, {
          shape: 'rect', frame: pal.frame, glass: pal.glass, trim: pal.trim,
          hasPediment: false, hasShutters: false, panesX: 5, panesY: 2, isGround, isPlacid: false
        });
        // Curved cornice shadow arc over bay
        ctx.strokeStyle = 'rgba(70,48,22,0.35)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx - 10, wy - 6);
        ctx.quadraticCurveTo(w * 0.5, wy - 16, bx + bw + 10, wy - 6);
        ctx.stroke();
        continue;
      }

      // STANDARD RHYTHMIC BAYS (including bogenloggia side bay, pairedArches, etc.)
      const bays = facadeBays[spec.id] || 4;
      const sidePad = (hasTok(spec, 'eckquaderung') || hasTok(spec, 'eckbau') || ex.postBiMaterial) ? 38 : 24;
      const bw = (w - sidePad * 2) / bays;
      const ww = Math.round(Math.min(bw * (hasShutters ? 0.44 : 0.56), hasTok(spec, 'weisse-fassade') ? 96 : 68));
      const wh = Math.round(rowH * (isTop && ex.creamAttic ? 0.36 : 0.58));
      const wy = Math.round(y0 + (rowH - wh) * (hasPediment ? 0.62 : 0.50));

      for (let b = 0; b < bays; b++) {
        const wx = Math.round(sidePad + b * bw + (bw - ww) * 0.5);
        // Recessed open arched loggia bay on Lisztstraße 28
        if (hasTok(spec, 'bogenloggia') && b === 0) {
          const lw = Math.round(bw * 0.78);
          const lx = Math.round(sidePad + (bw - lw) * 0.5);
          ctx.fillStyle = pal.trim;
          ctx.beginPath();
          ctx.arc(lx + lw * 0.5, wy + lw * 0.44, lw * 0.5 + 6, Math.PI, 0);
          ctx.lineTo(lx + lw + 6, y0 + rowH - 4);
          ctx.lineTo(lx - 6, y0 + rowH - 4);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#333b42';
          ctx.beginPath();
          ctx.arc(lx + lw * 0.5, wy + lw * 0.44, lw * 0.46, Math.PI, 0);
          ctx.lineTo(lx + lw * 0.96, y0 + rowH - 18);
          ctx.lineTo(lx + lw * 0.04, y0 + rowH - 18);
          ctx.closePath(); ctx.fill();
          // Stone balustrade rail at base of loggia
          ctx.fillStyle = pal.trim;
          ctx.fillRect(lx, y0 + rowH - 22, lw, 18);
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          for (let rx = lx + 6; rx < lx + lw - 6; rx += 12) ctx.fillRect(rx, y0 + rowH - 18, 5, 10);
          continue;
        }

        const rowShape = (isTop && ex.creamAttic) ? 'rect' : (isGround && ex.upperArchWindows ? 'rect' : winShape);
        drawWindowUnit(ctx, wx, wy, ww, wh, {
          shape: rowShape,
          frame: pal.frame,
          glass: pal.glass,
          trim: pal.trim,
          hasPediment: hasPediment && !isGround,
          hasShutters: hasShutters && !isGround,
          shutterCol: pal.shutter,
          panesX: hasSprossen ? 3 : 2,
          panesY: hasSprossen ? 3 : 2,
          voussoirCol: ex.brickQuoinsAndVoussoirs,
          isGround,
          isPlacid
        });
      }
    }

    // Oval window motif if building carries ovalfenster token (also modeled in 3D gable!)
    if (hasTok(spec, 'ovalfenster')) {
      const ox = w * 0.5, oy = Math.max(18, topMargin * 0.56);
      ctx.fillStyle = pal.trim;
      ctx.beginPath(); ctx.ellipse(ox, oy, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.glass;
      ctx.beginPath(); ctx.ellipse(ox, oy, 18, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = pal.frame; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox - 18, oy); ctx.lineTo(ox + 18, oy);
      ctx.moveTo(ox, oy - 9.5); ctx.lineTo(ox, oy + 9.5);
      ctx.stroke();
    }
  }

  // Integer texels and a restricted palette keep reveals, joints and frames
  // legible near the wall. Mipmaps handle the same texture at street distance.
  function pixelTexture(THREE, source, height = 144) {
    const canvas = document.createElement('canvas');
    canvas.height = Math.min(height, source.height);
    canvas.width = Math.max(1, Math.round(source.width * canvas.height / source.height));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i=0; i<pixels.data.length; i+=4) {
      for (let c=0; c<3; c++) pixels.data[i+c] = Math.round(pixels.data[i+c]/8)*8;
    }
    ctx.putImageData(pixels, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestMipmapLinearFilter;
    return texture;
  }

  function paintLandmark(ctx, spec, w, h, aspect, side, elevation) {
    const id = spec.id;
    function rect(x,y,width,height,color) {
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(x+width)-Math.round(x),Math.round(y+height)-Math.round(y));
    }
    function opening(cx, y, width, height, arched, divisions, frame, pane) {
      const x=Math.round(cx-width/2), radius=arched ? Math.min(width/2,height*.42) : 0;
      const shape=(offset,color)=>{
        for(let row=offset;row<height-offset;row++) {
          const r=Math.max(0,radius-offset), dy=Math.max(0,radius-row);
          const inset=row<radius ? Math.ceil(r-Math.sqrt(Math.max(0,r*r-dy*dy))) : 0;
          rect(x+offset+inset,y+row,width-2*(offset+inset),1,color);
        }
      };
      shape(0,frame); shape(2,pane);
      if(arched && width>10){
        const spring=y+radius, center=x+width/2;
        for(const slope of [-.78,-.38,0,.38,.78]){
          const reach=Math.max(2,radius-3)/Math.sqrt(1+slope*slope);
          for(let k=1;k<reach;k++)rect(center+k*slope,spring-k,1,1,frame);
        }
      }
      for(let j=1;j<divisions;j++)rect(x+j*width/divisions,y+radius+1,1,height-radius-2,frame);
      rect(x+2,y+Math.max(radius,height*.4),width-4,1,frame);
      rect(x-1,y+height,width+2,1,'#858579');
    }
    if(id==='goetheplatz_7_8') {
      const stone='#ac8172', light='#d0aa93', shadow='#795951';
      rect(0,0,w,h,'#e1d4b8');
      rect(0,68,w,76,stone);
      for(let y=72;y<h;y+=6){
        rect(0,y,w,1,shadow);
        for(let x=(y%12?0:9);x<w;x+=19)rect(x,y+1,1,5,'#9b7468');
      }
      const band=y=>{rect(0,y,w,3,shadow);rect(0,y,w,1,light);};
      band(5);band(68);band(75);band(131);
      if(side){
        for(const cx of [.23,.73]){
          opening(cx*w,24,w*.19,36,true,2,shadow,'#526169');
          opening(cx*w,83,w*.22,39,true,2,shadow,'#4e5c60');
        }
        return true;
      }
      const groups=[[.065,'pair'],[.163,'wing'],[.237,'wing'],[.310,'wing'],[.383,'wing'],
        [.442,'hall'],[.500,'hall'],[.558,'hall'],[.617,'wing'],[.690,'wing'],[.763,'wing'],[.837,'wing'],[.935,'pair']];
      rect(w*.406,0,w*.188,68,stone);
      for(const [x,type] of groups){
        const cx=x*w,ww=w*(type==='pair'?.055:.045);
        if(type==='pair'){
          rect(cx-w*.063,0,w*.126,68,stone);
          for(const d of [-.014,.014])opening(cx+d*w,31,w*.025,30,true,1,shadow,'#525e61');
        }else{
          const hall=type==='hall', y=hall?18:32;
          opening(cx,y,ww,hall?43:29,hall,2,shadow,'#485864');
          if(!hall)for(let k=0;k<8;k++)rect(cx-(k+1)*ww/13,y-10+k,(k+1)*ww/6.5,1,k<6?stone:shadow);
        }
        opening(cx,81,ww,42,true,2,shadow,'#47555a');
        rect(cx-ww*.46,133,ww*.92,7,'#726b60');
      }
      for(const x of [.065,.935]){
        rect((x-.058)*w,8,.116*w,2,light);
        rect((x-.055)*w,14,.11*w,1,shadow);
        for(const offset of [-.04,.04])rect((x+offset)*w,19,2,45,light);
      }
      return true;
    }
    if(id==='karl_liebknecht_5_7_9'){
      rect(0,0,w,h,'#dbc19b');
      const framed=(cx,y,width,height,arch=false)=>{
        rect(cx-width/2-2,y-2,width+4,height+4,'#c6a980');
        opening(cx,y,width,height,arch,2,'#dcd3b9','#576568');
        rect(cx-width/2-1,y+height,width+2,2,'#97816b');
      };
      rect(0,0,w,5,'#846c54');rect(0,71,w,2,'#ac8f71');rect(0,139,w,5,'#a69886');
      if(side){
        for(const x of [.20,.50,.80]){framed(x*w,16,.14*w,43);framed(x*w,90,.14*w,39);}
        return true;
      }
      for(const [lo,hi,count,part] of [[0,.265,9,'wing'],[.265,.365,2,'link'],[.365,.635,7,'center'],[.635,.735,2,'link'],[.735,1,9,'wing']]){
        const pitch=w*(hi-lo)/count;
        if(part!=='wing'){
          for(let y=77;y<139;y+=6)rect(w*lo,y,w*(hi-lo),1,'#baa180');
          if(part==='link'){rect(w*lo,23,w*(hi-lo),24,'#c5ad89');rect(w*lo+3,26,w*(hi-lo)-6,18,'#d7c3a2');}
        }
        for(let i=0;i<count;i++){
          const cx=w*lo+(i+.5)*pitch;
          if(part!=='link')framed(cx,13,pitch*.45,46);
          const door=(part==='wing'&&i===4)||(part==='center'&&i===3);
          framed(cx,82,pitch*(part==='wing'?.45:.60),door?57:46,part!=='wing');
          if(door){rect(cx-pitch*.18,99,pitch*.36,37,'#796f60');rect(cx,99,1,37,'#ab9a80');}
        }
      }
      return true;
    }
    if(id==='am_horn_61') {
      rect(0,0,w,h,'#e6e2d6'); rect(0,0,w,3,'#63645e'); rect(0,3,w,2,'#b8b7ac');
      rect(0,h-4,w,4,'#aaa79d');
      const windows={
        west:[[.19,.095,1],[.49,.17,3],[.695,.09,1]],
        sued:[[.13,.09,1],[.39,.17,2],[.70,.10,1]],
        ost:[[.37,.095,1],[.59,.16,2]],
        nord:[[.18,.075,1],[.36,.135,2],[.68,.083,1]]
      };
      for(const [cx,span,lights] of windows[elevation || 'west']){
        const width=w*span,x=w*cx-width/2, y=h*.18;
        rect(x-2,y-2,width+4,h*.44+4,'#cbc7ba');
        rect(x,y,width,h*.44,'#686d68');
        rect(x+2,y+2,width-4,h*.44-4,cx<.3?'#67766d':'#9ba9a4');
        for(let k=1;k<lights;k++)rect(x+width*k/lights,y+1,2,h*.44-2,'#edeadd');
        rect(x-2,h*.62,width+4,2,'#eeece0');
      }
      if(elevation==='nord'){
        rect(w*.474,h*.17,w*.10,h*.80,'#807e74');
        rect(w*.48,h*.19,w*.085,h*.77,'#aaa896');
        rect(w*.492,h*.22,w*.062,h*.28,'#767f78');
        rect(w*.545,h*.64,2,2,'#4c5049');
      }
      return true;
    }
    if(side || !['steubenstrasse_1','schopenhauerstrasse_2'].includes(id))return false;
    const library=id==='steubenstrasse_1';
    rect(0,0,w,h,library?'#c5bfaa':'#d6cebb');
    for(let y=5;y<h;y+=6){
      rect(0,y,w,1,'#b5b09f');
      if(y>h*.55)for(let x=(y%12?0:7);x<w;x+=15)rect(x,y+1,1,5,'#b9b3a3');
    }
    const band=(y)=>{rect(0,y,w,2,'#8e8d80');rect(0,y-2,w,2,'#e2ddcc');};
    band(4);rect(0,h-6,w,6,'#88897d');
    if(library) {
      band(36);band(81);
      for(let i=0;i<7;i++){
        const step=w/7.4,cx=w/2+(i-3)*step;
        opening(cx,87,step*.73,48,true,4,'#575b4e','#354741');
        opening(cx,46,step*.36,26,true,2,'#6c6d59','#455954');
        for(let joint=0;joint<9;joint++){
          const angle=(joint+1)*Math.PI/10, rx=step*.37, ry=Math.min(rx,48*.42);
          for(let k=1;k<4;k++)rect(cx+Math.cos(angle)*(rx+k),87+ry-Math.sin(angle)*(ry+k),1,1,'#968f7d');
        }
        rect(cx-step*.25,42,step*.50,3,'#e7dfca');
        for(const shift of [-.24,.24])opening(cx+step*shift,9,step*.25,20,false,2,'#585e53','#425655');
      }
      rect(w*.36,73,w*.28,9,'#d7cfbb');
      ctx.fillStyle='#353b33';ctx.font='bold 8px serif';ctx.textAlign='center';ctx.fillText('STADTBÜCHEREI',w/2,80);
    } else {
      const hall=w*Math.min(.46,1.98/aspect);
      for(const s of [-1,1]){
        const span=(w-hall)/2, count=Math.max(2,Math.round(span/20));
        for(let i=0;i<count;i++){
          const cx=w/2+s*(hall/2+span*(i+.5)/count);
          for(const y of [42,102])opening(cx,y,span/count*.53,22,false,2,'#ada899','#53605b');
        }
      }
      const left=(w-hall)/2;
      rect(left,3,hall,h-7,'#c7c1af');
      for(let y=8;y<h-5;y+=6)rect(left,y,hall,1,'#afa99b');
      for(let i=0;i<3;i++){
        const cx=w/2+(i-1)*hall*.285;
        opening(cx,15,hall*.17,65,true,3,'#e7dfcc','#405162');
        opening(cx,102,hall*.10,31,false,2,'#b3b09e','#435051');
      }
      for(const f of [.07,.35,.64,.92])rect(left+hall*f,7,3,77,'#e1dac6');
      band(88);
      rect(w/2-3,73,6,6,'#ebe5ce');rect(w/2,74,1,2,'#44483c');
    }
    return true;
  }

  function createDenkmalFacadeTexture(THREE,spec,maxAnisotropy,options={}) {
    const ratio=options.aspect || 1;
    const c=document.createElement('canvas');
    c.height=144; c.width=Math.max(112,Math.min(1536,Math.round(144*ratio)));
    const ctx=c.getContext('2d');
    if(!paintLandmark(ctx,spec,c.width,c.height,ratio,options.side,options.elevation)){
      const original=document.createElement('canvas');
      original.width=original.height=512;
      const g=original.getContext('2d');
      drawWallBase(g,512,512,spec);
      drawPlinthAndRustication(g,512,512,spec);
      drawQuoinsAndTimbering(g,512,512,spec);
      drawStoriesAndOpenings(g,512,512,spec);
      ctx.drawImage(original,0,0,c.width,c.height);
    }
    const tex=pixelTexture(THREE,c);
    tex.name=options.elevation || (options.side ? 'seitenwand' : 'fassade');
    tex.wrapS=THREE.RepeatWrapping;
    tex.anisotropy=Math.min(4,maxAnisotropy || 1);
    return tex;
  }

  function createDenkmalRoofTexture(THREE, spec, maxAnisotropy) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const pal = spec.palette;
    const roofCol = pal.roof || '#7a4536';
    const isFlat = hasTok(spec, 'flachdach');
    const isSlate = hasTok(spec, 'mansarddach') || (!hasAnyTok(spec, ['rotes-dach', 'rote-dachziegel']) && hexToRgb(roofCol)[0] < 105);

    ctx.fillStyle = roofCol;
    ctx.fillRect(0, 0, 256, 256);

    if (isFlat) {
      // Gravel / bitumen membrane texture
      for (let i = 0; i < 2400; i++) {
        const v = ((i * 37) % 24) - 12;
        ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.008})` : `rgba(0,0,0,${-v * 0.01})`;
        ctx.fillRect((i * 73) % 256, (i * 131) % 256, 2, 2);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      for (let x = 0; x < 256; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
      }
    } else if (isSlate) {
      // Overlapping coursed blue-grey slate shingles
      const rows = 16, cols = 8;
      const rh = 256 / rows, cw = 256 / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const j = ((r * 11 + col * 17) % 7 - 3) * 4;
          ctx.fillStyle = shadeHex(roofCol, j);
          ctx.fillRect(col * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
          ctx.fillStyle = 'rgba(220,235,248,0.11)';
          ctx.fillRect(col * cw + off + 1, r * rh + 1, cw - 2, 2);
        }
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(0, (r + 1) * rh - 1.5, 256, 1.5);
      }
    } else {
      // Terracotta / red-brown clay tile courses
      const rows = 18, cols = 12;
      const rh = 256 / rows, cw = 256 / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const j = ((r * 13 + col * 7) % 7 - 3) * 5;
          ctx.fillStyle = shadeHex(roofCol, j);
          ctx.fillRect(col * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
          ctx.fillStyle = 'rgba(255,205,175,0.15)';
          ctx.fillRect(col * cw + off + 1, r * rh + 1, cw - 2, 2);
        }
        ctx.fillStyle = 'rgba(38,12,8,0.32)';
        ctx.fillRect(0, (r + 1) * rh - 2, 256, 2);
      }
    }

    const tex = pixelTexture(THREE,c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.name='dach';
    tex.repeat.set(3, 3);
    tex.anisotropy = Math.min(8, maxAnisotropy || 4);
    tex.needsUpdate = true;
    return tex;
  }

  function createSignTexture(THREE, text, subText, bgHex, fgHex, maxAnisotropy) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex || '#eae4d4';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 506, 90);
    ctx.fillStyle = fgHex || '#2c2924';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (subText) {
      ctx.font = 'bold 24px Georgia, serif';
      ctx.fillText(text, 256, 36);
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText(subText, 256, 68);
    } else {
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(text, 256, 50);
    }
    const tex = pixelTexture(THREE,c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, maxAnisotropy || 4);
    tex.needsUpdate = true;
    return tex;
  }

  // ==========================================================================
  // 4. POLYGON EXTRUSION & ORIENTED FOOTPRINT HELPERS
  // ==========================================================================
  function signedArea2D(ring) {
    let a = 0;
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length];
      a += p.x * q.y - q.x * p.y;
    }
    return a * 0.5;
  }

  function cleanRing(ring) {
    const points = ring.filter((p,i) => {
      const prev = ring[(i+ring.length-1)%ring.length];
      return Math.hypot(p.x-prev.x,p.y-prev.y)>0.02;
    });
    return points.filter((p,i) => {
      const a = points[(i+points.length-1)%points.length], b = points[(i+1)%points.length];
      const ux = p.x-a.x, uy = p.y-a.y, vx = b.x-p.x, vy = b.y-p.y;
      return ux*vx+uy*vy<=0 || Math.abs(ux*vy-uy*vx)>1e-8*Math.hypot(b.x-a.x,b.y-a.y);
    });
  }

  function buildPolygonWallsGeo(THREE,outer,holes,yBottom,yTop,tileW,frontage,additionalFaces=[]) {
    const panels = [[],[],[],...additionalFaces.map(()=>[])];
    const pos = [], normals = [], uvs = [];
    const geometry = new THREE.BufferGeometry();
    function addPanel(ax,ay,bx,by,u,material,u0=0) {
      const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
      if (len<0.02) return;
      panels[material].push({ax,ay,bx,by,u,u0});
    }
    function writePanel({ax,ay,bx,by,u,u0}) {
      const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
      pos.push(ax,yBottom,-ay,bx,yBottom,-by,bx,yTop,-by,
        ax,yBottom,-ay,bx,yTop,-by,ax,yTop,-ay);
      for (let j=0;j<6;j++) normals.push(dy/len,0,dx/len);
      uvs.push(u0,0,u,0,u,1,u0,0,u,1,u0,1);
    }
    for (const [idx,raw] of [outer,...holes].entries()) {
      const ring = cleanRing(raw);
      if (ring.length<3) continue;
      if ((signedArea2D(ring)>0)!==(idx===0)) ring.reverse();
      for (let i=0;i<ring.length;i++) {
        const a = ring[i], b = ring[(i+1)%ring.length];
        const len = Math.hypot(b.x-a.x,b.y-a.y);
        const sideIndex=idx===0 ? additionalFaces.findIndex(f=>f?.members?.has(a)) : -1;
        if(sideIndex>=0){
          const [u0,u1]=additionalFaces[sideIndex].members.get(a);
          addPanel(a.x,a.y,b.x,b.y,u1,3+sideIndex,u0);
          continue;
        }
        const repeats = Math.max(1,Math.round(len/tileW));
        const span = idx===0 && frontage?.members?.get(a);
        const isFront = !!span || (idx===0 && a===frontage?.a && b===frontage.b);
        addPanel(a.x,a.y,b.x,b.y,isFront ? (span ? span[1] : 1) : repeats,isFront ? 2 : len<3.2 ? 1 : 0,span ? span[0] : 0);
      }
    }
    panels.forEach((batch, material) => {
      if (!batch.length) return;
      geometry.addGroup(pos.length/3,batch.length*6,material);
      batch.forEach(writePanel);
    });
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    return geometry;
  }

  function makeFlatPolygonCap(THREE, outer, holes, y, thickness) {
    const shape = new THREE.Shape(outer.map(p => new THREE.Vector2(p.x, p.y)));
    if (holes && holes.length) {
      shape.holes = holes.map(h => new THREE.Path(h.map(p => new THREE.Vector2(p.x, p.y))));
    }
    const geo = thickness > 0.01
      ? new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false })
      : new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, y, 0);
    // Normalize top UVs to world meters (~8m repeat)
    const P = geo.attributes.position;
    const U = geo.attributes.uv;
    if (P && U) {
      for (let i = 0; i < P.count; i++) {
        U.setXY(i, P.getX(i) / 10, P.getZ(i) / 10);
      }
    }
    return geo;
  }

  function getFootprintEdges(outer) {
    const ring = signedArea2D(outer)>0 ? outer : outer.slice().reverse();
    return ring.map((a,i) => {
      const b = ring[(i+1)%ring.length];
      return {a,b,len:Math.hypot(b.x-a.x,b.y-a.y)};
    }).sort((a,b) => b.len-a.len);
  }

  // OSM often splits one street elevation at shallow setbacks. Keep every
  // survey vertex, but use continuous UVs over its contiguous frontage.
  function joinFrontage(outer, edge, isOpen) {
    if (!edge) return null;
    const ring=cleanRing(outer);
    if (signedArea2D(ring)<0) ring.reverse();
    const start=ring.indexOf(edge.a), count=ring.length;
    const ux=(edge.b.x-edge.a.x)/edge.len, uy=(edge.b.y-edge.a.y)/edge.len;
    const along=p=>(p.x-edge.a.x)*ux+(p.y-edge.a.y)*uy;
    const lateral=p=>(p.x-edge.a.x)*uy-(p.y-edge.a.y)*ux;
    const members=new Map();
    function include(i) {
      const a=ring[i], b=ring[(i+1)%count], len=Math.hypot(b.x-a.x,b.y-a.y);
      if (members.has(a) || along(b)-along(a)<0.975*len ||
          Math.max(Math.abs(lateral(a)),Math.abs(lateral(b)))>0.42) return false;
      if (isOpen && ![0.2,0.5,0.8].every(t => isOpen(a.x+(b.x-a.x)*t+uy,
          a.y+(b.y-a.y)*t-ux))) return false;
      members.set(a,[along(a),along(b)]);
      return true;
    }
    members.set(edge.a,[0,edge.len]);
    for (const step of [-1,1]) {
      for (let j=1;j<count;j++) if (!include((start+count+step*j)%count)) break;
    }
    const spans=Array.from(members.values());
    const lo=Math.min(...spans.map(s=>s[0])), hi=Math.max(...spans.map(s=>s[1]));
    for (const span of spans) {span[0]=(span[0]-lo)/(hi-lo);span[1]=(span[1]-lo)/(hi-lo);}
    return {a:{x:edge.a.x+ux*lo,y:edge.a.y+uy*lo},b:{x:edge.a.x+ux*hi,y:edge.a.y+uy*hi},len:hi-lo,members};
  }

  // The station forecourt is south of the tracks. Its frontage steps
  // back several times; every south-facing bay shares one elevation.
  function easternStreetElevation(edges) {
    const east=edges.filter(({a,b,len})=>len>1 && (b.y-a.y)/len>.92);
    if(!east.length)return null;
    const axis=east[0], dx=(axis.b.x-axis.a.x)/axis.len,dy=(axis.b.y-axis.a.y)/axis.len;
    const along=p=>dx*p.x+dy*p.y, across=p=>dy*p.x-dx*p.y;
    const outer=Math.max(...east.map(e=>across(e.a)));
    const faces=east.filter(e=>outer-across(e.a)<2.7 && outer-across(e.b)<2.7);
    if(!faces.length)return null;
    const min=Math.min(...faces.map(e=>along(e.a))), max=Math.max(...faces.map(e=>along(e.b)));
    const point=u=>({x:u*dx+outer*dy,y:u*dy-outer*dx});
    const members=new Map(faces.map(e=>[e.a,[(along(e.a)-min)/(max-min),(along(e.b)-min)/(max-min)]]));
    return {a:point(min),b:point(max),len:max-min,members};
  }

  function stationForecourt(edges, isOpen) {
    const south=edges.filter(({a,b,len})=>len>1.5 && (b.x-a.x)/len>0.95);
    if (!south.length) return null;
    const minY=Math.min(...south.map(({a,b})=>(a.y+b.y)/2));
    const bays=south.filter(({a,b})=>(a.y+b.y)/2<minY+5.25 &&
      isOpen((a.x+b.x)/2,(a.y+b.y)/2-0.65));
    if (!bays.length) return null;
    const anchor=bays[0], dx=(anchor.b.x-anchor.a.x)/anchor.len, dy=(anchor.b.y-anchor.a.y)/anchor.len;
    const station=p=>p.x*dx+p.y*dy;
    const lo=Math.min(...bays.map(e=>station(e.a))), hi=Math.max(...bays.map(e=>station(e.b)));
    const offset=Math.min(...bays.flatMap(e=>[e.a,e.b].map(p=>p.y*dx-p.x*dy)));
    const point=u=>({x:u*dx-offset*dy,y:u*dy+offset*dx});
    const members=new Map(bays.map(e=>[e.a,[(station(e.a)-lo)/(hi-lo),(station(e.b)-lo)/(hi-lo)]]));
    return {a:point(lo),b:point(hi),len:hi-lo,members};
  }

  function computeOrient(outer, edge) {
    const angle = Math.atan2(edge.b.y-edge.a.y,edge.b.x-edge.a.x);
    const ca = Math.cos(-angle), sa = Math.sin(-angle);
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (const p of outer) {
      const u = p.x*ca-p.y*sa, v = p.x*sa+p.y*ca;
      minU = Math.min(minU,u); maxU = Math.max(maxU,u);
      minV = Math.min(minV,v); maxV = Math.max(maxV,v);
    }
    const cu = (minU+maxU)*0.5, cv = (minV+maxV)*0.5;
    return {
      cx:cu*ca+cv*sa, cz:cu*sa-cv*ca, angle,
      spanU:Math.max(1,maxU-minU), spanV:Math.max(1,maxV-minV)
    };
  }

  function chooseFrontage(edges, isOpen, roadDistance) {
    let best = null, bestScore = -Infinity;
    for (const edge of edges) {
      if (edge.len<3.2) break;
      const {a,b,len} = edge;
      const dx = (b.x-a.x)/len, dy = (b.y-a.y)/len;
      const samples = [0.18,0.34,0.5,0.66,0.82].map(t => [a.x+t*(b.x-a.x),a.y+t*(b.y-a.y)]);
      const clear = samples.every(([x,y]) => [0.25,0.9,1.8].every(d => isOpen(x+dy*d,y-dx*d)));
      if (!clear) continue;
      const [x,y] = samples[2];
      const distance = roadDistance?.(x,y);
      const score = len - (Number.isFinite(distance) ? distance*2 : 0);
      if (score>bestScore) { best = edge; bestScore = score; }
    }
    return best;
  }

  // ==========================================================================
  // 5. 3D TOKENIZED ROOF & ARCHITECTURAL ACCENT BUILDER
  // ==========================================================================
  function distanceToRing(x, y, ring) {
    let best = Infinity;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const dx = b.x - a.x, dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, ((x-a.x)*dx + (y-a.y)*dy)/len2)) : 0;
      best = Math.min(best, Math.hypot(x-a.x-t*dx, y-a.y-t*dy));
    }
    return best;
  }

  function buildPitchedRoof(THREE, outer, holes, heightAt, toLocal) {
    const contour = outer.map(p => new THREE.Vector2(p.x, p.y));
    const cutouts = holes.map(ring => ring.map(p => new THREE.Vector2(p.x, p.y)));
    const faces = THREE.ShapeUtils.triangulateShape(contour, cutouts);
    const points = contour.concat(...cutouts);
    const box = new THREE.Box2().setFromPoints(contour);
    const divisions = Math.max(2, Math.min(14, Math.ceil(box.getSize(new THREE.Vector2()).length() / 4)));
    const pos = [], uv = [];
    function point(a, b, c, i, j) {
      const u = i / divisions, v = j / divisions;
      return [a.x + (b.x-a.x)*u + (c.x-a.x)*v, a.y + (b.y-a.y)*u + (c.y-a.y)*v];
    }
    function append(p) {
      pos.push(p[0], heightAt(p[0], p[1]), -p[1]);
      const [u,v] = toLocal(p[0], p[1]);
      uv.push(u/8, v/8);
    }
    for (const [ia,ib,ic] of faces) {
      const a = points[ia], b = points[ib], c = points[ic];
      for (let i = 0; i < divisions; i++) {
        for (let j = 0; j < divisions-i; j++) {
          const p = point(a,b,c,i,j), q = point(a,b,c,i+1,j), r = point(a,b,c,i,j+1);
          append(p); append(q); append(r);
          if (i+j < divisions-1) {
            append(q); append(point(a,b,c,i+1,j+1)); append(r);
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function buildTokenizedRoofsAndAccents(THREE, group, spec, outer, holes, orient, baseY, height, mats, regGeo, frontage) {
    const ex = spec.extras || {};
    const eaveY = baseY + height;
    const hu = orient.spanU / 2, hv = orient.spanV / 2;
    const flat = hasAnyTok(spec, ['flachdach', 'kubischer-baukoerper', 'dachaufsatz']);
    const mansard = hasTok(spec, 'mansarddach');
    const halfHip = hasTok(spec, 'krueppelwalmdach');
    const hip = hasAnyTok(spec, ['walmdach', 'symmetrische-front']);
    const ridge = flat ? 0 : Math.min(mansard ? 3.8 : 4.8, Math.max(2.2, Math.min(hu,hv) * 0.50));
    const ca = Math.cos(orient.angle), sa = Math.sin(orient.angle);
    const toLocal = (x,y) => {
      const dx = x-orient.cx, dy = y+orient.cz;
      return [dx*ca+dy*sa, -dx*sa+dy*ca];
    };
    const rings = [outer, ...holes];
    const clearance = (x,y) => Math.min(...rings.map(ring => distanceToRing(x,y,ring)));
    const contains = (x,y) => pointInPoly2D(x,y,outer) && !holes.some(ring => pointInPoly2D(x,y,ring));
    function roofY(x,y) {
      const [u,v] = toLocal(x,y);
      const side = Math.max(0, 1-Math.abs(v)/hv);
      const end = Math.max(0, 1-Math.abs(u)/hu);
      const endFactor = hip ? 2.2 : halfHip ? 3.6 : 5;
      const shape = Math.max(0, Math.min(1, side, end*endFactor, clearance(x,y)/Math.max(1,hv*0.68)));
      const profile = mansard && shape > 0 ? Math.min(1, shape*0.65 + Math.min(shape*3.1, 0.35)) : shape;
      return eaveY+0.12+ridge*profile;
    }
    function mesh(parent, geo, mat, x=0, y=0, z=0) {
      const m = new THREE.Mesh(regGeo(geo),mat);
      m.position.set(x,y,z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    const box = (parent, w,h,d, mat, x,y,z) => mesh(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
    if (!flat) {
      mesh(group,buildPolygonWallsGeo(THREE,outer,holes,eaveY-0.09,eaveY+0.12,12),mats.trim);
    }
    const roof = mesh(group,flat
      ? makeFlatPolygonCap(THREE,outer,holes,eaveY-0.09,0.21)
      : buildPitchedRoof(THREE,outer,holes,roofY,toLocal),flat ? [mats.roof,mats.trim] : mats.roof);
    roof.name = 'DenkmalRoof';

    const supported = (x,y,w,d) => [-1,0,1].every(ix => [-1,0,1].every(iz => contains(
      x+ix*w*0.5*ca-iz*d*0.5*sa,y+ix*w*0.5*sa+iz*d*0.5*ca)));
    if (hasAnyTok(spec, ['erhoehter-mittelbau','dachaufsatz','turmaufsatz'])) {
      const isTower = hasTok(spec,'turmaufsatz');
      const isPavilion = hasTok(spec,'dachaufsatz');
      const horn = spec.id === "am_horn_61";
      let w = horn ? Math.min(hu*0.90,hv*0.90) : isTower ? 2.8 : Math.min(hu, isPavilion ? 14 : 7.6);
      let d = horn ? w : isTower ? 2.8 : Math.min(hv, isPavilion ? 10 : 7.6);
      const cx = orient.cx, cy = -orient.cz;
      while (w>1.3 && d>1.3 && !supported(cx,cy,w+0.35,d+0.35)) { w *= 0.8; d *= 0.8; }
      if (w>1.3 && d>1.3) {
        const rt = new THREE.Group();
        rt.name = 'SupportedRoofDetail';
        rt.position.set(cx,roofY(cx,cy)-0.25,-cy);
        rt.rotation.y = orient.angle;
        group.add(rt);
        const h = horn ? 1.95 : isTower ? 2.4 : isPavilion ? 3.6 : 2.3;
        box(rt,w,h,d,isPavilion?mats.glass:mats.wallSolid,0,h/2,0);
        if (isTower) {
          mesh(rt,new THREE.ConeGeometry(w*0.58,2.7,8),mats.roof,0,h+1.35,0);
        } else {
          box(rt,w+0.32,0.22,d+0.32,mats.roof,0,h+0.09,0);
          if (!isPavilion) {
            for (const side of [-1,1]) {
              box(rt,w*0.78,0.7,0.08,mats.glass,0,h*0.65,side*(d/2+0.025));
              box(rt,0.08,0.7,d*0.78,mats.glass,side*(w/2+0.025),h*0.65,0);
              for (const along of (spec.id === "am_horn_61" ? [-0.13,0.13] : [-0.24,0,0.24])) {
                box(rt,0.065,0.74,0.10,mats.trim,w*along,h*0.65,side*(d/2+0.055));
                box(rt,0.10,0.74,0.065,mats.trim,side*(w/2+0.055),h*0.65,d*along);
              }
            }
          }
        }
      }
    }

    // Orient every facade detail on the same real wall as its texture.
    if (frontage && spec.id === 'schopenhauerstrasse_2') {
      // Raised entrance hall and four sloping roof planes, nested inside the
      // station footprint. The lateral wings retain their lower eave.
      const {a,b,len}=frontage, dx=(b.x-a.x)/len, dy=(b.y-a.y)/len;
      const width=Math.min(len*0.46,height*1.98);
      const project=(u,v)=>[a.x+dx*(len/2+u)-dy*v,a.y+dy*(len/2+u)+dx*v];
      let depth=Math.min(11,orient.spanV*0.72);
      const corners=()=>[[-width/2,3.8],[width/2,3.8],[width/2,depth],[-width/2,depth]];
      while(depth>5 && !corners().every(([u,v])=>contains(...project(u,v)))) depth-=0.5;
      if(depth>5) {
        const roofBase=eaveY+0.65;
        const verts=[],uv=[];
        function triangle(a,b,c) {
          for(const [u,v,h] of [a,b,c]) {
            const [x,y]=project(u,v);verts.push(x,h,-y);uv.push(u/6,v/6);
          }
        }
        const ring=corners().map(([u,v])=>[u,v,roofBase]);
        const ridgeY=roofBase+Math.min(6.6,depth*0.64);
        const left=[-width*0.26,(depth+3.8)/2,ridgeY],right=[width*0.26,(depth+3.8)/2,ridgeY];
        triangle(ring[0],ring[1],right);triangle(ring[0],right,left);
        triangle(ring[1],ring[2],right);triangle(ring[2],ring[3],left);
        triangle(ring[2],left,right);triangle(ring[3],ring[0],left);
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
        geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
        mesh(group,geo,mats.roof).name='Empfangshalle_Walmdach';
        const rim=corners().map(([u,v])=>{const [x,y]=project(u,v);return {x,y};});
        mesh(group,buildPolygonWallsGeo(THREE,rim,[],eaveY,roofBase,8),mats.wallSolid);
      }
    }
    if (!frontage) return Math.max(0,new THREE.Box3().setFromObject(group).max.y-eaveY);
    const {a,b,len} = frontage;
    const angle = Math.atan2(b.y-a.y,b.x-a.x);
    const front = new THREE.Group();
    front.name = 'DenkmalFrontage';
    front.position.set((a.x+b.x)/2,eaveY,-(a.y+b.y)/2);
    front.rotation.y = angle;
    group.add(front);
    const wallWidth = len;
    function pediment(w,h,d,x,y,z,material=mats.trim) {
      const shape = new THREE.Shape();
      shape.moveTo(-w/2,0); shape.lineTo(w/2,0); shape.lineTo(0,h); shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
      geo.translate(0,0,-d/2);
      mesh(front,geo,material,x,y,z);
    }

    if(spec.id==='goetheplatz_7_8'){
      const L=wallWidth, portico=L*.204;
      box(front,L,.22,.38,mats.trim,0,.03,.10);
      for(const x of [-.442,.442]){
        box(front,L*.117,1.22,2.1,mats.trim,L*x,.60,-.94);
        box(front,L*.121,.15,2.18,mats.wallSolid,L*x,1.27,-.94);
      }
      box(front,portico,.44,.74,mats.trim,0,.03,.29);
      pediment(portico,1.52,.62,0,.24,.31);
      for(const u of [-.095,-.031,.031,.095]){
        const x=L*u;
        mesh(front,new THREE.CylinderGeometry(.20,.25,height*.43,12),mats.trim,x,-height*.255,.30);
        box(front,.60,.21,.65,mats.wallSolid,x,-height*.04,.28);
      }
      box(front,portico*.45,.95,.50,mats.trim,0,1.95,-.16);
      mesh(front,new THREE.CircleGeometry(.48,24),mats.plinth,0,2.09,.12);
      mesh(front,new THREE.CircleGeometry(.40,24),mats.wallSolid,0,2.09,.14);
      box(front,.055,.26,.04,mats.glass,0,2.18,.18);
      const hand=box(front,.24,.055,.04,mats.glass,.08,2.12,.18);hand.rotation.z=.45;
      const landing=portico*.34, rise=.94;
      box(front,landing,rise,1.35,mats.plinth,0,-height+rise*.5,.71);
      box(front,landing+.14,.12,.17,mats.trim,0,-height+rise+.64,1.30);
      for(let i=0;i<=6;i++)box(front,.09,.59,.13,mats.wallSolid,landing*(i/6-.5),-height+rise+.31,1.30);
      for(const side of [-1,1])for(let i=0;i<6;i++){
        const stepH=rise*(6-i)/7;
        box(front,.32,stepH,1.33,mats.plinth,side*(landing*.5+.16+i*.32),-height+stepH*.5,.71);
      }
      for(const y of [-height*.49,-height*.51]){
        box(front,L,.12,.27,mats.trim,0,y,.10);
      }
      return Math.max(0,new THREE.Box3().setFromObject(group).max.y-eaveY);
    }
    if(spec.id==='karl_liebknecht_5_7_9'){
      const L=wallWidth;
      // The centre block has one more floor than the mansarded wing ranges.
      const W=L*.27,D=Math.min(11,L*.14),H=3.0;
      box(front,W,H,D,mats.wallSolid,0,H/2,-D/2-.24);
      for(let i=0;i<7;i++){
        const x=W*((i+.5)/7-.5);
        box(front,1.14,1.93,.11,mats.trim,x,1.55,-.16);
        box(front,.96,1.70,.12,mats.glass,x,1.55,-.10);
        box(front,.055,1.70,.13,mats.trim,x,1.55,-.05);
        box(front,.96,.06,.13,mats.trim,x,1.85,-.05);
      }
      box(front,W+.28,.19,D+.22,mats.trim,0,H,-D/2-.24);
      // Four roof planes meet on a longitudinal ridge.
      const corners=[[-W/2,H+.09,-.10],[W/2,H+.09,-.10],[W/2,H+.09,-D-.36],[-W/2,H+.09,-D-.36]];
      const r0=[-W*.34,H+2.6,-D/2],r1=[W*.34,H+2.6,-D/2];
      const verts=[],uv=[];
      for(const tri of [[corners[0],corners[1],r1],[corners[0],r1,r0],[corners[1],corners[2],r1],[corners[2],corners[3],r0],[corners[2],r0,r1],[corners[3],corners[0],r0]]){
        for(const [x,y,z] of tri){verts.push(x,y,z);uv.push(x/8,z/8);}
      }
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();mesh(front,geo,mats.roof);
      pediment(W*.52,1.62,.65,0,H+.05,-.10);
      const dx=Math.cos(angle), dy=Math.sin(angle);
      roof.updateMatrixWorld(true);
      const roofRay = new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
      const project=(x,z)=>[front.position.x+x*dx+z*dy,-front.position.z+x*dy-z*dx];
      function supportingSetback(x) {
        for(let distance=0.95;distance<=3.35;distance+=0.2) {
          if([-0.70,0.70].every(side=>[distance-0.77,distance+0.77].every(d=>
            contains(...project(x+side,-d))))) return distance;
        }
        return null;
      }
      for(const lo of [0,.735]){
        for(let i=0;i<9;i++){
          const x=L*(lo+.265*(i+.5)/9-.5);
          const setback=supportingSetback(x);
          if(setback===null) continue;
          function roofSurface(u,v) {
            const [wx,wy]=project(u,v);
            roofRay.ray.origin.set(wx,eaveY+ridge+1,-wy);
            return roofRay.intersectObject(roof)[0]?.point.y ?? roofY(wx,wy);
          }
          const y=roofSurface(x,-setback)-eaveY-.29;
          const bottom=Math.min(y,...[-.59,.59].flatMap(side=>[-.70,.70].map(depth=>
            roofSurface(x+side,-setback+depth)-eaveY-.06)));
          const bodyHeight=y+1.48-bottom;
          box(front,1.18,bodyHeight,1.40,mats.wallSolid,x,bottom+bodyHeight/2,-setback).name='Bertuchhaus_Dormer';
          box(front,.80,1.05,.05,mats.glass,x,y+.71,-setback+.72);
          box(front,.06,1.04,.06,mats.trim,x,y+.71,-setback+.75);
          pediment(1.38,.36,1.54,x,y+1.48,-setback,mats.roof);
        }
      }
      return Math.max(0,new THREE.Box3().setFromObject(group).max.y-eaveY);
    }

    if(spec.id === 'schopenhauerstrasse_2'){
      const width=Math.min(wallWidth*.23,height*1.05);
      box(front,width,.15,1.35,mats.plinth,0,-height*.64,.7);
    }
    if(spec.id === 'am_horn_61'){
      const northFace=joinFrontage(outer,getFootprintEdges(outer).find(({a,b,len})=>(a.x-b.x)/len>.85));
      if(northFace){
        const {a,b,len}=northFace, dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
        const entry=new THREE.Group();
        entry.rotation.y=Math.atan2(dy,dx);
        entry.position.set(a.x+.522*len*dx,baseY,-a.y-.522*len*dy);
        group.add(entry);
        box(entry,1.9,.14,.95,mats.plinth,0,.07,.45);
        box(entry,1.76,.14,.68,mats.plinth,0,.21,.33);
      }
      box(front,.075,height-.2,.09,mats.plinth,wallWidth*.27,-height*.5,.06);
      box(front,.43,1.0,.48,mats.wallSolid,-wallWidth*.31,.47,-2.5);
      box(front,.48,.10,.53,mats.roof,-wallWidth*.31,.98,-2.5);
    }
    if(spec.id === 'steubenstrasse_1'){
      const width=wallWidth*.20, x=wallWidth*.37;
      box(front,width,.15,1.42,mats.dormerSlate,x,-height+2.9,.72);
      for(const side of [-1,1])box(front,.085,2.9,.085,mats.dormerSlate,x+side*(width/2-.14),-height+1.45,1.32);
    }
    if (wallWidth > 5 && hasAnyTok(spec,['dachgesims','dachueberstand','gesimsbaender','horizontale-gesimse'])) {
      box(front,wallWidth,0.17,0.38,mats.trim,0,-0.10,0.08);
      box(front,wallWidth,0.09,0.24,mats.wallSolid,0,-0.23,0.05);
    }
    if (spec.id === 'freiherr_vom_stein_allee_22' && wallWidth>6) {
      const w=Math.min(wallWidth*0.34,6.6),h=w*0.59,x=-wallWidth*0.18;
      pediment(w,h,0.64,x,0,-0.23);
      const inset=new THREE.Shape();
      inset.moveTo(-w*0.42,0);inset.lineTo(w*0.42,0);inset.lineTo(0,h*0.86);inset.closePath();
      mesh(front,new THREE.ShapeGeometry(inset),mats.wallSolid,x,0.04,0.10);
    }
    const hasGable = hasAnyTok(spec,['dreiecksgiebel','giebel','spitzgiebel','geschweifter-giebel','ziergiebel','zwerchhaus']);
    if (wallWidth>=4 && ((hasGable && !['belvederer_allee_3','freiherr_vom_stein_allee_22'].includes(spec.id)) || hasTok(spec,'mittelrisalit'))) {
      const w = Math.min(wallWidth*0.64,hasTok(spec,'mittelrisalit') ? 10 : 6.2);
      const h = hasTok(spec,'spitzgiebel') ? 3.6 : Math.min(2.8,w*0.39);
      if (hasTok(spec,'mittelrisalit')) {
        // Narrow engaged piers leave the stonework and upper openings visible.
        box(front,w,0.22,0.56,mats.trim,0,-0.11,0.21);
        for (const offset of [-0.47,0.47]) {
          mesh(front,new THREE.CylinderGeometry(0.23,0.28,height*0.52,8),mats.trim,w*offset,-height*0.26,0.11);
        }
      } else if (hasTok(spec,'zwerchhaus')) {
        box(front,w,1.35,1.65,mats.wallSolid,0,0.68,-0.7);
      }
      const y = hasTok(spec,'zwerchhaus') ? 1.34 : 0;
      pediment(w,h,1.1,0,y,-0.4);
      if (hasTok(spec,'ovalfenster')) {
        const oval = mesh(front,new THREE.CircleGeometry(Math.min(0.48,w*0.11),18),mats.glass,0,y+h*0.41,0.16);
        oval.scale.x = 1.3;
      }
    }

    if (!flat && wallWidth>=6 && (hasAnyTok(spec,['gauben','giebelgauben']) || ex.hasDormers)) {
      const library = spec.id==='steubenstrasse_1';
      const count = library ? 5 : Math.min(4,Math.max(2,Math.floor(wallWidth/6)));
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const wx = front.position.x, wy = -front.position.z;
      const setback = 1.2;
      for (let i=0;i<count;i++) {
        const x = wallWidth*0.67*((i+0.5)/count-0.5);
        const onRoof = (u,v) => [wx+u*cos-v*sin,wy+u*sin+v*cos];
        if (![-0.85,0.85].every(dx => [0.4,2.6].every(d => contains(...onRoof(x+dx,d))))) continue;
        const y = roofY(...onRoof(x,setback))-eaveY-0.32;
        box(front,1.55,1.6,1.8,library ? mats.dormerSlate : mats.wallSolid,x,y+0.8,-setback).name='Gaube_'+(i+1);
        box(front,0.92,0.88,0.07,mats.glass,x,y+0.86,-setback+0.91);
        pediment(1.75,0.74,2.0,x,y+1.56,-setback,library ? mats.dormerSlate : mats.trim);
      }
    }

    if (wallWidth>=5 && hasAnyTok(spec,['erker','bogenloggia','eckturm'])) {
      const tower = hasTok(spec,'eckturm');
      const groundFeature = hasTok(spec,'bogenloggia');
      const w = Math.min(tower ? 3.0 : 3.7,wallWidth*0.42);
      const x = tower ? wallWidth*0.5-w*0.62 : wallWidth*0.19;
      const h = tower ? height+1.8 : groundFeature ? 3.7 : height*0.43;
      const bottom = tower || groundFeature ? -height : -height*0.65;
      if (tower) {
        mesh(front,new THREE.CylinderGeometry(w/2,w/2,h,10),mats.wallSolid,x,bottom+h/2,-0.45);
        for (let floor=0; floor<spec.stories; floor++) {
          const y = bottom + height*(floor+0.58)/spec.stories;
          for (const turn of [-1,0,1]) {
            const angle=turn*Math.PI/5, radius=w*0.5;
            const pane=box(front,w*0.21,h/spec.stories*0.46,0.07,mats.glass,
              x+Math.sin(angle)*radius,y,-0.45+Math.cos(angle)*radius);
            pane.rotation.y=angle;
          }
        }
        mesh(front,new THREE.ConeGeometry(w*0.56,2.5,10),mats.roof,x,bottom+h+1.25,-0.45);
      } else if (groundFeature) {
        // Open loggia, with a curved soffit and two load-bearing jambs.
        const radius=w*0.38, spring=h-radius-0.18, depth=0.85;
        for (const sign of [-1,1]) {
          box(front,w/2-radius,spring,depth,mats.trim,x+sign*(w/4+radius/2),bottom+spring/2,depth/2);
        }
        const arch=new THREE.Shape();
        arch.moveTo(-w/2,spring); arch.lineTo(-radius,spring);
        arch.absarc(0,spring,radius,Math.PI,0,true);
        arch.lineTo(w/2,spring); arch.lineTo(w/2,h); arch.lineTo(-w/2,h); arch.closePath();
        mesh(front,new THREE.ExtrudeGeometry(arch,{depth,bevelEnabled:false,curveSegments:16}),mats.trim,x,bottom,0);
      } else {
        box(front,w,h,1.1,mats.wallSolid,x,bottom+h/2,0.32);
        box(front,w*0.66,h*0.45,0.06,mats.glass,x,bottom+h*0.59,0.88);
        box(front,w+0.18,0.19,1.24,mats.trim,x,bottom+h,0.32);
      }
    }

    if (ex.signText && wallWidth>=3 && spec.id !== 'steubenstrasse_1') {
      const tex = createSignTexture(THREE,ex.signText,ex.signSub,spec.palette.wall,'#2b2822',mats.maxAnisotropy);
      const mat = new THREE.MeshLambertMaterial({map:tex});
      mats.extraMats.push(mat);
      mats.extraTex.push(tex);
      const w = Math.min(wallWidth*0.72,8.4);
      const y = -height+Math.min(4.6,height*0.29);
      mesh(front,new THREE.PlaneGeometry(w,w*96/512),mat,0,y,0.10).castShadow = false;
    }
    return Math.max(0,new THREE.Box3().setFromObject(group).max.y-eaveY);
  }


  // ==========================================================================
  // 6. MAIN MANAGER FACTORY & SHARED MATERIAL PROVIDER
  // ==========================================================================
  function createDenkmalManager(opts) {
    const THREE = opts.THREE || global.THREE;
    const scene = opts.scene;
    const groundY = opts.groundY || (() => 0);
    const maxAnisotropy = Math.min(8, opts.maxAnisotropy || 4);

    const rootGroup = new THREE.Group();
    rootGroup.name = 'WeimarDenkmalTexturesGroup';
    if (scene) scene.add(rootGroup);

    const geometries = [];
    const materials = [];
    const textures = [];
    const matCache = new Map();
    const mountedIds = new Set();

    const regGeo = g => { geometries.push(g); return g; };
    const regMat = m => { materials.push(m); return m; };
    const regTex = t => { textures.push(t); return t; };

    const entranceTokens = ['grossformatiges-tor','rundbogenportal','bogenportal','symmetrische-front',
      'gerundete-fensterfront','bogenloggia'];
    function sideFacadeSpec(spec) {
      const extras = spec.extras || {};
      if (!hasAnyTok(spec,entranceTokens) && !extras.groundArchArcade &&
          !extras.groundArchedShops && !extras.hasClock) return spec;
      return {
        ...spec, merkmale:spec.merkmale.filter(t => !entranceTokens.includes(t)),
        extras:{ ...extras, groundArchArcade:false, groundArchedShops:false, hasClock:false }
      };
    }

    function getMaterialSetForBuilding(spec, aspect) {
      const key = spec.id + '/' + (aspect ? aspect.toFixed(2) : 'default');
      if (matCache.has(key)) return matCache.get(key);
      const pal = spec.palette;
      const sideSpec = sideFacadeSpec(spec);
      const wallTex = regTex(createDenkmalFacadeTexture(THREE,sideSpec,maxAnisotropy,{side:true,aspect:1}));
      const wallMat = regMat(new THREE.MeshLambertMaterial({map:wallTex}));
      const frontMat = regMat(new THREE.MeshLambertMaterial({
        map:regTex(createDenkmalFacadeTexture(THREE,spec,maxAnisotropy,{aspect}))
      }));
      const roofTex = regTex(createDenkmalRoofTexture(THREE, spec, maxAnisotropy));

      const set = {
        wall:wallMat, front:frontMat,
        dormerSlate:spec.id === "steubenstrasse_1" ? regMat(new THREE.MeshLambertMaterial({color:0x46525b})) : null,
        roof: regMat(new THREE.MeshLambertMaterial({ map: roofTex })),
        wallSolid: regMat(new THREE.MeshLambertMaterial({ color: new THREE.Color(pal.wall) })),
        trim: regMat(new THREE.MeshLambertMaterial({ color: new THREE.Color(pal.trim || '#e6dfd0') })),
        plinth: regMat(new THREE.MeshLambertMaterial({ color: new THREE.Color(pal.plinth || '#8e887c') })),
        glass: regMat(new THREE.MeshLambertMaterial({ color: new THREE.Color(pal.glass || '#2a3d4e') })),
        maxAnisotropy,
        extraMats: materials,
        extraTex: textures
      };
      matCache.set(key, set);
      return set;
    }

    function mountOsmBuilding(osmBldg, spec) {
      if (!osmBldg || !osmBldg.outer || osmBldg.outer.length < 3 || !spec || mountedIds.has(spec.id)) return null;
      const outer = cleanRing(osmBldg.outer);
      const holes = (osmBldg.holes || []).map(cleanRing).filter(ring => ring.length >= 3);
      if (outer.length < 3) return null;
      const edges = getFootprintEdges(outer);
      const open = (x,y) => !opts.isFacadeBlocked?.(osmBldg,x,y);
      const west = spec.id === 'am_horn_61' && edges.find(({a,b,len})=>(b.y-a.y)/len < -0.85);
      const streetPair=['goetheplatz_7_8','karl_liebknecht_5_7_9'].includes(spec.id);
      const frontage = (streetPair && easternStreetElevation(edges)) || (west && joinFrontage(outer,west,open)) || (spec.id === 'schopenhauerstrasse_2' && stationForecourt(edges,open)) || joinFrontage(outer,chooseFrontage(edges,
        open,
        opts.getStreetDistance ? (x,y) => opts.getStreetDistance(spec.street,x,y) : null),open);
      const orient = computeOrient(outer, edges[0]);


      // Ground height sampling across footprint vertices
      let minG = Infinity, sumG = 0;
      for (const p of outer) {
        const g = groundY(p.x, -p.y);
        if (g < minG) minG = g;
        sumG += g;
      }
      const ground = opts.footprintHeights?.(osmBldg);
      const baseY = ground?.avgY ?? sumG / outer.length;
      const foundationY = Math.min(minG,ground?.minY ?? minG);


      // Calibrated building eave height
      let height = spec.heightOverride || osmBldg.height || (spec.stories * (spec.floorH || 3.5));
      if (!spec.heightOverride && (!osmBldg.tags || (!osmBldg.tags.height && !osmBldg.tags['building:levels']))) {
        height = Math.max(4.2, spec.stories * (spec.floorH || 3.5));
      }

      const mats = getMaterialSetForBuilding(spec, frontage ? frontage.len / height : undefined);
      const bGroup = new THREE.Group();
      bGroup.name = `Denkmal_${spec.id}_${osmBldg.id || 'osm'}`;
      bGroup.userData = {
        building: true,
        id: osmBldg.id,
        denkmalId: spec.id,
        name: spec.name,
        adresse: spec.adresse,
        merkmale: spec.merkmale
      };

      // 1. Sloped-terrain foundation plinth (sits flush into DGM terrain)
      const yPlinthBot = foundationY - 2.6;
      const yPlinthTop = baseY + 0.15;
      const plinthGeo = regGeo(buildPolygonWallsGeo(THREE, outer, holes, yPlinthBot, yPlinthTop, 10));
      const plinthMesh = new THREE.Mesh(plinthGeo, mats.plinth);
      plinthMesh.castShadow = true; plinthMesh.receiveShadow = true;
      bGroup.add(plinthMesh);

      // 2. Meter-normalized UV-mapped tokenized facade walls
      const tileWidth = spec.id === "am_horn_61" ? 30 : Math.max(9.5, Math.min(18, spec.stories * 4.4));
      const otherFaces=[], wallMaterials=[mats.wall,mats.wallSolid,mats.front];
      if(spec.id==='am_horn_61'){
        for(const [elevation,nx,ny] of [['nord',0,1],['ost',1,0],['sued',0,-1]]){
          const edge=edges.find(({a,b,len})=>((b.y-a.y)*nx-(b.x-a.x)*ny)/len>.85);
          const face=joinFrontage(outer,edge);
          otherFaces.push(face);
          const map=regTex(createDenkmalFacadeTexture(THREE,spec,maxAnisotropy,{aspect:(face?.len || 12)/height,elevation}));
          wallMaterials.push(regMat(new THREE.MeshLambertMaterial({map})));
        }
      }
      const wallGeo=regGeo(buildPolygonWallsGeo(THREE,outer,holes,yPlinthTop,baseY+height,tileWidth,frontage,otherFaces));
      const wallMesh=new THREE.Mesh(wallGeo,wallMaterials);
      wallMesh.castShadow = true; wallMesh.receiveShadow = true;
      bGroup.add(wallMesh);

      // 3. Tokenized 3D Roof & Architectural Accents
      const ridgeH = buildTokenizedRoofsAndAccents(THREE, bGroup, spec, outer, holes, orient, baseY, height, mats, regGeo, frontage);

      bGroup.userData.baseY = baseY;
      bGroup.userData.topY = baseY + height + ridgeH;

      rootGroup.add(bGroup);
      mountedIds.add(spec.id);
      return { group: bGroup, height, ridgeH };
    }

    function dispose() {
      if (rootGroup.parent) rootGroup.parent.remove(rootGroup);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      geometries.length = 0;
      materials.length = 0;
      textures.length = 0;
      matCache.clear();
      mountedIds.clear();
    }

    return {
      matchOsmBuilding: matchBuilding,
      mountOsmBuilding,
      getMaterialSetForBuilding,
      getMountedCount: () => mountedIds.size,
      dispose
    };
  }

  // Standalone helper for direct use inside weimar_bauhaus_campus.js / weimar_bauhaus_interiors.js
  function createTokenizedTextures(THREE, specOrId, maxAnisotropy) {
    const spec = typeof specOrId === 'string'
      ? DENKMAL_BUILDINGS.find(b => b.id === specOrId || b.adresse === specOrId)
      : specOrId;
    if (!spec) return null;
    return {
      spec,
      wallTex: createDenkmalFacadeTexture(THREE, spec, maxAnisotropy),
      roofTex: createDenkmalRoofTexture(THREE, spec, maxAnisotropy)
    };
  }

  const ALL_TOKENS = Array.from(new Set(DENKMAL_BUILDINGS.reduce((acc, b) => acc.concat(b.merkmale), [])));

  global.WeimarDenkmalTextures = {
    pixelTexture,
    BUILDINGS: DENKMAL_BUILDINGS,
    TOKENS: ALL_TOKENS,
    matchBuilding,
    selectFrontage(outer, normal) {
      const edges=getFootprintEdges(cleanRing(outer));
      if (!normal) return joinFrontage(outer,edges[0]);
      const facing=edges.filter(({a,b,len}) =>
        ((b.y-a.y)*normal.x-(b.x-a.x)*normal.y)/len > 0.75);
      return joinFrontage(outer,facing[0] || edges[0]);
    },
    createDenkmalManager,
    createDenkmalFacadeTexture,
    createDenkmalRoofTexture,
    buildPolygonWallsGeo,
    createTokenizedTextures
  };
})(typeof window !== 'undefined' ? window : globalThis);
