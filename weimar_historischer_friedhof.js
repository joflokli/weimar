/**
 * Weimar 3D — Historischer Friedhof Weimar (UNESCO World Heritage #846)
 * Standalone Drop-In Module for weimar3d_herder_chars_dgm.html
 *
 * Includes:
 *  1. Fürstengruft (way/243174107) — Photo-accurate Neoclassical exterior, terrace stairs,
 *     clipped hedges, interactive double doors, walkable Upper Memorial Hall (gilded Corinthian
 *     piers, painted golden CA vaults, starry blue octagonal dome, circular crypt balustrade)
 *     and walkable Lower Crypt (Goethe, Schiller & ducal sarcophagi).
 *  2. Russisch-Orthodoxe Kapelle (way/243174116) — Alternating ochre/terracotta banded brick,
 *     semicircular apses, 5 LatheGeometry ribbed verdigris-gold onion domes + Orthodox crosses,
 *     wrought-iron perimeter fence with carved stone posts.
 *  3. Gedächtnishalle (way/204972865) — Cruciform Neo-Romanesque ashlar sandstone chapel,
 *     Lombard corbel friezes, recessed arched portal, corner pinnacles, transept rose windows,
 *     bronze memorial tablets.
 *  4. Sloped Weathered Limestone Perimeter Walls (42-vertex UNESCO boundary, 7 open gates,
 *     recessed oval wall medallions) + Hero Wall Tombs (Familie von Goethe with recumbent marble
 *     effigy vitrine, Charlotte von Stein portrait stele, Familie Herder-Stichling 3-bay triptych,
 *     Neo-Gothic wall arcades, Euphrosyne-Denkmal, and all 15 named historic graves).
 *  5. Path-Safe GPU-Instanced Northern Meadow Crosses, Wildflowers & Southern Historic Graves.
 *  6. 276 Georeferenced 2015 Canopy-Accurate Spring-Summer Trees (including the straight
 *     double-row Central Linden Avenue & Weeping Willow) with containsXZ(x, z) exclusion hook.
 */
(function (global) {
  'use strict';

  const FRIEDHOF_DATA = {"boundary":[[50.974435,11.326978],[50.974228,11.326994],[50.973493,11.326802],[50.972587,11.326563],[50.972486,11.326544],[50.972252,11.326432],[50.97208,11.32635],[50.972018,11.326294],[50.971995,11.326273],[50.971893,11.326173],[50.971816,11.326063],[50.971767,11.325973],[50.971725,11.325713],[50.971696,11.325455],[50.971661,11.325259],[50.971621,11.325127],[50.971564,11.324951],[50.971525,11.324859],[50.97145,11.324736],[50.971356,11.32463],[50.97138,11.324578],[50.971411,11.324525],[50.97142,11.324508],[50.971781,11.324544],[50.971894,11.324556],[50.971933,11.324561],[50.97199,11.324566],[50.97204,11.324578],[50.972135,11.324592],[50.972167,11.324597],[50.972262,11.324611],[50.972601,11.324716],[50.972897,11.324893],[50.974502,11.325849],[50.974564,11.325884],[50.974513,11.326291],[50.974496,11.32642],[50.974486,11.326427],[50.974482,11.326469],[50.974475,11.326532],[50.974482,11.326542],[50.974475,11.326613]],"pathSegs":[[50.974482,11.326469,50.974499,11.326517],[50.974482,11.326469,50.974441,11.326455],[50.974441,11.326455,50.974204,11.326355],[50.974204,11.326355,50.974047,11.326288],[50.974047,11.326288,50.973596,11.326087],[50.973596,11.326087,50.973244,11.325928],[50.973244,11.325928,50.972932,11.325792],[50.972932,11.325792,50.972908,11.325782],[50.972786,11.325392,50.972768,11.325479],[50.972768,11.325479,50.972759,11.325537],[50.972759,11.325537,50.972794,11.325564],[50.972794,11.325564,50.972821,11.325607],[50.972821,11.325607,50.972834,11.325664],[50.972834,11.325664,50.972831,11.325749],[50.972831,11.325749,50.972803,11.325816],[50.972803,11.325816,50.972761,11.325856],[50.972761,11.325856,50.972725,11.325871],[50.972725,11.325871,50.972693,11.325867],[50.972693,11.325867,50.972663,11.325995],[50.972318,11.326401,50.972351,11.326413],[50.972351,11.326413,50.972584,11.326497],[50.972584,11.326497,50.973123,11.326635],[50.973123,11.326635,50.973492,11.326741],[50.973492,11.326741,50.973959,11.326872],[50.973959,11.326872,50.974317,11.326967],[50.974317,11.326967,50.974359,11.326948],[50.974359,11.326948,50.974382,11.3269],[50.974382,11.3269,50.974441,11.326455],[50.974441,11.326455,50.974476,11.326171],[50.974476,11.326171,50.974508,11.325903],[50.974508,11.325903,50.974141,11.325694],[50.974141,11.325694,50.973701,11.325447],[50.973701,11.325447,50.973645,11.325754],[50.973645,11.325754,50.97363,11.325841],[50.972249,11.324679,50.972224,11.324806],[50.972224,11.324806,50.972168,11.325165],[50.972168,11.325165,50.972064,11.325742],[50.972064,11.325742,50.97202,11.325981],[50.97202,11.325981,50.971984,11.326183],[50.971984,11.326183,50.971912,11.326102],[50.971912,11.326102,50.971829,11.325968],[50.971829,11.325968,50.971792,11.32582],[50.971792,11.32582,50.971765,11.325596],[50.971765,11.325596,50.971716,11.325267],[50.971716,11.325267,50.97168,11.325101],[50.97168,11.325101,50.971658,11.325015],[50.972663,11.325995,50.972707,11.326013],[50.972707,11.326013,50.972775,11.326011],[50.972775,11.326011,50.972829,11.325976],[50.972829,11.325976,50.97288,11.325922],[50.97288,11.325922,50.972915,11.325858],[50.972915,11.325858,50.972932,11.325792],[50.972932,11.325792,50.972938,11.325728],[50.972938,11.325728,50.972925,11.325648],[50.972925,11.325648,50.972911,11.325586],[50.972911,11.325586,50.972867,11.325484],[50.972867,11.325484,50.972817,11.325418],[50.972817,11.325418,50.972786,11.325392],[50.973245,11.325175,50.973701,11.325447],[50.972922,11.325094,50.972925,11.324985],[50.974532,11.325804,50.974508,11.325903],[50.974204,11.326355,50.974172,11.326598],[50.972875,11.325767,50.972831,11.325749],[50.97142,11.324586,50.971459,11.324581],[50.972351,11.326413,50.972385,11.326369],[50.972385,11.326369,50.972522,11.326203],[50.971557,11.324786,50.971582,11.324761],[50.973959,11.326872,50.974001,11.326591],[50.974001,11.326591,50.974047,11.326288],[50.972824,11.325149,50.972922,11.325094],[50.972922,11.325094,50.973015,11.325078],[50.973015,11.325078,50.973092,11.325082],[50.971621,11.324927,50.971723,11.324842],[50.971723,11.324842,50.97188,11.324754],[50.97188,11.324754,50.971954,11.324757],[50.971954,11.324757,50.972017,11.324761],[50.972017,11.324761,50.972108,11.324775],[50.972108,11.324775,50.972224,11.324806],[50.974001,11.326591,50.973541,11.326433],[50.973541,11.326433,50.973179,11.326307],[50.973179,11.326307,50.972637,11.326113],[50.972637,11.326113,50.972604,11.32629],[50.972604,11.32629,50.972584,11.326497],[50.972584,11.326497,50.972587,11.326563],[50.971984,11.326183,50.972033,11.326224],[50.972033,11.326224,50.972125,11.3263],[50.972125,11.3263,50.972318,11.326401],[50.972318,11.326401,50.972361,11.326134],[50.972361,11.326134,50.972396,11.325881],[50.972396,11.325881,50.972421,11.325751],[50.971765,11.325596,50.972064,11.325742],[50.972064,11.325742,50.972396,11.325881],[50.972396,11.325881,50.972663,11.325995],[50.972663,11.325995,50.972637,11.326113],[50.972637,11.326113,50.972522,11.326203],[50.972522,11.326203,50.972361,11.326134],[50.972361,11.326134,50.97202,11.325981],[50.972693,11.325867,50.972421,11.325751],[50.972421,11.325751,50.972448,11.32559],[50.972448,11.32559,50.972466,11.325487],[50.972466,11.325487,50.972505,11.325269],[50.972505,11.325269,50.972218,11.32518],[50.972218,11.32518,50.972168,11.325165],[50.972168,11.325165,50.971658,11.325015],[50.971658,11.325015,50.971621,11.324927],[50.971621,11.324927,50.971557,11.324786],[50.971557,11.324786,50.97142,11.324586],[50.97142,11.324586,50.971366,11.324535],[50.972862,11.324948,50.972824,11.325149],[50.972824,11.325149,50.972809,11.325211],[50.972809,11.325211,50.972805,11.325227],[50.972805,11.325227,50.972786,11.325392],[50.972786,11.325392,50.972505,11.325269],[50.97274,11.325715,50.972728,11.32571],[50.972831,11.325749,50.972752,11.32572],[50.972448,11.32559,50.972489,11.325608],[50.971616,11.32459,50.971879,11.32462],[50.971879,11.32462,50.972004,11.324634],[50.972004,11.324634,50.972249,11.324679],[50.972249,11.324679,50.972513,11.32475],[50.972513,11.32475,50.97267,11.324822],[50.97267,11.324822,50.972862,11.324948],[50.972862,11.324948,50.972925,11.324985],[50.972925,11.324985,50.973092,11.325082],[50.973092,11.325082,50.973245,11.325175],[50.973245,11.325175,50.973386,11.325302],[50.973386,11.325302,50.973478,11.325431],[50.973478,11.325431,50.973559,11.32558],[50.973559,11.32558,50.973621,11.325738],[50.973621,11.325738,50.97363,11.325841],[50.97363,11.325841,50.97362,11.325927],[50.97362,11.325927,50.973596,11.326087],[50.973596,11.326087,50.973541,11.326433],[50.973541,11.326433,50.973492,11.326741],[50.973492,11.326741,50.973493,11.326802],[50.971631,11.324721,50.97172,11.324688],[50.97172,11.324688,50.971862,11.324651],[50.971862,11.324651,50.971879,11.32462],[50.972218,11.32518,50.972258,11.32509],[50.972258,11.32509,50.972325,11.324998],[50.972325,11.324998,50.972393,11.324953],[50.972393,11.324953,50.972476,11.324979],[50.972476,11.324979,50.972524,11.32501],[50.972524,11.32501,50.972587,11.325084],[50.972587,11.325084,50.972661,11.325162],[50.972661,11.325162,50.972734,11.325219],[50.972734,11.325219,50.972776,11.325227],[50.972776,11.325227,50.972809,11.325211],[50.974047,11.326288,50.974095,11.32598],[50.974095,11.32598,50.974141,11.325694],[50.973244,11.325928,50.973179,11.326307],[50.973179,11.326307,50.973123,11.326635],[50.973645,11.325754,50.974095,11.32598],[50.974095,11.32598,50.974476,11.326171],[50.97199,11.326311,50.972015,11.326282],[50.972015,11.326282,50.972033,11.326224],[50.972768,11.325479,50.97254,11.325377],[50.97254,11.325377,50.97252,11.325484],[50.97252,11.325484,50.972495,11.325499],[50.972495,11.325499,50.972466,11.325487],[50.972026,11.324508,50.972004,11.324634],[50.972004,11.324634,50.971954,11.324757],[50.972908,11.325782,50.972875,11.325767],[50.972752,11.32572,50.97274,11.325715],[50.971459,11.324581,50.971616,11.32459],[50.971582,11.324761,50.971631,11.324721]],"gatePoints":[[50.97449,11.326493],[50.97452,11.325853],[50.972585,11.32653],[50.971393,11.324561],[50.973492,11.326771],[50.972003,11.326297],[50.972015,11.324571]],"trees":[[50.973006,11.325782,3.1,0],[50.972987,11.325879,3.1,0],[50.973048,11.325803,3.1,0],[50.97303,11.325899,3.1,0],[50.973091,11.325824,3.1,0],[50.973073,11.32592,3.1,0],[50.973134,11.325844,3.1,0],[50.973116,11.325941,3.1,0],[50.973177,11.325865,3.1,0],[50.973159,11.325962,3.1,0],[50.97322,11.325886,3.1,0],[50.973202,11.325983,3.1,0],[50.973263,11.325907,3.1,0],[50.973306,11.325928,3.1,0],[50.973287,11.326025,3.1,0],[50.973349,11.325949,3.1,0],[50.97333,11.326046,3.1,0],[50.973392,11.32597,3.1,0],[50.973373,11.326067,3.1,0],[50.973416,11.326087,3.1,0],[50.973459,11.326108,3.1,0],[50.973502,11.326129,3.1,0],[50.973614,11.326184,3.1,0],[50.973663,11.326207,3.1,0],[50.973711,11.326231,3.1,0],[50.97376,11.326255,3.1,0],[50.973809,11.326278,3.1,0],[50.973857,11.326302,3.1,0],[50.973906,11.326326,3.1,0],[50.973955,11.326349,3.1,0],[50.974003,11.326373,3.1,0],[50.974052,11.326397,3.1,0],[50.974164,11.326451,3.1,0],[50.974219,11.326478,3.1,0],[50.974275,11.326505,3.1,0],[50.974031,11.325764,11.5,4],[50.97328,11.325344,11.1,4],[50.972358,11.324891,10.6,4],[50.972888,11.325409,10.6,4],[50.971766,11.325904,10.3,4],[50.97388,11.326621,10.1,4],[50.97337,11.32655,10.1,4],[50.972925,11.326553,9.1,4],[50.973517,11.326707,9.1,4],[50.97434,11.326575,8.8,4],[50.972461,11.325087,8.6,4],[50.972538,11.325123,8.6,4],[50.973237,11.325704,8.6,4],[50.971934,11.325415,8.6,4],[50.973229,11.326257,8.3,4],[50.973641,11.325556,8.3,4],[50.97433,11.32599,8.3,4],[50.974384,11.326275,8.3,4],[50.972762,11.326352,8.1,4],[50.973125,11.326119,8.1,4],[50.972674,11.326066,7.8,4],[50.973307,11.32517,7.8,4],[50.972936,11.325128,8.1,4],[50.973549,11.325459,8.6,4],[50.972361,11.326296,7.5,4],[50.972388,11.326235,7.5,4],[50.972443,11.326105,7.5,4],[50.972654,11.324762,7.8,4],[50.972263,11.326053,7.3,3],[50.972012,11.325565,7.5,4],[50.972351,11.325684,7.5,4],[50.972402,11.324804,8.1,4],[50.972557,11.324969,7,3],[50.972607,11.324969,7,3],[50.97305,11.325623,7,3],[50.973116,11.325409,7,3],[50.973532,11.326614,7,3],[50.973709,11.325832,7,3],[50.97431,11.326369,7.3,3],[50.971832,11.325214,6.5,3],[50.972346,11.326356,6.5,3],[50.972501,11.326082,6.5,3],[50.973437,11.326773,6.5,3],[50.971928,11.324687,7,3],[50.973716,11.32677,7,3],[50.972516,11.326545,6.5,3],[50.974359,11.325912,6.5,3],[50.972404,11.324661,6.5,3],[50.971829,11.325471,6,3],[50.971906,11.325157,6,3],[50.972338,11.325101,6,3],[50.972622,11.324893,6,3],[50.972581,11.32609,6,3],[50.97301,11.326088,6,3],[50.973117,11.326521,6,3],[50.973427,11.325466,6,3],[50.973524,11.326312,6,3],[50.974181,11.326313,7,3],[50.973135,11.325751,6,3],[50.973538,11.326247,6,3],[50.973654,11.325819,6,3],[50.973177,11.32671,6.3,3],[50.972755,11.325186,6.5,3],[50.973439,11.325334,6.5,3],[50.97439,11.326167,6.5,3],[50.972804,11.326505,6,3],[50.972745,11.326501,6.5,3],[50.972428,11.32621,5.5,3],[50.972825,11.32526,5.5,3],[50.972904,11.325293,5.5,3],[50.972933,11.32632,5.5,3],[50.973137,11.326359,5.5,3],[50.973408,11.325672,5.5,3],[50.973575,11.326338,5.5,3],[50.97388,11.325752,5.5,3],[50.974504,11.326264,5.5,3],[50.973059,11.325686,5.5,3],[50.973127,11.325166,6,3],[50.972159,11.32636,5.3,3],[50.973133,11.326697,5.3,3],[50.971953,11.324917,5.5,3],[50.971477,11.324522,5,3],[50.971776,11.325422,5,3],[50.972267,11.324757,5,3],[50.97211,11.325937,5,3],[50.972169,11.325579,5,3],[50.972735,11.326214,5,3],[50.972926,11.325187,5,3],[50.973063,11.325529,5,3],[50.973128,11.325354,5,3],[50.973107,11.325619,5,3],[50.973076,11.32637,5,3],[50.973187,11.32608,5,3],[50.973251,11.325617,5,3],[50.971679,11.324741,5,3],[50.973548,11.326192,5,3],[50.973585,11.326268,5,3],[50.973352,11.32676,5.3,3],[50.972743,11.324946,5,3],[50.973583,11.325918,5,3],[50.97271,11.324889,5,3],[50.972561,11.326535,5,3],[50.971958,11.324804,5.5,3],[50.972072,11.325425,5.5,3],[50.974325,11.326846,4.8,3],[50.971948,11.325895,4.5,3],[50.97281,11.325479,4.5,3],[50.973426,11.325576,4.5,3],[50.973397,11.326327,4.5,3],[50.973534,11.325844,4.5,3],[50.973484,11.326603,4.5,3],[50.973628,11.325993,4.5,3],[50.97375,11.325586,4.5,3],[50.973713,11.32597,4.5,3],[50.973713,11.326382,4.5,3],[50.97444,11.326038,4.5,3],[50.972291,11.325378,5.5,3],[50.972382,11.325161,4.5,3],[50.973593,11.325851,4.5,3],[50.974056,11.326665,4.3,2],[50.972111,11.32534,4.5,3],[50.974302,11.326749,4.5,3],[50.971406,11.32461,4,2],[50.971726,11.325094,4,2],[50.971808,11.325158,4,2],[50.971985,11.325017,4,2],[50.972012,11.326139,4,2],[50.972214,11.325287,4,2],[50.972218,11.325933,4,2],[50.972886,11.326159,4,2],[50.972943,11.326066,4,2],[50.973017,11.325534,4,2],[50.972978,11.326304,4,2],[50.973016,11.326422,4,2],[50.973296,11.325689,4,2],[50.97333,11.325492,4,2],[50.972072,11.325296,4.3,2],[50.971653,11.324834,4,2],[50.971912,11.325248,4,2],[50.973499,11.326506,4,2],[50.972216,11.325029,4,2],[50.973517,11.326394,4,2],[50.974345,11.326183,4,2],[50.974432,11.326801,3.8,2],[50.972021,11.325793,3.5,2],[50.972056,11.326079,3.5,2],[50.972211,11.325554,3.5,2],[50.972201,11.326269,3.5,2],[50.972547,11.324828,3.5,2],[50.972516,11.325366,3.5,2],[50.972672,11.325015,3.5,2],[50.972677,11.325308,3.5,2],[50.973006,11.32651,3.5,2],[50.974,11.32622,3.5,2],[50.974079,11.326257,3.5,2],[50.974128,11.326279,3.5,2],[50.97363,11.325633,3.5,2],[50.974187,11.326839,3.5,2],[50.974237,11.326828,3.5,2],[50.971981,11.325259,3.3,2],[50.973572,11.326522,3.3,2],[50.973843,11.326147,3.3,2],[50.973813,11.326773,3.5,2],[50.971851,11.325932,3.3,2],[50.97175,11.325184,3,2],[50.972196,11.325733,3,2],[50.972335,11.325799,3,2],[50.972706,11.326494,3,2],[50.972951,11.326172,3,2],[50.973219,11.326552,3,2],[50.973343,11.325762,3,2],[50.973918,11.326183,3,2],[50.973847,11.326727,3,2],[50.973955,11.326196,3,2],[50.97393,11.326478,3,2],[50.974066,11.325726,3,2],[50.974243,11.32585,3,2],[50.974197,11.325804,3,2],[50.973667,11.326829,3.5,2],[50.972265,11.324823,3,2],[50.972444,11.324831,3,2],[50.972732,11.325071,3,2],[50.973888,11.326812,3,2],[50.972207,11.325637,2.8,2],[50.973001,11.325955,2.8,2],[50.972098,11.325663,3,2],[50.973536,11.326799,3.3,2],[50.971646,11.324751,2.8,2],[50.9722,11.325108,2.8,2],[50.971608,11.324633,2.6,2],[50.9716,11.324984,2.6,2],[50.971652,11.325099,2.6,2],[50.971835,11.325853,2.6,2],[50.971884,11.325598,2.6,2],[50.971906,11.325883,2.6,2],[50.97213,11.325601,2.6,2],[50.972043,11.326291,2.6,2],[50.972179,11.325981,2.6,2],[50.972299,11.326305,2.6,2],[50.972468,11.326512,2.6,2],[50.973649,11.325478,2.6,2],[50.973904,11.325993,2.6,2],[50.971861,11.32545,3,2],[50.973458,11.326689,2.8,2],[50.972168,11.32531,2.8,2],[50.972689,11.32494,2.6,2],[50.972971,11.324979,2.8,2],[50.971605,11.324798,2.6,2],[50.971754,11.325252,2.6,2],[50.971792,11.325107,2.6,2],[50.971791,11.32566,2.6,2],[50.972185,11.325861,2.6,2],[50.972483,11.324849,2.6,2],[50.972941,11.325027,2.6,2],[50.971839,11.325412,2.6,2],[50.971923,11.325937,2.6,2],[50.97266,11.32487,2.6,2],[50.974353,11.326481,2.6,2],[50.973413,11.325228,2.6,2],[50.974271,11.326664,2.6,2],[50.97186,11.325505,2.6,2],[50.972321,11.326255,2.6,2],[50.973822,11.32548,2.6,2],[50.972063,11.326148,2.6,2],[50.972593,11.324857,2.6,2],[50.971823,11.325679,2.6,2],[50.972236,11.325409,2.6,2],[50.971783,11.325222,2.6,2],[50.971862,11.325166,2.6,2],[50.971949,11.325309,2.6,2],[50.973664,11.325929,2.6,2],[50.972914,11.325238,2.6,2],[50.972148,11.325405,2.6,2],[50.97368,11.325681,2.6,2],[50.973682,11.326452,2.6,2],[50.974264,11.326337,2.6,2],[50.97428,11.326564,2.6,2],[50.972464,11.326227,2.6,2],[50.97205,11.325962,2.6,2],[50.972019,11.325365,2.6,2],[50.974358,11.326744,2.6,2]],"namedGraves":[{"id":"vulpius","name":"Christian August Vulpius (1762–1827)","sub":"Schriftsteller · Goethes Schwager","lat":50.974172,"lon":11.326273,"style":"stele","wall":""},{"id":"von_stein","name":"Charlotte von Stein (1742–1827)","sub":"Hofdame · Goethes Vertraute","lat":50.973689,"lon":11.325405,"style":"von_stein","wall":"west"},{"id":"coudray","name":"Clemens Wenzeslaus Coudray (1775–1845)","sub":"Oberbaudirektor · Erbauer der Fürstengruft","lat":50.9735,"lon":11.325286,"style":"coudray","wall":"west"},{"id":"falk","name":"Johannes Daniel Falk (1768–1826)","sub":"Schriftsteller & Sozialpädagoge","lat":50.972958,"lon":11.324956,"style":"wall_tomb","wall":"west"},{"id":"goethe_fam","name":"Ruhestätte der Familie von Goethe","sub":"Ottilie, Walther, Wolfgang & Alma v. Goethe","lat":50.972882,"lon":11.324913,"style":"goethe_fam","wall":"west"},{"id":"anna_dillon","name":"Anna Dillon (1759–1823)","sub":"Historisches Wandgrab Ostmauer","lat":50.972561,"lon":11.326484,"style":"wall_tomb","wall":"east"},{"id":"eckermann","name":"Johann Peter Eckermann (1792–1854)","sub":"Gespräche mit Goethe","lat":50.97258,"lon":11.325935,"style":"stele","wall":""},{"id":"theaterfeld","name":"Theatergrabfeld","sub":"Historische Gräber Weimarer Bühnenkünstler","lat":50.972702,"lon":11.325044,"style":"cluster","wall":""},{"id":"euphrosyne","name":"Euphrosyne-Denkmal (Christiane Becker)","sub":"Schauspielerin (1778–1797) · Goethes Elegie","lat":50.972369,"lon":11.325385,"style":"euphrosyne","wall":""},{"id":"hummel","name":"Johann Nepomuk Hummel (1778–1837)","sub":"Komponist & Hofkapellmeister","lat":50.972396,"lon":11.324673,"style":"wall_tomb","wall":"west"},{"id":"henckel","name":"Ottilie Henckel von Donnersmarck","sub":"Gräfin · Oberhofmeisterin","lat":50.972164,"lon":11.324745,"style":"wall_tomb","wall":"west"},{"id":"herder_stich","name":"Familie Herder-Stichling","sub":"Monumentales Wandgrabmal (3-achsiger Bau)","lat":50.972104,"lon":11.324903,"style":"herder_stich","wall":""},{"id":"haussknecht","name":"Carl Haussknecht (1838–1903)","sub":"Botaniker · Herbarium Haussknecht","lat":50.972009,"lon":11.324842,"style":"obelisk","wall":""},{"id":"wieland_fam","name":"Familie Wieland","sub":"Historische Familiengrabstätte Südmauer","lat":50.971683,"lon":11.325336,"style":"wall_tomb","wall":"south"},{"id":"horn","name":"Carl Friedrich Horn (1772–1852)","sub":"Weimarer Stiftsprediger · Südspitze","lat":50.971558,"lon":11.32484,"style":"wall_tomb","wall":"south"}],"orangeZones":[[50.971559,11.324859,3.3,3],[50.971775,11.324717,5.8,4],[50.971799,11.324551,4,4.3],[50.971695,11.325319,3.3,3.8],[50.971702,11.325359,3.5,4],[50.971856,11.32456,4.5,8.8],[50.971714,11.325427,2.5,3.3],[50.971809,11.324989,2.3,5.3],[50.971817,11.325013,1.8,5],[50.971839,11.324874,2.8,2.8],[50.971863,11.324881,3,2.3],[50.971914,11.324566,4,4],[50.971885,11.324888,2.8,2.5],[50.971892,11.324971,3,3.8],[50.971773,11.325861,4.3,4],[50.971946,11.324575,2,2.8],[50.971932,11.324817,2.8,4],[50.971943,11.324907,2.8,3],[50.971987,11.32492,2.8,3.3],[50.972021,11.324842,3,4.8],[50.971907,11.325716,2.8,3.8],[50.972014,11.324927,2.8,2.3],[50.972014,11.325152,3,3.3],[50.972099,11.3246,2.8,2.3],[50.972078,11.324793,2.3,2.8],[50.972067,11.324867,4.8,3],[50.972065,11.324918,3,2.5],[50.972095,11.324727,3.3,3],[50.972052,11.325074,2.5,3],[50.972068,11.32503,3.8,5.5],[50.972069,11.32496,3.3,2.8],[50.972037,11.325163,3,1.8],[50.971951,11.326041,2,7.3],[50.97209,11.324865,4.5,1.8],[50.972125,11.32473,3.5,5],[50.97194,11.326091,2.8,2],[50.972131,11.324887,6,7.8],[50.972027,11.325518,2.8,2.5],[50.97211,11.324952,3,4.3],[50.972158,11.324741,2.5,4],[50.972048,11.325524,2.8,2],[50.972136,11.324965,2.5,2.5],[50.97216,11.324831,3,2.8],[50.972166,11.324918,3.3,3.3],[50.972162,11.324953,3,3.3],[50.972177,11.324828,3,2],[50.972079,11.32583,2,2.3],[50.972211,11.325005,3.3,2.5],[50.972231,11.324886,1.5,2.3],[50.972279,11.324639,3,4],[50.972193,11.325459,3.3,3.3],[50.972316,11.32465,2.8,4.3],[50.972249,11.325483,3.8,2],[50.972378,11.324667,3,3.8],[50.972277,11.325424,2.8,3.5],[50.972268,11.325483,3.8,2.5],[50.97224,11.325854,3,7],[50.972289,11.32551,2.3,2],[50.972298,11.325487,2.5,2.5],[50.972411,11.324671,2.3,3],[50.972174,11.326368,3,2],[50.972321,11.325503,3.3,3.5],[50.972282,11.325798,2.8,3.3],[50.972321,11.325531,1,3.3],[50.972436,11.324679,2.8,2.3],[50.972307,11.325688,2.8,2.8],[50.972416,11.325423,12.1,14.3],[50.972381,11.325358,8.5,8.3],[50.972356,11.325522,3.8,4.5],[50.972304,11.32593,2,3],[50.972388,11.325541,3.8,2.3],[50.9724,11.325697,1.5,3],[50.972419,11.325586,1.5,3],[50.972427,11.325551,3,3.3],[50.972579,11.324729,3.3,2.3],[50.972492,11.325455,2,2.5],[50.972626,11.324757,3.3,3.5],[50.972748,11.324825,2.3,2],[50.972768,11.324844,2.8,2.8],[50.972844,11.32489,3,3.3],[50.972882,11.324914,3.3,5.5],[50.972918,11.324935,2.8,3.3],[50.972693,11.326581,2.3,1.3],[50.972956,11.324963,2.5,2],[50.972779,11.326606,2.3,3.5],[50.973043,11.325011,3.3,6.3],[50.972832,11.326618,2.3,2],[50.972902,11.326637,2.5,4.5],[50.973185,11.325096,4,12.3],[50.973283,11.325158,2.8,2.8],[50.973202,11.32672,2.8,2],[50.973222,11.326724,2.5,2],[50.973479,11.325284,2.5,3],[50.973499,11.325284,3.3,4.3],[50.97354,11.325313,2.8,3.3],[50.973603,11.325349,3.8,10.3],[50.973656,11.325384,2.5,3.3],[50.973689,11.325403,2.8,4.3],[50.973731,11.325429,3,5.3],[50.973775,11.325457,3,4.8],[50.973735,11.326876,1.8,3],[50.973792,11.326884,2.3,2],[50.973821,11.326891,2.3,2],[50.973971,11.326935,2.5,3.5],[50.974004,11.326942,2.5,3.8],[50.974176,11.325697,2.8,3.3],[50.974285,11.325761,2.8,4.5],[50.974355,11.3258,2.5,4]]};

  const BUILDING_IDS = {
    FUERSTENGRUFT: 243174107,
    RUSS_KAPELLE: 243174116,
    GEDAECHTNISHALLE: 204972865
  };

  // Canonical georeferenced building specs (from live OSM + 2015 map)
  const HERO_SPECS = {
    fuerstengruft: {
      osmId: BUILDING_IDS.FUERSTENGRUFT,
      name: 'Fürstengruft (Goethe & Schiller)',
      lat: 50.972646,
      lon: 11.325672,
      rotY: -16.03 * Math.PI / 180,
      height: 13.2,
      skipOuterCollider: true
    },
    russKapelle: {
      osmId: BUILDING_IDS.RUSS_KAPELLE,
      name: 'Russisch-Orthodoxe Kapelle',
      lat: 50.972526,
      lon: 11.325624,
      rotY: -15.85 * Math.PI / 180,
      height: 18.6,
      skipOuterCollider: false
    },
    gedaechtnishalle: {
      osmId: BUILDING_IDS.GEDAECHTNISHALLE,
      name: 'Gedächtnishalle (1879)',
      lat: 50.974162,
      lon: 11.326677,
      rotY: -11.95 * Math.PI / 180,
      height: 12.8,
      skipOuterCollider: false
    }
  };

  // Deterministic PRNG for repeatable meadow crosses, graves & foliage variation
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------------------------------------------------------------------
  // StaticMeshBatcher — batches boxes/quads by PBR material into low draw calls
  // ---------------------------------------------------------------------------
  function createStaticBatcher(THREE) {
    const buckets = new Map();
    const mat4 = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const scl = new THREE.Vector3();
    const v3 = new THREE.Vector3();
    const n3 = new THREE.Vector3();
    const nMat = new THREE.Matrix3();
    const unitBox = new THREE.BoxGeometry(1, 1, 1);

    function getBucket(mat) {
      let b = buckets.get(mat);
      if (!b) {
        b = { mat, pos: [], nor: [], uv: [], idx: [], vCount: 0 };
        buckets.set(mat, b);
      }
      return b;
    }

    function appendTransformed(mat, geo, matrix) {
      const b = getBucket(mat);
      const pAttr = geo.attributes.position;
      const nAttr = geo.attributes.normal;
      const uAttr = geo.attributes.uv;
      const idxAttr = geo.index;
      nMat.getNormalMatrix(matrix);
      const base = b.vCount;
      for (let i = 0; i < pAttr.count; i++) {
        v3.fromBufferAttribute(pAttr, i).applyMatrix4(matrix);
        b.pos.push(v3.x, v3.y, v3.z);
        n3.fromBufferAttribute(nAttr, i).applyMatrix3(nMat).normalize();
        b.nor.push(n3.x, n3.y, n3.z);
        if (uAttr) b.uv.push(uAttr.getX(i), uAttr.getY(i));
        else b.uv.push(0, 0);
      }
      if (idxAttr) {
        for (let i = 0; i < idxAttr.count; i++) b.idx.push(base + idxAttr.getX(i));
      } else {
        for (let i = 0; i < pAttr.count; i++) b.idx.push(base + i);
      }
      b.vCount += pAttr.count;
    }

    function addBox(mat, x0, x1, y0, y1, z0, z1, uvScale = 0.25) {
      const sx = Math.abs(x1 - x0), sy = Math.abs(y1 - y0), sz = Math.abs(z1 - z0);
      if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) return;
      pos.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
      quat.identity();
      scl.set(sx, sy, sz);
      mat4.compose(pos, quat, scl);
      // Scale UVs roughly by world dimensions on box faces
      const b = getBucket(mat);
      const pAttr = unitBox.attributes.position;
      const nAttr = unitBox.attributes.normal;
      const idxAttr = unitBox.index;
      const base = b.vCount;
      for (let i = 0; i < pAttr.count; i++) {
        v3.fromBufferAttribute(pAttr, i).applyMatrix4(mat4);
        b.pos.push(v3.x, v3.y, v3.z);
        const nx = nAttr.getX(i), ny = nAttr.getY(i), nz = nAttr.getZ(i);
        b.nor.push(nx, ny, nz);
        if (Math.abs(ny) > 0.5) b.uv.push(v3.x * uvScale, v3.z * uvScale);
        else if (Math.abs(nx) > 0.5) b.uv.push(v3.z * uvScale, v3.y * uvScale);
        else b.uv.push(v3.x * uvScale, v3.y * uvScale);
      }
      for (let i = 0; i < idxAttr.count; i++) b.idx.push(base + idxAttr.getX(i));
      b.vCount += pAttr.count;
    }

    function addCenteredBox(mat, cx, cy, cz, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
      if (sx < 1e-4 || sy < 1e-4 || sz < 1e-4) return;
      pos.set(cx, cy, cz);
      euler.set(rx, ry, rz, 'YXZ');
      quat.setFromEuler(euler);
      scl.set(sx, sy, sz);
      mat4.compose(pos, quat, scl);
      appendTransformed(mat, unitBox, mat4);
    }

    function flush(targetGroup, disposables) {
      for (const b of buckets.values()) {
        if (!b.vCount) continue;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
        g.setIndex(b.idx);
        g.computeBoundingSphere();
        const m = new THREE.Mesh(g, b.mat);
        const isGlass = !!b.mat.transparent;
        m.castShadow = !isGlass;
        m.receiveShadow = true;
        if (isGlass) m.renderOrder = 2;
        targetGroup.add(m);
        disposables.push(g);
      }
      buckets.clear();
      unitBox.dispose();
    }

    return { addBox, addCenteredBox, appendTransformed, flush };
  }

  // ---------------------------------------------------------------------------
  // Procedural PBR Material & High-Res CanvasTexture Pool (Zero 404s!)
  // ---------------------------------------------------------------------------
  function createMaterialPool(THREE, maxAnisotropy) {
    const textures = [];
    const materials = [];
    const aniso = Math.min(8, Math.max(1, maxAnisotropy || 4));

    function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      drawFn(ctx, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = aniso;
      if (repeatX !== 1 || repeatY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
      } else {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
      }
      textures.push(tex);
      return tex;
    }

    function stdMat(opts) {
      const m = new THREE.MeshStandardMaterial(opts);
      materials.push(m);
      return m;
    }

    // 1. Warm Ochre-Cream Stucco (Fürstengruft exterior — Photos 1, 3, 9, 13)
    const stuccoTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#dfc8ab';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(101);
      for (let i = 0; i < 1600; i++) {
        const v = 200 + Math.floor((r() - 0.5) * 28);
        ctx.fillStyle = `rgba(${v},${v - 18},${v - 42},0.18)`;
        ctx.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4);
      }
    });

    // 2. Dark Slate Roof Shingles (Fürstengruft hipped roof & Oktogon cap)
    const slateTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4f5258';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(202);
      const rows = 16, cols = 8;
      const rh = h / rows, cw = w / cols;
      for (let row = 0; row < rows; row++) {
        const ox = (row % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const sh = 68 + Math.floor(r() * 32);
          ctx.fillStyle = `rgb(${sh},${sh + 2},${sh + 7})`;
          ctx.fillRect(col * cw + ox + 1, row * rh + 1, cw - 2, rh - 2);
        }
      }
    });

    // 3. Alternating Ochre-Yellow & Terracotta-Red Banded Brick (Russian Chapel — Photos 11, 12, 15!)
    const russianBrickTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      const bandH = 32;
      const r = mulberry32(303);
      for (let y = 0; y < h; y += bandH) {
        const isRed = ((y / bandH) | 0) % 2 === 1;
        ctx.fillStyle = isRed ? '#a84b2c' : '#cf9237';
        ctx.fillRect(0, y, w, bandH);
        // Subtle horizontal mortar courses inside each band
        ctx.strokeStyle = isRed ? 'rgba(72,26,14,0.32)' : 'rgba(120,76,22,0.28)';
        ctx.lineWidth = 1.5;
        for (let cy = y + 8; cy < y + bandH; cy += 8) {
          ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
        }
        for (let i = 0; i < 45; i++) {
          ctx.fillStyle = isRed ? 'rgba(130,48,22,0.22)' : 'rgba(220,170,75,0.20)';
          ctx.fillRect(r() * w, y + r() * bandH, 10 + r() * 14, 6);
        }
      }
    });

    // 4. Ribbed Verdigris-Gold Onion Dome Texture (Russian Chapel — Photos 1, 11, 15!)
    const onionDomeTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#d8b24c');
      grad.addColorStop(0.35, '#9ea95a');
      grad.addColorStop(0.68, '#b8a948');
      grad.addColorStop(1.0, '#6a794c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // 16 vertical gilded ribs with subtle floral filigree bands
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = 'rgba(245,214,112,0.52)';
        ctx.fillRect(x, 0, 4, h);
        ctx.fillStyle = 'rgba(42,52,32,0.34)';
        ctx.fillRect(x + 4, 0, 2, h);
      }
      ctx.strokeStyle = 'rgba(255,226,130,0.45)';
      ctx.lineWidth = 2;
      for (let y = 36; y < h - 24; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    });

    // 5. Yellow-Ochre Ashlar Sandstone (Gedächtnishalle — Photos 17 & 21!)
    const ashlarTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#c8ae7e';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(404);
      const rows = 10, rh = h / rows;
      for (let row = 0; row < rows; row++) {
        let x = -Math.floor(r() * 24);
        while (x < w) {
          const bw = 34 + Math.floor(r() * 34);
          const v = Math.floor((r() - 0.5) * 26);
          ctx.fillStyle = `rgb(${198 + v},${172 + v},${126 + Math.floor(v * 0.8)})`;
          ctx.fillRect(x + 1, row * rh + 1, bw - 2, rh - 2);
          ctx.strokeStyle = 'rgba(92,76,52,0.36)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 1, row * rh + 1, bw - 2, rh - 2);
          x += bw;
        }
      }
    });

    // 6. Weathered Limestone Rubble Perimeter Wall (Photos 10, 14, 16)
    const rubbleWallTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#b4ae9f';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(505);
      for (let row = 0; row < 12; row++) {
        const y = row * (h / 12);
        let x = 0;
        while (x < w) {
          const bw = 20 + Math.floor(r() * 28);
          const bh = (h / 12) - 2;
          const g = 148 + Math.floor(r() * 48);
          ctx.fillStyle = `rgb(${g + 6},${g + 3},${g - 6})`;
          ctx.fillRect(x + 1, y + 1, bw - 2, bh);
          ctx.strokeStyle = 'rgba(72,68,58,0.42)';
          ctx.strokeRect(x + 1, y + 1, bw - 2, bh);
          x += bw;
        }
      }
      // Subtle moss & weathering along bottom/top
      const mg = ctx.createLinearGradient(0, h * 0.72, 0, h);
      mg.addColorStop(0, 'rgba(78,94,58,0)');
      mg.addColorStop(1, 'rgba(66,82,46,0.34)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
    });

    // 7. Fürstengruft Geometric Inlaid Stone Floor (Photos 2 & 7!)
    const gruftFloorTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#a89f8d';
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.5;
      // Outer warm ochre border
      ctx.strokeStyle = '#c49d5e';
      ctx.lineWidth = 22;
      ctx.strokeRect(24, 24, w - 48, h - 48);
      ctx.strokeStyle = '#3b3c3f';
      ctx.lineWidth = 6;
      ctx.strokeRect(42, 42, w - 84, h - 84);
      // Interlaced octagonal diamond bands
      ctx.save();
      ctx.translate(cx, cy);
      for (const rot of [0, Math.PI / 4]) {
        ctx.save();
        ctx.rotate(rot);
        ctx.strokeStyle = '#b98b49';
        ctx.lineWidth = 18;
        ctx.strokeRect(-155, -155, 310, 310);
        ctx.strokeStyle = '#36383c';
        ctx.lineWidth = 6;
        ctx.strokeRect(-142, -142, 284, 284);
        ctx.restore();
      }
      // Corner terracotta star inlays
      for (const [sx, sy] of [[-165,-165],[165,-165],[-165,165],[165,165]]) {
        ctx.fillStyle = '#a65c3b';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 26); ctx.lineTo(sx + 26, sy);
        ctx.lineTo(sx, sy + 26); ctx.lineTo(sx - 26, sy);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d4b47c';
        ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
      }
      // Central circular dark-grey stone ring around crypt well
      ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.fillStyle = '#47494e'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fillStyle = '#c8aa74'; ctx.fill();
      ctx.restore();
    });

    // 8. Fürstengruft Golden Painted Vault Lunette with Crowned "CA" Monogram (Photos 2 & 7!)
    const goldenVaultTex = makeCanvasTex(512, 256, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.85, 20, w * 0.5, h * 0.5, w * 0.55);
      grad.addColorStop(0, '#ffe878');
      grad.addColorStop(0.55, '#ecc246');
      grad.addColorStop(1, '#c88c24');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Red/terracotta classical arch trim
      ctx.strokeStyle = '#a3442a';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(w * 0.5, h, h - 10, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#6c4918';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(w * 0.5, h, h - 22, Math.PI, 0); ctx.stroke();
      // Center medallion with crowned CA (Carl August) monogram
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.54, 62, 0, Math.PI * 2);
      ctx.fillStyle = '#d4a337'; ctx.fill();
      ctx.strokeStyle = '#9c3e26'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#fff8dc';
      ctx.font = 'bold 46px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('CA', w * 0.5, h * 0.58);
      // Small crown above CA
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 18, h * 0.39);
      ctx.lineTo(w * 0.5 - 12, h * 0.30);
      ctx.lineTo(w * 0.5, h * 0.36);
      ctx.lineTo(w * 0.5 + 12, h * 0.30);
      ctx.lineTo(w * 0.5 + 18, h * 0.39);
      ctx.closePath(); ctx.fill();
    });

    // 9. Star-Spangled Sky-Blue Octagonal Dome Ceiling (Photo 2!)
    const starryDomeTex = makeCanvasTex(512, 512, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.5);
      grad.addColorStop(0, '#9db4cc');
      grad.addColorStop(0.7, '#7d94b0');
      grad.addColorStop(1, '#5d7390');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(707);
      // Regular rings of golden stars matching Photo 2
      for (let ring = 1; ring <= 6; ring++) {
        const rad = ring * 36;
        const n = ring * 8;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + ring * 0.2;
          const sx = w * 0.5 + Math.cos(a) * rad;
          const sy = h * 0.5 + Math.sin(a) * rad;
          ctx.fillStyle = r() > 0.25 ? '#ffe794' : '#f4cf64';
          ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    });

    // 10. Semicircular Radial Fanlight Window Texture (Fürstengruft lunettes & Oktogon!)
    const lunetteTex = makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#dce8f2';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#383d44';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(w * 0.5, h, h - 4, Math.PI, 0); ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(w * 0.5, h, h * 0.45, Math.PI, 0); ctx.stroke();
      for (let i = 1; i < 12; i++) {
        const a = Math.PI + (i / 12) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h);
        ctx.lineTo(w * 0.5 + Math.cos(a) * h, h + Math.sin(a) * h);
        ctx.stroke();
      }
    });

    // 11. Warm Gravel Forecourt & Cemetery Paths
    const gravelTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#c5b49b';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(808);
      for (let i = 0; i < 2400; i++) {
        const v = 155 + Math.floor(r() * 58);
        ctx.fillStyle = `rgb(${v + 12},${v + 2},${v - 14})`;
        ctx.fillRect(r() * w, r() * h, 2, 2);
      }
    });

    // 12. Bark texture for tree trunks
    const barkTex = makeCanvasTex(128, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4e4235';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(909);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(34,27,20,0.45)' : 'rgba(98,86,68,0.32)';
        ctx.fillRect(r() * w, r() * h, 2 + r() * 4, 24 + r() * 46);
      }
      // Subtle moss streaks
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = 'rgba(72,96,48,0.28)';
        ctx.fillRect(r() * w, h * 0.55 + r() * h * 0.45, 4 + r() * 8, 20 + r() * 35);
      }
    });

    // 13. Spring-Summer Leaf Canopy Texture
    const foliageTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4a7c38';
      ctx.fillRect(0, 0, w, h);
      const r = mulberry32(1010);
      for (let i = 0; i < 900; i++) {
        const pick = r();
        ctx.fillStyle = pick < 0.35 ? '#356026' : (pick < 0.75 ? '#548b3d' : '#74a84e');
        ctx.beginPath();
        ctx.ellipse(r() * w, r() * h, 4 + r() * 8, 3 + r() * 6, r() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Helper for crisp readable monument & historical wayfinding plaques
    function makePlaqueMaterial(title, subtitle, bg = '#272b30', fg = '#f2e8cf', border = '#c8aa68') {
      const tex = makeCanvasTex(512, 192, (ctx, w, h) => {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = border;
        ctx.lineWidth = 8;
        ctx.strokeRect(8, 8, w - 16, h - 16);
        ctx.fillStyle = fg;
        ctx.font = 'bold 28px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, w * 0.5, subtitle ? h * 0.38 : h * 0.5, w - 44);
        if (subtitle) {
          ctx.font = '20px Georgia, serif';
          ctx.fillStyle = '#d8cfb8';
          ctx.fillText(subtitle, w * 0.5, h * 0.68, w - 44);
        }
      });
      return stdMat({ map: tex, roughness: 0.55, metalness: 0.25 });
    }

    const pool = {
      stucco: stdMat({ map: stuccoTex, roughness: 0.86, metalness: 0.02 }),
      stuccoTrim: stdMat({ color: 0xebd8be, roughness: 0.78, metalness: 0.02 }),
      travertine: stdMat({ color: 0xc9beab, roughness: 0.84, metalness: 0.04 }),
      slateRoof: stdMat({ map: slateTex, roughness: 0.72, metalness: 0.14 }),
      zincRoof: stdMat({ color: 0x6b737a, roughness: 0.52, metalness: 0.42 }),
      russianBrick: stdMat({ map: russianBrickTex, roughness: 0.80, metalness: 0.05 }),
      onionDome: stdMat({ map: onionDomeTex, roughness: 0.28, metalness: 0.74 }),
      gildedGold: stdMat({ color: 0xe6be54, roughness: 0.26, metalness: 0.88 }),
      copperGreen: stdMat({ color: 0x5c8574, roughness: 0.52, metalness: 0.45 }),
      ashlar: stdMat({ map: ashlarTex, roughness: 0.85, metalness: 0.03 }),
      rubbleWall: stdMat({ map: rubbleWallTex, roughness: 0.92, metalness: 0.02 }),
      sandstone: stdMat({ color: 0xbda988, roughness: 0.88, metalness: 0.02 }),
      mossyStone: stdMat({ color: 0x8f907a, roughness: 0.92, metalness: 0.02 }),
      redSandstone: stdMat({ color: 0x9c6e62, roughness: 0.86, metalness: 0.03 }),
      darkGranite: stdMat({ color: 0x2c3035, roughness: 0.42, metalness: 0.18 }),
      whiteMarble: stdMat({ color: 0xeeebe3, roughness: 0.38, metalness: 0.05 }),
      wroughtIron: stdMat({ color: 0x23272c, roughness: 0.46, metalness: 0.72 }),
      darkBronze: stdMat({ color: 0x38362e, roughness: 0.42, metalness: 0.68 }),
      darkDoor: stdMat({ color: 0x3a2d24, roughness: 0.66, metalness: 0.12 }),
      sarcophagusOak: stdMat({ color: 0x573a24, roughness: 0.54, metalness: 0.14 }),
      woodBench: stdMat({ color: 0xd9ccb2, roughness: 0.78, metalness: 0.04 }),
      gruftFloor: stdMat({ map: gruftFloorTex, roughness: 0.56, metalness: 0.08 }),
      cryptStone: stdMat({ color: 0xa59a87, roughness: 0.88, metalness: 0.03 }),
      hallWall: stdMat({ color: 0xd6c086, roughness: 0.80, metalness: 0.02 }),
      pierGrey: stdMat({ color: 0x9c9d9a, roughness: 0.72, metalness: 0.04 }),
      runnerCarpet: stdMat({ color: 0x262936, roughness: 0.94, metalness: 0.0 }),
      goldenVault: stdMat({ map: goldenVaultTex, roughness: 0.52, metalness: 0.18, emissive: 0x5a4210, emissiveIntensity: 0.35 }),
      starryDome: stdMat({ map: starryDomeTex, roughness: 0.62, metalness: 0.12, emissive: 0x2b3e56, emissiveIntensity: 0.32 }),
      lunetteGlass: stdMat({ map: lunetteTex, roughness: 0.25, metalness: 0.12, emissive: 0x8ea8c2, emissiveIntensity: 0.36 }),
      vitrineGlass: stdMat({ color: 0xcbe0eb, roughness: 0.12, metalness: 0.08, transparent: true, opacity: 0.34, depthWrite: false }),
      lanternGlow: stdMat({ color: 0xffe4a8, emissive: 0xffb84d, emissiveIntensity: 1.2, roughness: 0.3 }),
      gravel: stdMat({ map: gravelTex, roughness: 0.95, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
      hedge: stdMat({ map: foliageTex, color: 0x3b6c2c, roughness: 0.92, metalness: 0.0 }),
      bark: stdMat({ map: barkTex, roughness: 0.94, metalness: 0.0 }),
      canopy: stdMat({ map: foliageTex, color: 0xffffff, roughness: 0.86, metalness: 0.0 }),
      wildflower: stdMat({ color: 0xf4f2de, roughness: 0.85, metalness: 0.0 }),
      makePlaqueMaterial,
      dispose() {
        for (const m of materials) m.dispose();
        for (const t of textures) t.dispose();
        materials.length = 0;
        textures.length = 0;
      }
    };
    return pool;
  }

  // ---------------------------------------------------------------------------
  // Local-Space Building Kit (Walkable Quads, Oriented Colliders, Doors)
  // ---------------------------------------------------------------------------
  function createSiteKit(THREE, { id, cx, baseY, cz, rotY, mats, registerWalkableQuad, registerInteriorCollider }) {
    const group = new THREE.Group();
    group.name = `Friedhof_${id}`;
    group.position.set(cx, baseY, cz);
    group.rotation.y = rotY;

    const batch = createStaticBatcher(THREE);
    const disposables = [];
    const doors = [];

    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    const ux = cosR, uz = -sinR; // local +X in world XZ
    const vx = sinR, vz = cosR;  // local +Z in world XZ

    function toWorld(lx, lz) {
      return { wx: cx + lx * ux + lz * vx, wz: cz + lx * uz + lz * vz };
    }

    function regFloor(x0, x1, z0, z1, yLocal0, yLocal1 = yLocal0, slopeAxis = 'flat', wheelchairAllowed = true, allowBelowTerrain = false) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const { wx, wz } = toWorld((minX + maxX) * 0.5, (minZ + maxZ) * 0.5);
      const q = {
        cx: wx, cz: wz, ux, uz, vx, vz,
        halfU: (maxX - minX) * 0.5,
        halfV: (maxZ - minZ) * 0.5,
        y0: baseY + yLocal0,
        y1: baseY + yLocal1,
        slopeAxis,
        wheelchairAllowed,
        kind: 'friedhof_floor',
        multiStory: true,
        allowBelowTerrain
      };
      if (typeof registerWalkableQuad === 'function') registerWalkableQuad(q);
      return q;
    }

    function regWallCollider(x0, x1, y0, y1, z0, z1, extra) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const { wx, wz } = toWorld((minX + maxX) * 0.5, (minZ + maxZ) * 0.5);
      const col = Object.assign({
        cx: wx, cz: wz, ux, uz, vx, vz,
        halfU: Math.max(0.06, (maxX - minX) * 0.5),
        halfV: Math.max(0.06, (maxZ - minZ) * 0.5),
        yMin: baseY + Math.min(y0, y1),
        yMax: baseY + Math.max(y0, y1),
        friedhofId: id
      }, extra || {});
      if (typeof registerInteriorCollider === 'function') registerInteriorCollider(col);
      return col;
    }

    function regOrientedCollider(lx, lz, halfLen, halfThick, dirX, dirZ, y0, y1) {
      const L = Math.hypot(dirX, dirZ) || 1;
      const dux = (dirX / L) * ux + (dirZ / L) * vx;
      const duz = (dirX / L) * uz + (dirZ / L) * vz;
      const { wx, wz } = toWorld(lx, lz);
      const col = {
        cx: wx, cz: wz,
        ux: dux, uz: duz,
        vx: -duz, vz: dux,
        halfU: Math.max(0.08, halfLen),
        halfV: Math.max(0.08, halfThick),
        yMin: baseY + Math.min(y0, y1),
        yMax: baseY + Math.max(y0, y1),
        friedhofId: id
      };
      if (typeof registerInteriorCollider === 'function') registerInteriorCollider(col);
      return col;
    }

    function addWall(mat, x0, x1, y0, y1, z0, z1, collide = true) {
      batch.addBox(mat, x0, x1, y0, y1, z0, z1);
      if (collide) regWallCollider(x0, x1, y0, y1, z0, z1);
    }

    function addSlab(mat, x0, x1, z0, z1, yTop, thick = 0.24, walkable = true, wheelchair = true, allowBelow = false) {
      batch.addBox(mat, x0, x1, yTop - thick, yTop, z0, z1);
      if (walkable) regFloor(x0, x1, z0, z1, yTop, yTop, 'flat', wheelchair, allowBelow);
    }

    function addStairFlight(x0, x1, z0, z1, yStart, yEnd, axis = 'v', mat = mats.travertine, allowBelow = false, nSteps = 0) {
      const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
      const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
      const rise = Math.abs(yEnd - yStart);
      const steps = nSteps || Math.max(4, Math.min(24, Math.round(rise / 0.175)));
      const dy = (yEnd - yStart) / steps;
      for (let i = 0; i < steps; i++) {
        const yStepTop = yStart + (i + 1) * dy;
        const yStepBot = Math.min(yStart, yEnd) - 0.18;
        if (axis === 'v') {
          const sz0 = minZ + (maxZ - minZ) * (i / steps);
          const sz1 = minZ + (maxZ - minZ) * ((i + 1) / steps);
          batch.addBox(mat, minX, maxX, yStepBot, yStepTop, sz0, sz1);
        } else {
          const sx0 = minX + (maxX - minX) * (i / steps);
          const sx1 = minX + (maxX - minX) * ((i + 1) / steps);
          batch.addBox(mat, sx0, sx1, yStepBot, yStepTop, minZ, maxZ);
        }
      }
      regFloor(minX, maxX, minZ, maxZ, yStart, yEnd, axis, false, allowBelow);
    }

    function addDoubleDoor({ doorId, x, y, z, width, height, mat, label }) {
      const leafW = width * 0.5 - 0.03;
      const thick = 0.09;
      const gL = new THREE.Group();
      gL.position.set(x - width * 0.5, y, z);
      const gR = new THREE.Group();
      gR.position.set(x + width * 0.5, y, z);
      const geo = new THREE.BoxGeometry(leafW, height, thick);
      disposables.push(geo);

      const mL = new THREE.Mesh(geo, mat);
      mL.position.set(leafW * 0.5, height * 0.5, 0);
      mL.castShadow = true; mL.receiveShadow = true;
      gL.add(mL);

      const mR = new THREE.Mesh(geo, mat);
      mR.position.set(-leafW * 0.5, height * 0.5, 0);
      mR.castShadow = true; mR.receiveShadow = true;
      gR.add(mR);

      // Brass handles + classical recessed panel trim on both leaves
      const handleGeo = new THREE.BoxGeometry(0.05, 0.24, 0.16);
      disposables.push(handleGeo);
      const hL = new THREE.Mesh(handleGeo, mats.gildedGold);
      hL.position.set(leafW - 0.14, 1.12, 0);
      const hR = new THREE.Mesh(handleGeo, mats.gildedGold);
      hR.position.set(-leafW + 0.14, 1.12, 0);
      gL.add(hL); gR.add(hR);

      group.add(gL, gR);
      const { wx, wz } = toWorld(x, z);
      const collider = regWallCollider(x - width * 0.5, x + width * 0.5, y, y + height, z - 0.14, z + 0.14, { doorId });
      const d = { id: doorId, label, wx, wz, yWorld: baseY + y, open: false, angle: 0, gL, gR, collider };
      doors.push(d);
      return d;
    }

    return {
      group, batch, disposables, doors, toWorld,
      regFloor, regWallCollider, regOrientedCollider,
      addWall, addSlab, addStairFlight, addDoubleDoor
    };
  }

  // ---------------------------------------------------------------------------
  // 1. FÜRSTENGRUFT (way/243174107) — Exterior + Walkable Upper Hall + Crypt!
  // ---------------------------------------------------------------------------
  function buildFuerstengruft(THREE, ctx, spec) {
    const [cx, cz] = ctx.llToXZ(spec.lat, spec.lon);
    const baseY = ctx.groundY(cx, cz);
    const kit = createSiteKit(THREE, {
      id: 'fuerstengruft', cx, baseY, cz, rotY: spec.rotY,
      mats: ctx.mats,
      registerWalkableQuad: ctx.registerWalkableQuad,
      registerInteriorCollider: ctx.registerInteriorCollider
    });
    const { group, batch, disposables, toWorld, addWall, addSlab, addStairFlight, addDoubleDoor, regWallCollider, regOrientedCollider } = kit;
    const m = ctx.mats;

    // Elevations relative to Fürstengruft terrace forecourt (y = 0)
    const Y_FORE = 0.0;
    const Y_HALL = 0.85;
    const Y_CORNICE = 6.45;
    const Y_DRUM_BOT = 7.45;
    const Y_DRUM_TOP = 9.95;
    const Y_ROOF_APEX = 11.75;
    const Y_CRYPT = -2.85;

    // Main temple body dimensions (matches OSM 17.04m E-W x 19.03m N-S incl. 2.5m portico)
    const HW = 8.45;   // x: -8.45 .. +8.45
    const ZN = -7.05;  // main North facade wall
    const ZS = +9.45;  // main South wall (meets Russian Chapel)
    const ZP = -9.55;  // North Tuscan portico front edge
    const TW = 0.56;   // exterior wall thickness

    // A. DEEP TRAVERTINE PLINTH SKIRT (anchors cleanly on sloped DGM hill, leaves South-East crypt interior hollow)
    batch.addBox(m.travertine, -HW - 0.16, HW + 0.16, -4.4, Y_HALL + 0.04, ZN - 0.14, ZN + 0.45);
    batch.addBox(m.travertine, -HW - 0.16, HW + 0.16, -4.4, Y_HALL + 0.04, ZS - 0.45, ZS + 0.16);
    batch.addBox(m.travertine, -HW - 0.16, -HW + 0.45, -4.4, Y_HALL + 0.04, ZN, ZS);
    batch.addBox(m.travertine, HW - 0.45, HW + 0.16, -4.4, Y_HALL + 0.04, ZN, ZS);
    // Portico plinth
    batch.addBox(m.travertine, -4.45, +4.45, -3.5, Y_HALL, ZP - 0.10, ZN + 0.10);

    // B. CURVED GRAVEL FORECOURT, CLIPPED GREEN HEDGES, BENCHES & TERRACE STAIRCASE (Photos 1, 9, 13, 17, 19)
    // Sample real hillside drop at the foot of the monumental North terrace stairs (z = -24.5)
    const stairFootW = toWorld(0, -24.5);
    const yFootRel = Math.max(-2.9, Math.min(-0.65, ctx.groundY(stairFootW.wx, stairFootW.wz) - baseY));

    // Gravel forecourt slab (wheelchair-accessible from East & West flanking ramps!)
    addSlab(m.gravel, -12.8, +12.8, -17.6, -9.4, Y_FORE + 0.04, 0.22, true, true, false);
    // Flanking gravel walkways along West & East sides of Fürstengruft connecting to Russian Chapel
    addSlab(m.gravel, -12.8, -8.5, -10.0, +12.0, Y_FORE + 0.04, 0.22, true, true, false);
    addSlab(m.gravel, +8.5, +12.8, -10.0, +12.0, Y_FORE + 0.04, 0.22, true, true, false);
    // Smooth barrier-free sloped gravel ramps sweeping from lower northern paths up onto the terrace forecourt (Photos 1 & 13)
    for (const [rx0, rx1] of [[-12.8, -9.2], [+9.2, +12.8]]) {
      const rampStartW = toWorld((rx0 + rx1) * 0.5, -25.2);
      const yRampFoot = Math.max(-2.9, Math.min(-0.25, ctx.groundY(rampStartW.wx, rampStartW.wz) - baseY));
      const rampLen = 7.8; // z = -25.2 -> -17.4
      const tilt = Math.atan2(Y_FORE + 0.04 - yRampFoot, rampLen);
      batch.addCenteredBox(m.gravel, (rx0 + rx1) * 0.5, (yRampFoot + Y_FORE + 0.04) * 0.5 - 0.10, -21.3, rx1 - rx0, 0.20, Math.hypot(rampLen, Y_FORE + 0.04 - yRampFoot), -tilt, 0, 0);
      kit.regFloor(rx0, rx1, -25.2, -17.4, yRampFoot, Y_FORE + 0.04, 'v', true, false);
    }

    // Wide Monumental Stone Terrace Staircase (z = -24.5 -> -17.4, wheelchairAllowed = false)
    addStairFlight(-2.35, +2.35, -24.5, -17.4, yFootRel, Y_FORE + 0.04, 'v', m.travertine, false, 14);
    // Low stone cheek walls + dark wrought-iron handrails framing terrace staircase (Photo 13!)
    for (const side of [-1, 1]) {
      const sx = side * 2.52;
      batch.addBox(m.travertine, sx - 0.22, sx + 0.22, yFootRel - 0.6, Y_FORE + 0.55, -24.6, -17.2);
      batch.addCenteredBox(m.wroughtIron, sx, (yFootRel + Y_FORE) * 0.5 + 0.85, -20.95, 0.06, 0.06, 7.6, Math.atan2(Y_FORE - yFootRel, 7.1), 0, 0);
      regWallCollider(sx - 0.24, sx + 0.24, yFootRel - 0.5, Y_FORE + 1.1, -24.6, -17.3);
    }

    // Neatly Trimmed Spring-Green Boxwood / Hornbeam Hedges flanking the terrace & portico (Photos 1, 9, 13!)
    addWall(m.hedge, -8.9, -2.85, Y_FORE, Y_FORE + 1.25, -17.7, -16.9, true);
    addWall(m.hedge, +2.85, +8.9, Y_FORE, Y_FORE + 1.25, -17.7, -16.9, true);
    // Low hedges right beside the portico steps (Photo 13!)
    addWall(m.hedge, -8.4, -2.55, Y_FORE, Y_FORE + 1.35, -11.2, -10.4, true);
    addWall(m.hedge, +2.55, +8.4, Y_FORE, Y_FORE + 1.35, -11.2, -10.4, true);

    // Two iconic pale wooden park benches on North-West terrace rim (exact spot in Aerial Photo 1!)
    for (const bx of [-5.8, -3.7]) {
      batch.addBox(m.woodBench, bx - 0.85, bx + 0.85, Y_FORE + 0.44, Y_FORE + 0.52, -16.3, -15.85);
      batch.addBox(m.woodBench, bx - 0.85, bx + 0.85, Y_FORE + 0.56, Y_FORE + 0.92, -16.38, -16.30);
      batch.addBox(m.wroughtIron, bx - 0.72, bx - 0.64, Y_FORE, Y_FORE + 0.50, -16.32, -15.88);
      batch.addBox(m.wroughtIron, bx + 0.64, bx + 0.72, Y_FORE, Y_FORE + 0.50, -16.32, -15.88);
    }

    // C. NORTH TUSCAN PORTICO, STEPS, PEDIMENT & INTERACTIVE DOUBLE DOOR (Photos 1, 9, 13!)
    // 5 wide pale stone portico entrance steps (0.0 -> 0.85)
    addStairFlight(-2.35, +2.35, -10.85, -9.25, Y_FORE + 0.04, Y_HALL, 'v', m.travertine, false, 6);
    // Portico porch floor slab (overlaps steps and threshold cleanly)
    addSlab(m.travertine, -4.35, +4.35, -9.45, ZN + 0.55, Y_HALL, 0.24, true, false, false);

    // 4 Tapered Tuscan Columns (exact spacing: outer pair ±3.75, inner pair ±1.68 — Photo 13!)
    const colGeo = new THREE.CylinderGeometry(0.32, 0.38, Y_CORNICE - Y_HALL - 0.72, 18);
    disposables.push(colGeo);
    for (const cxCol of [-3.75, -1.68, +1.68, +3.75]) {
      // Base plinth & torus
      batch.addBox(m.travertine, cxCol - 0.48, cxCol + 0.48, Y_HALL, Y_HALL + 0.28, ZP + 0.12, ZP + 1.08);
      const col = new THREE.Mesh(colGeo, m.stuccoTrim);
      col.position.set(cxCol, Y_HALL + 0.28 + (Y_CORNICE - Y_HALL - 0.72) * 0.5, ZP + 0.60);
      col.castShadow = true; col.receiveShadow = true;
      group.add(col);
      // Tuscan abacus cap
      batch.addBox(m.stuccoTrim, cxCol - 0.46, cxCol + 0.46, Y_CORNICE - 0.48, Y_CORNICE - 0.28, ZP + 0.14, ZP + 1.06);
      regWallCollider(cxCol - 0.40, cxCol + 0.40, Y_HALL, Y_CORNICE, ZP + 0.18, ZP + 1.02);
    }
    // Portico Entablature, Frieze & Triangular Pediment (ExtrudeGeometry)
    batch.addBox(m.stuccoTrim, -4.45, +4.45, Y_CORNICE - 0.30, Y_CORNICE + 0.42, ZP - 0.08, ZN + 0.25);
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-4.65, 0);
    pedShape.lineTo(+4.65, 0);
    pedShape.lineTo(0, 1.72);
    pedShape.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(pedShape, { depth: Math.abs(ZN - ZP) + 0.45, bevelEnabled: false });
    pedGeo.translate(0, Y_CORNICE + 0.42, ZP - 0.14);
    disposables.push(pedGeo);
    const pedMesh = new THREE.Mesh(pedGeo, m.stuccoTrim);
    pedMesh.castShadow = true; pedMesh.receiveShadow = true;
    group.add(pedMesh);
    // Dark slate pitched roof cap over portico pediment
    batch.addCenteredBox(m.slateRoof, -2.38, Y_CORNICE + 1.32, (ZP + ZN) * 0.5, 5.15, 0.14, Math.abs(ZN - ZP) + 0.75, 0, 0, +0.355);
    batch.addCenteredBox(m.slateRoof, +2.38, Y_CORNICE + 1.32, (ZP + ZN) * 0.5, 5.15, 0.14, Math.abs(ZN - ZP) + 0.75, 0, 0, -0.355);

    // D. EXTERIOR TEMPLE WALLS + SEMICIRCULAR LUNETTE FANLIGHT WINDOWS (Photos 1, 3, 9, 13!)
    // North facade (flanking main portal doorway x = -1.15..+1.15)
    addWall(m.stucco, -HW, -1.18, Y_HALL, Y_CORNICE, ZN, ZN + TW, true);
    addWall(m.stucco, +1.18, +HW, Y_HALL, Y_CORNICE, ZN, ZN + TW, true);
    addWall(m.stucco, -1.18, +1.18, Y_HALL + 3.25, Y_CORNICE, ZN, ZN + TW, true);
    // Semicircular fanlight above main double door
    const doorFanGeo = new THREE.CircleGeometry(1.06, 18, 0, Math.PI);
    disposables.push(doorFanGeo);
    const doorFan = new THREE.Mesh(doorFanGeo, m.lunetteGlass);
    doorFan.position.set(0, Y_HALL + 3.28, ZN - 0.04);
    doorFan.rotation.y = Math.PI;
    group.add(doorFan);
    // Interactive Swinging Dark Paneled Double Door!
    addDoubleDoor({
      doorId: 'fuerstengruft_main_door',
      x: 0, y: Y_HALL, z: ZN + TW * 0.5,
      width: 2.26, height: 3.18,
      mat: m.darkDoor,
      label: 'Eingang Fürstengruft (Goethe & Schiller)'
    });

    // West, East & South solid exterior walls
    addWall(m.stucco, -HW, -HW + TW, Y_HALL, Y_CORNICE, ZN, ZS, true);
    addWall(m.stucco, HW - TW, HW, Y_HALL, Y_CORNICE, ZN, ZS, true);
    addWall(m.stucco, -HW, HW, Y_HALL, Y_CORNICE, ZS - TW, ZS, true);

    // Classical projecting entablature cornice around all 4 facades
    batch.addBox(m.stuccoTrim, -HW - 0.28, HW + 0.28, Y_CORNICE - 0.25, Y_CORNICE + 0.25, ZN - 0.28, ZN + 0.35);
    batch.addBox(m.stuccoTrim, -HW - 0.28, HW + 0.28, Y_CORNICE - 0.25, Y_CORNICE + 0.25, ZS - 0.35, ZS + 0.28);
    batch.addBox(m.stuccoTrim, -HW - 0.28, -HW + 0.35, Y_CORNICE - 0.25, Y_CORNICE + 0.25, ZN - 0.28, ZS + 0.28);
    batch.addBox(m.stuccoTrim, HW - 0.35, HW + 0.28, Y_CORNICE - 0.25, Y_CORNICE + 0.25, ZN - 0.28, ZS + 0.28);

    // Exterior Pilasters + Semicircular Lunette Fanlights (3 on West, 3 on East, 2 on North — Photos 3 & 9!)
    const lunGeo = new THREE.CircleGeometry(0.95, 16, 0, Math.PI);
    disposables.push(lunGeo);
    for (const side of [-1, 1]) {
      const wx = side * (HW + 0.04);
      // Vertical pilasters dividing 3 bays
      for (const pz of [ZN + 0.45, -1.6, +4.0, ZS - 0.45]) {
        batch.addBox(m.stuccoTrim, side * HW - 0.12, side * HW + 0.12, Y_HALL, Y_CORNICE - 0.2, pz - 0.35, pz + 0.35);
      }
      // 3 Lunette windows visible both outside & inside!
      for (const lz of [-4.2, +1.2, +6.6]) {
        const lmExt = new THREE.Mesh(lunGeo, m.lunetteGlass);
        lmExt.position.set(wx, Y_HALL + 3.45, lz);
        lmExt.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        const lmInt = new THREE.Mesh(lunGeo, m.lunetteGlass);
        lmInt.position.set(side * (HW - TW - 0.04), Y_HALL + 3.45, lz);
        lmInt.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(lmExt, lmInt);
        batch.addBox(m.stuccoTrim, wx - 0.12, wx + 0.12, Y_HALL + 3.32, Y_HALL + 3.45, lz - 1.10, lz + 1.10);
      }
    }
    // 2 North flanking lunettes (x = ±6.15)
    for (const nx of [-6.15, +6.15]) {
      const lmN = new THREE.Mesh(lunGeo, m.lunetteGlass);
      lmN.position.set(nx, Y_HALL + 3.45, ZN - 0.04);
      lmN.rotation.y = Math.PI;
      group.add(lmN);
      batch.addBox(m.stuccoTrim, nx - 1.08, nx + 1.08, Y_HALL + 3.32, Y_HALL + 3.45, ZN - 0.14, ZN + 0.04);
    }

    // E. HIPPED DARK SLATE ROOF + CENTRAL OCTAGONAL CLERESTORY DRUM ("OKTOGON") + CROSS (Photos 1, 3, 9, 13!)
    const octCX = 0, octCZ = +1.20;
    // 4-sided truncated pyramid hipped roof (CylinderGeometry with 4 radial segments rotated 45 deg)
    const hipGeo = new THREE.CylinderGeometry(5.8, 12.4, Y_DRUM_BOT - Y_CORNICE + 0.45, 4, 1, false);
    hipGeo.rotateY(Math.PI / 4);
    disposables.push(hipGeo);
    const hipRoof = new THREE.Mesh(hipGeo, m.slateRoof);
    hipRoof.position.set(octCX, Y_CORNICE + (Y_DRUM_BOT - Y_CORNICE) * 0.5 + 0.15, octCZ);
    hipRoof.castShadow = true; hipRoof.receiveShadow = true;
    group.add(hipRoof);

    // Octagonal Clerestory Drum (radius 4.35m, height 2.5m) with 8 radial fanlights!
    const drumGeo = new THREE.CylinderGeometry(4.35, 4.45, Y_DRUM_TOP - Y_DRUM_BOT, 8);
    const drumEaveGeo = new THREE.CylinderGeometry(4.68, 4.52, 0.24, 8);
    const drumCapGeo = new THREE.ConeGeometry(4.65, Y_ROOF_APEX - Y_DRUM_TOP, 8);
    disposables.push(drumGeo, drumEaveGeo, drumCapGeo);
    const drumMesh = new THREE.Mesh(drumGeo, m.stucco);
    drumMesh.position.set(octCX, (Y_DRUM_BOT + Y_DRUM_TOP) * 0.5, octCZ);
    drumMesh.castShadow = true; drumMesh.receiveShadow = true;
    const drumEave = new THREE.Mesh(drumEaveGeo, m.stuccoTrim);
    drumEave.position.set(octCX, Y_DRUM_TOP + 0.06, octCZ);
    const drumCap = new THREE.Mesh(drumCapGeo, m.slateRoof);
    drumCap.position.set(octCX, Y_DRUM_TOP + 0.18 + (Y_ROOF_APEX - Y_DRUM_TOP) * 0.5, octCZ);
    drumCap.castShadow = true;
    group.add(drumMesh, drumEave, drumCap);

    // 8 Semicircular Fanlights around the exterior of the Oktogon drum!
    const octLunGeo = new THREE.CircleGeometry(0.92, 14, 0, Math.PI);
    disposables.push(octLunGeo);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const dist = 4.08;
      const lm = new THREE.Mesh(octLunGeo, m.lunetteGlass);
      lm.position.set(octCX + Math.sin(a) * dist, Y_DRUM_BOT + 0.92, octCZ + Math.cos(a) * dist);
      lm.rotation.y = a;
      group.add(lm);
    }
    // Cross finial atop Oktogon peak (Photo 9 & 13!)
    batch.addBox(m.wroughtIron, octCX - 0.08, octCX + 0.08, Y_ROOF_APEX, Y_ROOF_APEX + 1.45, octCZ - 0.08, octCZ + 0.08);
    batch.addBox(m.wroughtIron, octCX - 0.48, octCX + 0.48, Y_ROOF_APEX + 0.88, Y_ROOF_APEX + 1.04, octCZ - 0.08, octCZ + 0.08);

    // F. WALKABLE UPPER MEMORIAL HALL ("KAPELLENRAUM" — Photos 2 & 7!)
    // Geometric Inlaid Floor Slabs framing BOTH the central open crypt grate (x = -1.80..+1.80, z = -0.60..+3.00)
    // AND the South-East Crypt Stairwell (x = +4.84..+7.88, z = +2.85..+8.85) so visitors can look straight down
    // through the circular iron grate onto Goethe & Schiller's illuminated sarcophagi below!
    addSlab(m.gruftFloor, -HW + TW, -1.76, ZN + TW, ZS - TW, Y_HALL, 0.26, true, false, false);
    addSlab(m.gruftFloor, +1.76, +4.84, ZN + TW, ZS - TW, Y_HALL, 0.26, true, false, false);
    addSlab(m.gruftFloor, -1.80, +1.80, ZN + TW, -0.56, Y_HALL, 0.26, true, false, false);
    addSlab(m.gruftFloor, -1.80, +1.80, +2.96, ZS - TW, Y_HALL, 0.26, true, false, false);
    addSlab(m.gruftFloor, +4.82, HW - TW, ZN + TW, +2.82, Y_HALL, 0.26, true, false, false);
    // Stone curb ring framing the circular crypt grate opening (Photos 2 & 7)
    const curbGeo = new THREE.RingGeometry(1.72, 2.28, 24);
    curbGeo.rotateX(-Math.PI / 2);
    disposables.push(curbGeo);
    const curbMesh = new THREE.Mesh(curbGeo, m.travertine);
    curbMesh.position.set(octCX, Y_HALL + 0.012, octCZ);
    curbMesh.receiveShadow = true;
    group.add(curbMesh);
    // Dark carpet runner strips along West & East galleries (Photo 2!)
    batch.addBox(m.runnerCarpet, -7.2, -5.0, Y_HALL + 0.005, Y_HALL + 0.025, -5.6, +7.8);
    batch.addBox(m.runnerCarpet, +5.0, +7.2, Y_HALL + 0.005, Y_HALL + 0.025, -5.6, +2.5);

    // Warm ochre interior plaster wall lining
    batch.addBox(m.hallWall, -HW + TW, HW - TW, Y_HALL, Y_CORNICE - 0.25, ZS - TW - 0.05, ZS - TW);
    batch.addBox(m.hallWall, -HW + TW, -HW + TW + 0.05, Y_HALL, Y_CORNICE - 0.25, ZN + TW, ZS - TW);
    batch.addBox(m.hallWall, HW - TW - 0.05, HW - TW, Y_HALL, Y_CORNICE - 0.25, ZN + TW, ZS - TW);

    // 4 Grand Square Pale-Grey Piers with Gilded Corinthian Capitals (Photos 2 & 7!)
    for (const [px, pz] of [[-3.45, -2.25], [+3.45, -2.25], [-3.45, +4.65], [+3.45, +4.65]]) {
      addWall(m.pierGrey, px - 0.42, px + 0.42, Y_HALL, Y_CORNICE - 1.15, pz - 0.42, pz + 0.42, true);
      batch.addBox(m.travertine, px - 0.50, px + 0.50, Y_HALL, Y_HALL + 0.32, pz - 0.50, pz + 0.50);
      // Gilded Corinthian capital
      batch.addBox(m.gildedGold, px - 0.54, px + 0.54, Y_CORNICE - 1.18, Y_CORNICE - 0.62, pz - 0.54, pz + 0.54);
      batch.addBox(m.stuccoTrim, px - 0.60, px + 0.60, Y_CORNICE - 0.64, Y_CORNICE - 0.48, pz - 0.60, pz + 0.60);
    }

    // Coffered Side-Aisle Perimeter Ceiling (leaves central 6.9m x 6.9m vault opening!)
    batch.addBox(m.stuccoTrim, -HW + TW, -3.45, Y_CORNICE - 0.48, Y_CORNICE - 0.10, ZN + TW, ZS - TW);
    batch.addBox(m.stuccoTrim, +3.45, HW - TW, Y_CORNICE - 0.48, Y_CORNICE - 0.10, ZN + TW, ZS - TW);
    batch.addBox(m.stuccoTrim, -3.45, +3.45, Y_CORNICE - 0.48, Y_CORNICE - 0.10, ZN + TW, -2.25);
    batch.addBox(m.stuccoTrim, -3.45, +3.45, Y_CORNICE - 0.48, Y_CORNICE - 0.10, +4.65, ZS - TW);

    // 4 Glowing Golden Painted Vault Lunettes (with crowned CA monogram!) & Starry Sky-Blue Dome (Photo 2!)
    const vaultGeo = new THREE.PlaneGeometry(6.8, 2.55);
    disposables.push(vaultGeo);
    const vaultConfigs = [
      { x: 0, z: +4.62, ry: Math.PI },
      { x: 0, z: -2.22, ry: 0 },
      { x: -3.42, z: +1.20, ry: Math.PI / 2 },
      { x: +3.42, z: +1.20, ry: -Math.PI / 2 }
    ];
    for (const vc of vaultConfigs) {
      const vm = new THREE.Mesh(vaultGeo, m.goldenVault);
      vm.position.set(vc.x, Y_CORNICE + 0.85, vc.z);
      vm.rotation.y = vc.ry;
      group.add(vm);
    }
    // Starry sky-blue octagonal dome interior ceiling + 8 glowing interior fanlights!
    const domeIntGeo = new THREE.CircleGeometry(3.85, 8);
    domeIntGeo.rotateX(Math.PI / 2);
    disposables.push(domeIntGeo);
    const domeInt = new THREE.Mesh(domeIntGeo, m.starryDome);
    domeInt.position.set(octCX, Y_DRUM_TOP - 0.15, octCZ);
    group.add(domeInt);

    // Interior warm glow light under the starry dome
    const hallLight = new THREE.PointLight(0xffdf9e, 1.35, 18, 1.6);
    hallLight.position.set(octCX, Y_CORNICE + 1.8, octCZ);
    group.add(hallLight);

    // South Apse Niche with Bronze Cross, Guestbook Lectern & Flanking Marble Name Plaques (Photos 2 & 7!)
    batch.addBox(m.stuccoTrim, -1.65, +1.65, Y_HALL, Y_HALL + 4.35, ZS - TW - 0.25, ZS - TW);
    batch.addBox(m.darkBronze, -0.05, +0.05, Y_HALL + 2.15, Y_HALL + 3.45, ZS - TW - 0.32, ZS - TW - 0.24);
    batch.addBox(m.darkBronze, -0.45, +0.45, Y_HALL + 2.95, Y_HALL + 3.05, ZS - TW - 0.32, ZS - TW - 0.24);
    // Guestbook lectern & open book in front of South niche
    addWall(m.darkGranite, -0.58, +0.58, Y_HALL, Y_HALL + 1.12, ZS - TW - 1.15, ZS - TW - 0.45, true);
    batch.addBox(m.whiteMarble, -0.38, +0.38, Y_HALL + 1.13, Y_HALL + 1.22, ZS - TW - 1.00, ZS - TW - 0.62);
    // Two white marble name plaques flanking the South apse
    const plqL = m.makePlaqueMaterial('HIER RUHEN IN GOTT', 'Goethe · Schiller · Carl August', '#f1ede3', '#2a2a2a', '#b6a88c');
    const plqR = m.makePlaqueMaterial('GROSSHERZOGL. HAUS', 'Sachsen-Weimar-Eisenach', '#f1ede3', '#2a2a2a', '#b6a88c');
    const plqGeo = new THREE.PlaneGeometry(1.85, 1.35);
    disposables.push(plqGeo);
    const pML = new THREE.Mesh(plqGeo, plqL);
    pML.position.set(-2.65, Y_HALL + 1.75, ZS - TW - 0.12); pML.rotation.y = Math.PI;
    const pMR = new THREE.Mesh(plqGeo, plqR);
    pMR.position.set(+2.65, Y_HALL + 1.75, ZS - TW - 0.12); pMR.rotation.y = Math.PI;
    group.add(pML, pMR);

    // Central Circular Wrought-Iron Crypt Balustrade with 24 Gilded Rosettes (Photos 2 & 7!)
    const R_WELL = 1.92;
    const railSegs = 24;
    for (let i = 0; i < railSegs; i++) {
      const a0 = (i / railSegs) * Math.PI * 2;
      const a1 = ((i + 1) / railSegs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const x0 = octCX + Math.cos(a0) * R_WELL, z0 = octCZ + Math.sin(a0) * R_WELL;
      const x1 = octCX + Math.cos(a1) * R_WELL, z1 = octCZ + Math.sin(a1) * R_WELL;
      const tx = x1 - x0, tz = z1 - z0;
      const len = Math.hypot(tx, tz);
      const yaw = Math.atan2(-tz, tx);
      const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
      // Top & bottom iron rings + vertical baluster + gilded rosette!
      batch.addCenteredBox(m.wroughtIron, mx, Y_HALL + 1.02, mz, len + 0.03, 0.055, 0.06, 0, yaw, 0);
      batch.addCenteredBox(m.wroughtIron, mx, Y_HALL + 0.14, mz, len + 0.03, 0.05, 0.06, 0, yaw, 0);
      batch.addBox(m.wroughtIron, mx - 0.02, mx + 0.02, Y_HALL + 0.02, Y_HALL + 1.02, mz - 0.02, mz + 0.02);
      batch.addBox(m.gildedGold, mx - 0.06, mx + 0.06, Y_HALL + 0.78, Y_HALL + 0.90, mz - 0.06, mz + 0.06);
      if (i % 2 === 0) {
        regOrientedCollider(mx, mz, len * 0.56, 0.10, tx, tz, Y_HALL, Y_HALL + 1.25);
      }
    }
    // Iron floor grate bars spanning the central circular well (lets visitors look down into the crypt!)
    for (let g = -1.6; g <= 1.61; g += 0.36) {
      const halfSpan = Math.sqrt(Math.max(0.1, R_WELL * R_WELL - g * g)) - 0.05;
      batch.addBox(m.wroughtIron, octCX - halfSpan, octCX + halfSpan, Y_HALL - 0.08, Y_HALL - 0.02, octCZ + g - 0.02, octCZ + g + 0.02);
      batch.addBox(m.wroughtIron, octCX + g - 0.02, octCX + g + 0.02, Y_HALL - 0.08, Y_HALL - 0.02, octCZ - halfSpan, octCZ + halfSpan);
    }

    // G. WALKABLE LOWER CRYPT ("GRUFT" — Y = -2.85, GOETHE & SCHILLER SARCOPHAGI!)
    // Safety railings around the South-East Crypt Stairwell on Upper Hall
    addWall(m.wroughtIron, +4.72, +4.84, Y_HALL, Y_HALL + 1.05, +4.25, ZS - TW, true);
    addWall(m.wroughtIron, +6.42, HW - TW, Y_HALL, Y_HALL + 1.05, +2.78, +2.90, true);
    // Wayfinding sign pointing down to the Crypt
    const cryptSignMat = m.makePlaqueMaterial('ZUR GRUFT', 'Goethe · Schiller · Fürstenhaus', '#2b2a27', '#f5e4b4', '#c9a650');
    const cSignGeo = new THREE.PlaneGeometry(1.55, 0.52);
    disposables.push(cSignGeo);
    const cSign = new THREE.Mesh(cSignGeo, cryptSignMat);
    cSign.position.set(+5.65, Y_HALL + 2.05, +2.90);
    cSign.rotation.y = Math.PI;
    group.add(cSign);

    // Walkable Two-Flight Stone Staircase down into Crypt (allowBelowTerrain = true on all crypt surfaces!)
    const Y_MID = (Y_HALL + Y_CRYPT) * 0.5; // -1.00
    // Flight 1: North (+2.75, +0.85) -> South (+7.65, -1.00) along West run x = +4.85..+6.40
    addStairFlight(+4.85, +6.40, +2.75, +7.65, Y_HALL, Y_MID, 'v', m.cryptStone, true, 12);
    // Mid-landing: x = +4.82..+7.92, z = +7.45..+8.92 at Y_MID = -1.00
    addSlab(m.cryptStone, +4.82, +7.92, +7.45, +8.92, Y_MID, 0.24, true, false, true);
    // Flight 2: South (+7.65, -1.00) -> North (+2.75, -2.85) along East run x = +6.42..+7.90
    addStairFlight(+6.42, +7.90, +2.75, +7.65, Y_CRYPT, Y_MID, 'v', m.cryptStone, true, 12);
    // Central stair divider wall
    addWall(m.cryptStone, +6.36, +6.46, Y_CRYPT, Y_HALL + 0.95, +3.1, +7.45, true);

    // Lower Crypt Vault Chamber (x = -7.85..+7.90, z = -6.3..+8.9, Y_CRYPT = -2.85)
    addSlab(m.cryptStone, -7.85, +7.90, -6.30, +8.92, Y_CRYPT, 0.30, true, true, true);
    // Crypt perimeter stone walls
    addWall(m.cryptStone, -7.90, -7.55, Y_CRYPT, Y_HALL - 0.18, -6.40, +8.95, true);
    addWall(m.cryptStone, +7.85, +8.20, Y_CRYPT, Y_HALL - 0.18, -6.40, +8.95, true);
    addWall(m.cryptStone, -7.90, +8.20, Y_CRYPT, Y_HALL - 0.18, -6.45, -6.10, true);
    addWall(m.cryptStone, -7.90, +8.20, Y_CRYPT, Y_HALL - 0.18, +8.85, +9.20, true);

    // Crypt Vaulted Ceiling Ribs (leave central well open under upper grate!)
    for (const rz of [-4.2, -1.2, +3.6, +6.4]) {
      batch.addBox(m.travertine, -7.6, +4.7, Y_HALL - 0.52, Y_HALL - 0.26, rz - 0.22, rz + 0.22);
    }
    // 4 Warm Amber Crypt Lanterns + soft PointLight
    for (const [lx, lz] of [[-5.6, -2.2], [-5.6, +4.6], [+3.8, -2.2], [+3.8, +4.6]]) {
      batch.addBox(m.wroughtIron, lx - 0.12, lx + 0.12, Y_CRYPT + 1.85, Y_CRYPT + 2.30, lz - 0.12, lz + 0.12);
      batch.addBox(m.lanternGlow, lx - 0.08, lx + 0.08, Y_CRYPT + 1.92, Y_CRYPT + 2.22, lz - 0.08, lz + 0.08);
    }
    const cryptLight = new THREE.PointLight(0xffcf88, 1.4, 16, 1.6);
    cryptLight.position.set(0, Y_CRYPT + 2.75, +1.2);
    group.add(cryptLight);

    // Helper: Detailed Historic Oak & Brass Sarcophagus
    function addSarcophagus(sx, sz, rot, title, dates, isHero = false) {
      const sg = new THREE.Group();
      sg.position.set(sx, Y_CRYPT, sz);
      sg.rotation.y = rot;
      // Stone dais base
      const daisGeo = new THREE.BoxGeometry(1.15, 0.22, 2.38);
      const bodyGeo = new THREE.BoxGeometry(0.86, 0.62, 2.12);
      const lidGeo = new THREE.CylinderGeometry(0.36, 0.48, 2.16, 4);
      lidGeo.rotateY(Math.PI / 4);
      lidGeo.rotateX(Math.PI / 2);
      lidGeo.scale(1.22, 0.38, 1.0);
      disposables.push(daisGeo, bodyGeo, lidGeo);

      const dais = new THREE.Mesh(daisGeo, m.travertine);
      dais.position.y = 0.11;
      const body = new THREE.Mesh(bodyGeo, isHero ? m.sarcophagusOak : m.darkBronze);
      body.position.y = 0.53;
      const lid = new THREE.Mesh(lidGeo, isHero ? m.sarcophagusOak : m.darkBronze);
      lid.position.y = 0.92;
      sg.add(dais, body, lid);

      // Gilded laurel wreath on lid + crisp readable brass nameplate on front end!
      if (isHero) {
        const wreathGeo = new THREE.TorusGeometry(0.24, 0.045, 8, 16);
        wreathGeo.rotateX(Math.PI / 2);
        disposables.push(wreathGeo);
        const wreath = new THREE.Mesh(wreathGeo, m.gildedGold);
        wreath.position.set(0, 1.04, 0);
        sg.add(wreath);
      }
      const pMat = m.makePlaqueMaterial(title, dates, '#2a2216', '#f7df94', '#d8b454');
      const pGeo = new THREE.PlaneGeometry(0.76, 0.30);
      disposables.push(pGeo);
      const pm = new THREE.Mesh(pGeo, pMat);
      pm.position.set(0, 0.56, -1.07);
      pm.rotation.y = Math.PI;
      sg.add(pm);

      group.add(sg);
      regWallCollider(sx - 0.60, sx + 0.60, Y_CRYPT, Y_CRYPT + 1.25, sz - 1.20, sz + 1.20);
    }

    // Center Dais directly beneath the open circular dome grate: GOETHE & SCHILLER!
    batch.addBox(m.travertine, -2.55, +2.55, Y_CRYPT, Y_CRYPT + 0.16, -0.35, +2.75);
    addSarcophagus(-1.12, +1.20, 0, 'GOETHE', '1749 – 1832', true);
    addSarcophagus(+1.12, +1.20, 0, 'SCHILLER', '1759 – 1805', true);

    // Ducal Sarcophagi flanking along West & North crypt alcoves
    addSarcophagus(-5.4, -3.4, 0, 'CARL AUGUST', 'Großherzog (1757–1828)', false);
    addSarcophagus(-5.4, +1.2, 0, 'LOUISE', 'Großherzogin (1757–1830)', false);
    addSarcophagus(-5.4, +5.6, 0, 'CARL FRIEDRICH', 'Großherzog (1783–1853)', false);
    addSarcophagus(-1.6, +6.2, 0, 'MARIA PAWLOWNA', 'Großherzogin (1786–1859)', false);
    addSarcophagus(+1.6, +6.2, 0, 'CARL ALEXANDER', 'Großherzog (1818–1901)', false);

    batch.flush(group, disposables);
    ctx.rootGroup.add(group);

    return {
      id: 'fuerstengruft',
      group, cx, cz, baseY, rotY: spec.rotY,
      doors: kit.doors,
      disposables,
      isInside(wx, wz, wy) {
        const dx = wx - cx, dz = wz - cz;
        const lx = dx * Math.cos(spec.rotY) - dz * Math.sin(spec.rotY);
        const lz = dx * Math.sin(spec.rotY) + dz * Math.cos(spec.rotY);
        if (Math.abs(lx) < HW && lz > ZN - 1.2 && lz < ZS) {
          const ly = wy - baseY;
          if (ly < -0.3) return 'Fürstengruft · Gruft (Goethe & Schiller)';
          return 'Fürstengruft · Kapellenraum';
        }
        return null;
      }
    };
  }

  // ---------------------------------------------------------------------------
  // 2. RUSSISCH-ORTHODOXE KAPELLE (way/243174116) — Photo-Accurate Exterior!
  //    Photos 1, 3, 11, 12, 15: Banded brick, semicircular apses, 5 onion domes!
  // ---------------------------------------------------------------------------
  function buildRussianChapel(THREE, ctx, spec) {
    const [cx, cz] = ctx.llToXZ(spec.lat, spec.lon);
    const baseY = ctx.groundY(cx, cz);
    const group = new THREE.Group();
    group.name = 'Friedhof_RussischOrthodoxeKapelle';
    group.position.set(cx, baseY, cz);
    group.rotation.y = spec.rotY;

    const batch = createStaticBatcher(THREE);
    const disposables = [];
    const m = ctx.mats;

    // LatheGeometry profile for authentic Russian bulbous ribbed onion dome!
    function createOnionDomeGeo(maxR, height) {
      const pts = [
        new THREE.Vector2(maxR * 0.72, 0.00),
        new THREE.Vector2(maxR * 0.96, height * 0.16),
        new THREE.Vector2(maxR * 1.02, height * 0.34),
        new THREE.Vector2(maxR * 0.88, height * 0.54),
        new THREE.Vector2(maxR * 0.52, height * 0.70),
        new THREE.Vector2(maxR * 0.20, height * 0.84),
        new THREE.Vector2(maxR * 0.07, height * 0.95),
        new THREE.Vector2(0.01, height * 1.00)
      ];
      const geo = new THREE.LatheGeometry(pts, 20);
      disposables.push(geo);
      return geo;
    }

    function addOrthodoxCross(x, y, z, scale = 1.0) {
      const s = scale;
      batch.addBox(m.gildedGold, x - 0.035 * s, x + 0.035 * s, y, y + 1.55 * s, z - 0.035 * s, z + 0.035 * s);
      batch.addBox(m.gildedGold, x - 0.24 * s, x + 0.24 * s, y + 1.18 * s, y + 1.25 * s, z - 0.035 * s, z + 0.035 * s);
      batch.addBox(m.gildedGold, x - 0.44 * s, x + 0.44 * s, y + 0.88 * s, y + 0.96 * s, z - 0.035 * s, z + 0.035 * s);
      batch.addCenteredBox(m.gildedGold, x, y + 0.52 * s, z, 0.36 * s, 0.06 * s, 0.06 * s, 0, 0, 0.32);
    }

    // Pale limestone rusticated base plinth (deep skirt down to -3.6 for slope)
    batch.addBox(m.travertine, -4.05, +4.05, -3.6, 1.55, -4.15, +4.15);
    // Main square banded-brick sanctuary body (7.6m x 7.6m, height 1.55 -> 9.0m)
    batch.addBox(m.russianBrick, -3.85, +3.85, 1.55, 8.95, -3.95, +3.95, 0.28);
    // Low copper gable roofs & dentil cornices
    batch.addBox(m.copperGreen, -4.10, +4.10, 8.92, 9.28, -4.15, +4.15);

    // Projecting Semicircular East & West Apses (Photos 1, 3, 15!)
    const apseBaseGeo = new THREE.CylinderGeometry(2.65, 2.72, 5.15, 20);
    const apseWallGeo = new THREE.CylinderGeometry(2.58, 2.62, 6.25, 20);
    const apseRoofGeo = new THREE.ConeGeometry(2.74, 1.35, 20);
    disposables.push(apseBaseGeo, apseWallGeo, apseRoofGeo);
    for (const side of [-1, 1]) {
      const ax = side * 3.45;
      const ab = new THREE.Mesh(apseBaseGeo, m.travertine);
      ab.position.set(ax, -1.02, 0);
      const aw = new THREE.Mesh(apseWallGeo, m.russianBrick);
      aw.position.set(ax, 1.55 + 3.12, 0);
      aw.castShadow = true; aw.receiveShadow = true;
      const ar = new THREE.Mesh(apseRoofGeo, m.copperGreen);
      ar.position.set(ax, 7.80 + 0.67, 0);
      ar.castShadow = true;
      group.add(ab, aw, ar);
      // 4 Tall arched windows around each semicircular apse (Photo 15!)
      for (const ang of [-0.95, -0.32, +0.32, +0.95]) {
        const wa = side > 0 ? ang : Math.PI - ang;
        const wx = ax + Math.cos(wa) * 2.58;
        const wz = Math.sin(wa) * 2.58;
        batch.addCenteredBox(m.darkGranite, wx, 5.45, wz, 0.14, 1.85, 0.56, 0, -wa, 0);
      }
      // Circular basement oculus vents on travertine plinth (Photo 15!)
      for (const ang of [-0.55, +0.55]) {
        const wa = side > 0 ? ang : Math.PI - ang;
        batch.addCenteredBox(m.darkGranite, ax + Math.cos(wa) * 2.66, 0.78, Math.sin(wa) * 2.66, 0.12, 0.42, 0.42, 0, -wa, 0);
      }
    }

    // South Arched Stone Entrance Portal + Triple Arched Windows above (Photo 12!)
    batch.addBox(m.travertine, -1.55, +1.55, 0.0, 4.15, +3.85, +4.28);
    batch.addBox(m.darkDoor, -0.88, +0.88, 0.25, 3.35, +3.95, +4.34);
    for (const wx of [-1.15, 0, +1.15]) {
      batch.addBox(m.darkGranite, wx - 0.34, wx + 0.34, 4.75, 7.35, +3.90, +4.04);
    }

    // CENTRAL MONUMENTAL BANDED-BRICK DRUM + GRAND RIBBED ONION DOME + ORTHODOX CROSS!
    const cDrumGeo = new THREE.CylinderGeometry(2.38, 2.48, 3.65, 16);
    const cCornGeo = new THREE.CylinderGeometry(2.62, 2.46, 0.36, 16);
    const cOnionGeo = createOnionDomeGeo(2.85, 4.35);
    disposables.push(cDrumGeo, cCornGeo);
    const cDrum = new THREE.Mesh(cDrumGeo, m.russianBrick);
    cDrum.position.set(0, 9.15 + 1.82, 0);
    cDrum.castShadow = true;
    const cCorn = new THREE.Mesh(cCornGeo, m.stuccoTrim);
    cCorn.position.set(0, 12.88, 0);
    const cOnion = new THREE.Mesh(cOnionGeo, m.onionDome);
    cOnion.position.set(0, 13.02, 0);
    cOnion.castShadow = true;
    group.add(cDrum, cCorn, cOnion);
    addOrthodoxCross(0, 17.32, 0, 1.15);
    // 8 Arched windows around central drum
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      batch.addCenteredBox(m.darkGranite, Math.sin(a) * 2.42, 11.15, Math.cos(a) * 2.42, 0.56, 1.35, 0.14, 0, a, 0);
    }

    // 4 SLENDER OCTAGONAL CORNER TURRETS + SMALLER RIBBED ONION DOMES + CROSSES (Photos 1, 11, 15!)
    const tDrumGeo = new THREE.CylinderGeometry(0.96, 1.04, 5.15, 8);
    const tCornGeo = new THREE.CylinderGeometry(1.14, 1.02, 0.24, 8);
    const tOnionGeo = createOnionDomeGeo(1.18, 2.25);
    disposables.push(tDrumGeo, tCornGeo);
    for (const [tx, tz] of [[-2.95, -2.95], [+2.95, -2.95], [-2.95, +2.95], [+2.95, +2.95]]) {
      const td = new THREE.Mesh(tDrumGeo, m.russianBrick);
      td.position.set(tx, 8.20 + 2.57, tz);
      td.castShadow = true;
      const tc = new THREE.Mesh(tCornGeo, m.stuccoTrim);
      tc.position.set(tx, 13.42, tz);
      const to = new THREE.Mesh(tOnionGeo, m.onionDome);
      to.position.set(tx, 13.52, tz);
      to.castShadow = true;
      group.add(td, tc, to);
      addOrthodoxCross(tx, 15.72, tz, 0.68);
      // Narrow vertical slit windows on each turret
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        batch.addCenteredBox(m.darkGranite, tx + Math.sin(a) * 0.98, 12.15, tz + Math.cos(a) * 0.98, 0.24, 0.85, 0.10, 0, a, 0);
      }
    }

    // Low Wrought-Iron Perimeter Fence with Carved Stone Corner Posts (Photo 15!)
    const fX = 6.35, fZ = 5.45;
    for (const [px, pz] of [[-fX, +fZ], [+fX, +fZ], [-fX, -2.5], [+fX, -2.5], [-1.8, +fZ], [+1.8, +fZ]]) {
      batch.addBox(m.mossyStone, px - 0.24, px + 0.24, -0.4, 1.28, pz - 0.24, pz + 0.24);
    }
    // Fence rail runs (leaving South entrance gap x = -1.8..+1.8)
    for (const [x0, x1, z0, z1] of [
      [-fX, -1.8, fZ - 0.05, fZ + 0.05], [+1.8, fX, fZ - 0.05, fZ + 0.05],
      [-fX - 0.05, -fX + 0.05, -2.5, fZ], [fX - 0.05, fX + 0.05, -2.5, fZ]
    ]) {
      batch.addBox(m.wroughtIron, x0, x1, 0.22, 0.28, z0, z1);
      batch.addBox(m.wroughtIron, x0, x1, 1.05, 1.12, z0, z1);
    }

    batch.flush(group, disposables);
    ctx.rootGroup.add(group);
    return { id: 'russKapelle', group, disposables };
  }

  // ---------------------------------------------------------------------------
  // 3. GEDÄCHTNISHALLE (way/204972865) — Neo-Romanesque Ashlar Sandstone Chapel!
  //    Photos 17 & 21: Cruciform nave/transept, Lombard corbel friezes, West arched portal!
  // ---------------------------------------------------------------------------
  function buildGedaechtnishalle(THREE, ctx, spec) {
    const [cx, cz] = ctx.llToXZ(spec.lat, spec.lon);
    const baseY = ctx.groundY(cx, cz);
    const group = new THREE.Group();
    group.name = 'Friedhof_Gedaechtnishalle';
    group.position.set(cx, baseY, cz);
    group.rotation.y = spec.rotY;

    const batch = createStaticBatcher(THREE);
    const disposables = [];
    const m = ctx.mats;

    // Cruciform plan (matches OSM 11.29m E-W x 16.76m N-S, West-facing entrance at -X!)
    const Y_PL = 0.55;
    const Y_EAVE = 6.25;
    const Y_RIDGE = 9.85;

    // Deep ashlar plinth (anchors cleanly on slope)
    batch.addBox(m.travertine, -5.65, +5.65, -2.8, Y_PL, -4.65, +4.65);
    batch.addBox(m.travertine, -3.25, +3.25, -2.8, Y_PL, -8.35, +8.35);

    // Main East-West Nave & North-South Transept Walls (yellow-ochre ashlar sandstone!)
    batch.addBox(m.ashlar, -5.50, +5.50, Y_PL, Y_EAVE, -4.45, +4.45, 0.24);
    batch.addBox(m.ashlar, -3.10, +3.10, Y_PL, Y_EAVE - 0.45, -8.15, +8.15, 0.24);

    // Corner stepped sandstone buttresses at every salient corner (Photo 17 & 21!)
    for (const [bx, bz] of [
      [-5.55, -4.50], [-5.55, +4.50], [+5.55, -4.50], [+5.55, +4.50],
      [-3.15, -8.20], [+3.15, -8.20], [-3.15, +8.20], [+3.15, +8.20]
    ]) {
      batch.addBox(m.ashlar, bx - 0.36, bx + 0.36, Y_PL - 0.1, Y_EAVE + 0.25, bz - 0.36, bz + 0.36);
    }

    // Extruded Nave Gable Roof (running E-W) + Transept Gable Roof (running N-S)
    function addGableRoof(spanW, depthL, yBase, yPeak, axis) {
      const sh = new THREE.Shape();
      sh.moveTo(-spanW * 0.5, 0);
      sh.lineTo(+spanW * 0.5, 0);
      sh.lineTo(0, yPeak - yBase);
      sh.closePath();
      const wallGeo = new THREE.ExtrudeGeometry(sh, { depth: depthL, bevelEnabled: false });
      const roofGeo = new THREE.ExtrudeGeometry(sh, { depth: depthL + 0.35, bevelEnabled: false });
      if (axis === 'x') {
        wallGeo.rotateY(Math.PI / 2);
        wallGeo.translate(-depthL * 0.5, yBase, 0);
        roofGeo.rotateY(Math.PI / 2);
        roofGeo.translate(-(depthL + 0.35) * 0.5, yBase + 0.22, 0);
      } else {
        wallGeo.translate(0, yBase, -depthL * 0.5);
        roofGeo.translate(0, yBase + 0.22, -(depthL + 0.35) * 0.5);
      }
      disposables.push(wallGeo, roofGeo);
      const wm = new THREE.Mesh(wallGeo, m.ashlar);
      wm.castShadow = true; wm.receiveShadow = true;
      const rm = new THREE.Mesh(roofGeo, m.zincRoof);
      rm.scale.set(axis === 'x' ? 0.96 : 1.04, 0.96, axis === 'x' ? 1.04 : 0.96);
      rm.castShadow = true;
      group.add(wm, rm);
    }
    addGableRoof(9.05, 11.05, Y_EAVE, Y_RIDGE, 'x');
    addGableRoof(6.35, 16.35, Y_EAVE - 0.45, Y_RIDGE - 1.05, 'z');

    // Lombard Corbel Arches ("Bogenfries") along cornices & gables (Photos 17 & 21!)
    for (let z = -4.2; z <= 4.21; z += 0.65) {
      batch.addBox(m.sandstone, -5.68, -5.45, Y_EAVE - 0.48, Y_EAVE - 0.14, z - 0.14, z + 0.14);
      batch.addBox(m.sandstone, +5.45, +5.68, Y_EAVE - 0.48, Y_EAVE - 0.14, z - 0.14, z + 0.14);
    }
    for (let x = -5.2; x <= 5.21; x += 0.68) {
      batch.addBox(m.sandstone, x - 0.14, x + 0.14, Y_EAVE - 0.85, Y_EAVE - 0.52, -8.32, -8.12);
      batch.addBox(m.sandstone, x - 0.14, x + 0.14, Y_EAVE - 0.85, Y_EAVE - 0.52, +8.12, +8.32);
    }

    // 4 Corner Stone Pinnacles with Iron Crosses + Main Stone Gable Crosses (Photos 17 & 21!)
    for (const [px, pz] of [[-5.50, -4.45], [-5.50, +4.45], [+5.50, -4.45], [+5.50, +4.45]]) {
      batch.addBox(m.sandstone, px - 0.28, px + 0.28, Y_EAVE, Y_EAVE + 1.55, pz - 0.28, pz + 0.28);
      batch.addBox(m.wroughtIron, px - 0.03, px + 0.03, Y_EAVE + 1.55, Y_EAVE + 2.45, pz - 0.03, pz + 0.03);
      batch.addBox(m.wroughtIron, px - 0.03, px + 0.03, Y_EAVE + 2.08, Y_EAVE + 2.15, pz - 0.25, pz + 0.25);
    }
    for (const gx of [-5.48, +5.48]) {
      batch.addBox(m.sandstone, gx - 0.16, gx + 0.16, Y_RIDGE - 0.1, Y_RIDGE + 1.45, -0.14, +0.14);
      batch.addBox(m.sandstone, gx - 0.16, gx + 0.16, Y_RIDGE + 0.85, Y_RIDGE + 1.06, -0.48, +0.48);
    }

    // Monumental Recessed Round-Arched West Entrance Portal (x = -5.50, Photos 17 & 21!)
    // 3 Broad Sandstone Entrance Steps
    for (let s = 0; s < 3; s++) {
      const yTop = (s + 1) * (Y_PL / 3);
      batch.addBox(m.travertine, -6.95 + s * 0.34, -5.45, -0.35, yTop, -2.45 + s * 0.12, +2.45 - s * 0.12);
    }
    // Projecting Romanesque Portal Frame & Triangular Gablet
    batch.addBox(m.ashlar, -6.25, -5.45, Y_PL, Y_PL + 4.95, -2.55, -1.62);
    batch.addBox(m.ashlar, -6.25, -5.45, Y_PL, Y_PL + 4.95, +1.62, +2.55);
    batch.addBox(m.sandstone, -6.32, -5.45, Y_PL + 4.55, Y_PL + 5.15, -2.65, +2.65);
    // Concentric Arch Ring (Torus half-arch)
    const archGeo = new THREE.TorusGeometry(1.75, 0.24, 10, 20, Math.PI);
    archGeo.rotateY(Math.PI / 2);
    disposables.push(archGeo);
    const archM = new THREE.Mesh(archGeo, m.sandstone);
    archM.position.set(-6.02, Y_PL + 3.25, 0);
    archM.castShadow = true;
    group.add(archM);
    // Engaged flanking Romanesque columns
    const pColGeo = new THREE.CylinderGeometry(0.24, 0.26, 3.25, 14);
    disposables.push(pColGeo);
    for (const pz of [-1.72, +1.72]) {
      const pc = new THREE.Mesh(pColGeo, m.sandstone);
      pc.position.set(-6.04, Y_PL + 1.62, pz);
      group.add(pc);
    }
    // Recessed Carved Tympanum + Dark Paneled Double Doors!
    const tympGeo = new THREE.CircleGeometry(1.48, 18, 0, Math.PI);
    tympGeo.rotateY(-Math.PI / 2);
    disposables.push(tympGeo);
    const tymp = new THREE.Mesh(tympGeo, m.stuccoTrim);
    tymp.position.set(-5.64, Y_PL + 3.15, 0);
    group.add(tymp);
    batch.addBox(m.darkDoor, -5.68, -5.45, Y_PL, Y_PL + 3.12, -1.32, +1.32);

    // Circular Rose / Oculus Windows on North & South Transept Gables (Photo 17!)
    const roseGeo = new THREE.TorusGeometry(0.95, 0.16, 10, 20);
    disposables.push(roseGeo);
    for (const side of [-1, 1]) {
      const rm = new THREE.Mesh(roseGeo, m.sandstone);
      rm.position.set(0, Y_EAVE + 0.55, side * 8.20);
      group.add(rm);
      batch.addBox(m.darkGranite, -0.82, +0.82, Y_EAVE - 0.25, Y_EAVE + 1.35, side * 8.12 - 0.06, side * 8.12 + 0.06);
      // 4 Bronze Memorial Name Tablets mounted on lower side transept wall (exact detail in Photo 17!)
      for (let ti = 0; ti < 4; ti++) {
        const tx = -2.1 + ti * 1.40;
        batch.addBox(m.darkBronze, tx - 0.58, tx + 0.58, Y_PL + 0.85, Y_PL + 2.15, side * 8.18 - 0.06, side * 8.18 + 0.06);
      }
    }

    batch.flush(group, disposables);
    ctx.rootGroup.add(group);
    return { id: 'gedaechtnishalle', group, disposables };
  }

  // ---------------------------------------------------------------------------
  // 4. PERIMETER LIMESTONE WALLS, HERO WALL TOMBS, 15 NAMED GRAVES & INSTANCED
  //    GRAVE FIELDS + 276 EXACT 2015 CANOPY-ACCURATE TREES
  // ---------------------------------------------------------------------------
  function buildLandscapeAndGraves(THREE, ctx) {
    const group = new THREE.Group();
    group.name = 'Friedhof_Walls_Graves_Trees';
    const batch = createStaticBatcher(THREE);
    const disposables = [];
    const m = ctx.mats;
    const rng = mulberry32(181818);

    // Convert 42-vertex UNESCO boundary & 166 path segments to world XZ
    const polyXZ = FRIEDHOF_DATA.boundary.map(pt => ctx.llToXZ(pt[0], pt[1]));
    const gateXZ = FRIEDHOF_DATA.gatePoints.map(pt => ctx.llToXZ(pt[0], pt[1]));
    const pathSegsXZ = FRIEDHOF_DATA.pathSegs.map(s => [
      ...ctx.llToXZ(s[0], s[1]),
      ...ctx.llToXZ(s[2], s[3])
    ]);

    function inBoundary(x, z) {
      let inside = false;
      for (let i = 0, j = polyXZ.length - 1; i < polyXZ.length; j = i++) {
        const xi = polyXZ[i][0], zi = polyXZ[i][1], xj = polyXZ[j][0], zj = polyXZ[j][1];
        if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) inside = !inside;
      }
      return inside;
    }

    function distToPaths(x, z) {
      let best = 1e9;
      for (let i = 0; i < pathSegsXZ.length; i++) {
        const s = pathSegsXZ[i];
        const vx = s[2] - s[0], vz = s[3] - s[1];
        const l2 = vx * vx + vz * vz;
        let t = l2 > 1e-6 ? ((x - s[0]) * vx + (z - s[1]) * vz) / l2 : 0;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const d = Math.hypot(x - (s[0] + t * vx), z - (s[1] + t * vz));
        if (d < best) best = d;
      }
      return best;
    }

    function distToBoundary(x, z) {
      let best = 1e9;
      for (let i = 0; i < polyXZ.length; i++) {
        const a = polyXZ[i], b = polyXZ[(i + 1) % polyXZ.length];
        const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz;
        let t = l2 > 1e-6 ? ((x - a[0]) * vx + (z - a[1]) * vz) / l2 : 0;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const d = Math.hypot(x - (a[0] + t * vx), z - (a[1] + t * vz));
        if (d < best) best = d;
      }
      return best;
    }

    // Hero building exclusion boxes in XZ
    const bldgExcl = Object.values(HERO_SPECS).map(s => {
      const [bx, bz] = ctx.llToXZ(s.lat, s.lon);
      return { x: bx, z: bz, r: s.osmId === BUILDING_IDS.FUERSTENGRUFT ? 15.5 : 10.5 };
    });
    const fgCenter = ctx.llToXZ(HERO_SPECS.fuerstengruft.lat, HERO_SPECS.fuerstengruft.lon);

    // -----------------------------------------------------------------------
    // A. SLOPED WEATHERED LIMESTONE PERIMETER WALLS + OVAL MEDALLIONS + GATES
    // -----------------------------------------------------------------------
    const ovalGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16);
    ovalGeo.rotateX(Math.PI / 2);
    ovalGeo.scale(0.82, 1.15, 1.0);
    disposables.push(ovalGeo);

    for (let i = 0; i < polyXZ.length; i++) {
      const [x0, z0] = polyXZ[i];
      const [x1, z1] = polyXZ[(i + 1) % polyXZ.length];
      const segLen = Math.hypot(x1 - x0, z1 - z0);
      if (segLen < 0.8) continue;
      const steps = Math.max(1, Math.ceil(segLen / 5.5));
      const dx = (x1 - x0) / segLen, dz = (z1 - z0) / segLen;
      const yaw = Math.atan2(-dz, dx);

      for (let s = 0; s < steps; s++) {
        const t0 = s / steps, t1 = (s + 1) / steps, tm = (t0 + t1) * 0.5;
        const mx = x0 + (x1 - x0) * tm, mz = z0 + (z1 - z0) * tm;
        const pieceLen = segLen / steps;

        // Leave clean open entrances wherever an OSM footpath crosses the perimeter!
        let nearGate = false;
        for (const [gx, gz] of gateXZ) {
          if (Math.hypot(mx - gx, mz - gz) < 4.2) { nearGate = true; break; }
        }
        if (nearGate) {
          // Carved limestone gate piers flanking opening
          const gy = ctx.groundY(mx, mz);
          const px = x0 + (x1 - x0) * t0, pz = z0 + (z1 - z0) * t0;
          if (Math.hypot(px - mx, pz - mz) > 1.2) {
            batch.addCenteredBox(m.travertine, px, gy + 1.35, pz, 0.72, 3.1, 0.72, 0, yaw, 0);
            batch.addCenteredBox(m.sandstone, px, gy + 2.98, pz, 0.88, 0.22, 0.88, 0, yaw, 0);
          }
          continue;
        }

        const gy = ctx.groundY(mx, mz);
        const wallH = 2.55;
        // Main weathered rubble limestone wall + stone coping cap
        batch.addCenteredBox(m.rubbleWall, mx, gy + wallH * 0.5 - 0.35, mz, pieceLen + 0.14, wallH + 0.7, 0.48, 0, yaw, 0);
        batch.addCenteredBox(m.sandstone, mx, gy + wallH + 0.06, mz, pieceLen + 0.16, 0.14, 0.58, 0, yaw, 0);

        // Register perimeter wall collider so players stay inside historical boundaries (open at gates!)
        if (typeof ctx.registerInteriorCollider === 'function') {
          ctx.registerInteriorCollider({
            cx: mx, cz: mz,
            ux: dx, uz: dz,
            vx: -dz, vz: dx,
            halfU: pieceLen * 0.5,
            halfV: 0.30,
            yMin: gy - 1.0,
            yMax: gy + wallH + 0.2,
            friedhofId: 'perimeter_wall'
          });
        }

        // Recessed oval stone memorial medallions along inner wall face (Photo 14!)
        if (s % 2 === 0 && pieceLen > 3.5) {
          // Pick inward normal pointing toward Fürstengruft center
          let nx = -dz, nz = dx;
          if ((fgCenter[0] - mx) * nx + (fgCenter[1] - mz) * nz < 0) { nx = -nx; nz = -nz; }
          const om = new THREE.Mesh(ovalGeo, m.travertine);
          om.position.set(mx + nx * 0.27, gy + 1.62, mz + nz * 0.27);
          om.rotation.y = Math.atan2(nx, nz);
          group.add(om);
        }
      }
    }

    // -----------------------------------------------------------------------
    // B. 15 CURATED HISTORIC GRAVES & HERO WALL TOMBS (Photos 4, 5, 6, 8!)
    // -----------------------------------------------------------------------
    const CEM_ROT = -16.0 * Math.PI / 180;

    function addPlaquePost(wx, wz, yaw, title, sub) {
      const gy = ctx.groundY(wx, wz);
      const pMat = m.makePlaqueMaterial(title, sub, '#23282e', '#f5ebd1', '#c7a45c');
      const pGeo = new THREE.PlaneGeometry(1.12, 0.42);
      disposables.push(pGeo);
      const pm = new THREE.Mesh(pGeo, pMat);
      pm.position.set(wx, gy + 0.92, wz);
      pm.rotation.y = yaw;
      const pmBack = pm.clone();
      pmBack.rotation.y = yaw + Math.PI;
      group.add(pm, pmBack);
      batch.addBox(m.wroughtIron, wx - 0.03, wx + 0.03, gy - 0.2, gy + 0.76, wz - 0.03, wz + 0.03);
    }

    // Custom Hero Tomb Builders matching user reference photos!
    function buildHeroTomb(g) {
      const [wx, wz] = ctx.llToXZ(g.lat, g.lon);
      const gy = ctx.groundY(wx, wz);
      // Orient wall tombs to face inward toward central avenue
      let yaw = CEM_ROT;
      if (g.wall === 'west') yaw = CEM_ROT + Math.PI / 2;       // faces East into cemetery
      else if (g.wall === 'east') yaw = CEM_ROT - Math.PI / 2;  // faces West into cemetery
      else if (g.wall === 'south') yaw = CEM_ROT + Math.PI;     // faces North

      const tg = new THREE.Group();
      tg.position.set(wx, gy, wz);
      tg.rotation.y = yaw;

      if (g.style === 'goethe_fam') {
        // PHOTO 6: Familie von Goethe — Classicist pedimented stone niche, glass vitrine with
        // white marble recumbent effigy of Alma von Goethe, festoon garland, flanking dark plaques & scrollwork railing!
        const b = createStaticBatcher(THREE);
        b.addBox(m.sandstone, -2.55, +2.55, -0.4, 2.45, -0.55, -0.10); // rear wall backing
        b.addBox(m.travertine, -1.45, +1.45, 0.0, 2.75, -0.35, +0.28); // central pedimented monument
        b.addBox(m.sandstone, -1.62, +1.62, 2.72, 3.05, -0.42, +0.36); // cornice
        // Low pediment triangle
        const ped = new THREE.Shape();
        ped.moveTo(-1.60, 0); ped.lineTo(+1.60, 0); ped.lineTo(0, 0.48); ped.closePath();
        const pedG = new THREE.ExtrudeGeometry(ped, { depth: 0.72, bevelEnabled: false });
        pedG.translate(0, 3.05, -0.38);
        disposables.push(pedG);
        tg.add(new THREE.Mesh(pedG, m.sandstone));
        // Recessed dark interior vitrine + white marble recumbent effigy + protective glass pane!
        b.addBox(m.darkGranite, -1.08, +1.08, 1.52, 2.38, -0.18, +0.22);
        b.addBox(m.whiteMarble, -0.92, +0.92, 1.54, 1.72, -0.04, +0.20); // stone bier
        const fkStatueBuilder = (typeof window !== 'undefined') && (
          window.buildFigurenkammerStatue ||
          (window.WeimarFigurenkammerEngine && window.WeimarFigurenkammerEngine.buildFigurenkammerStatue)
        );
        if (typeof fkStatueBuilder === 'function') {
          const almaEffigy = fkStatueBuilder(THREE, {
            id: 'alma_von_goethe_effigy',
            material: m.whiteMarble,
            targetHeight: 1.36,
            spec: {
              frame: 'feminine',
              coatKind: 'empire',
              under: 'chemise',
              legs: 'skirt',
              shoes: 'slippers',
              hairStyle: 'updo',
              headwear: 'none',
              neckwear: 'none',
              wrap: 'none',
              face: 'none',
              prop: 'none'
            },
            pose: {
              armL: { x: -0.78, y: 0.25, z: 0.36 },
              armR: { x: -0.78, y: -0.25, z: -0.36 }
            }
          });
          // Recline horizontally on her back along the stone bier (head toward -X, feet toward +X, face up +Y)
          almaEffigy.rotation.order = 'YXZ';
          almaEffigy.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
          almaEffigy.updateMatrixWorld(true);
          const eb = new THREE.Box3().setFromObject(almaEffigy);
          const ecx = (eb.min.x + eb.max.x) * 0.5;
          const ecz = (eb.min.z + eb.max.z) * 0.5;
          // Center cleanly over stone bier (x = 0, top y = 1.72, strictly behind vitrine glass at z = +0.24)
          almaEffigy.position.set(-ecx, 1.72 - eb.min.y, 0.01 - ecz);
          tg.add(almaEffigy);
          if (almaEffigy.userData && typeof almaEffigy.userData.dispose === 'function') {
            disposables.push({ dispose: almaEffigy.userData.dispose });
          }
        } else {
          b.addCenteredBox(m.whiteMarble, -0.10, 1.82, +0.08, 1.48, 0.22, 0.34, 0, 0, 0.04); // recumbent figure!
          const headG = new THREE.SphereGeometry(0.14, 12, 10);
          disposables.push(headG);
          const hm = new THREE.Mesh(headG, m.whiteMarble);
          hm.position.set(-0.72, 1.88, +0.08);
          tg.add(hm);
        }
        b.addBox(m.vitrineGlass, -1.06, +1.06, 1.54, 2.36, +0.24, +0.28); // vitrine glass
        // Flanking inscribed dark slate tablets
        for (const [px, py] of [[-2.02, 2.02], [-2.02, 1.55], [-2.02, 1.05], [+2.02, 1.95], [+2.02, 1.25]]) {
          b.addBox(m.darkGranite, px - 0.36, px + 0.36, py - 0.18, py + 0.18, -0.12, -0.04);
        }
        // Ornate wrought-iron fence enclosure in front
        b.addBox(m.wroughtIron, -2.55, +2.55, 0.92, 0.98, +1.42, +1.48);
        b.addBox(m.wroughtIron, -2.55, +2.55, 0.14, 0.20, +1.42, +1.48);
        for (let fx = -2.5; fx <= 2.51; fx += 0.28) {
          b.addBox(m.wroughtIron, fx - 0.02, fx + 0.02, 0.0, 1.02, +1.42, +1.48);
        }
        b.flush(tg, disposables);
      } else if (g.style === 'von_stein') {
        // PHOTO 4: Charlotte von Stein — Sculpted sandstone stele with curved crest, oval portrait relief & iron fence!
        const b = createStaticBatcher(THREE);
        b.addBox(m.sandstone, -0.85, +0.85, -0.3, 0.45, -0.45, +0.35);
        b.addBox(m.sandstone, -0.68, +0.68, 0.45, 2.55, -0.35, +0.22);
        const crestG = new THREE.CylinderGeometry(0.66, 0.66, 0.52, 16, 1, false, 0, Math.PI);
        crestG.rotateZ(Math.PI / 2); crestG.rotateY(Math.PI / 2);
        disposables.push(crestG);
        const cm = new THREE.Mesh(crestG, m.sandstone);
        cm.position.set(0, 2.55, -0.06);
        tg.add(cm);
        // Oval white marble portrait medallion relief
        const portG = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16);
        portG.rotateX(Math.PI / 2); portG.scale(0.80, 1.15, 1.0);
        disposables.push(portG);
        const pm = new THREE.Mesh(portG, m.whiteMarble);
        pm.position.set(0, 2.15, +0.24);
        tg.add(pm);
        // Flanking dark plaques + black iron fence
        b.addBox(m.darkBronze, -1.75, -1.05, 1.35, 1.85, -0.45, -0.38);
        b.addBox(m.darkBronze, +1.05, +1.95, 1.25, 1.80, -0.45, -0.38);
        b.addBox(m.wroughtIron, -1.95, +1.95, 0.88, 0.94, +1.15, +1.21);
        for (let fx = -1.9; fx <= 1.91; fx += 0.26) b.addBox(m.wroughtIron, fx - 0.02, fx + 0.02, 0, 0.92, +1.15, +1.21);
        b.flush(tg, disposables);
      } else if (g.style === 'herder_stich') {
        // PHOTO 8: Familie Herder-Stichling — Monumental 3-bay baroque sandstone triptych with 4 red pilasters!
        const b = createStaticBatcher(THREE);
        b.addBox(m.mossyStone, -2.55, +2.55, -0.4, 0.65, -0.55, +0.45);
        b.addBox(m.sandstone, -2.35, +2.35, 0.65, 3.45, -0.42, +0.22);
        // 4 red-veined baroque pilasters
        for (const px of [-2.18, -0.78, +0.78, +2.18]) {
          b.addBox(m.redSandstone, px - 0.18, px + 0.18, 0.65, 3.42, +0.12, +0.34);
        }
        b.addBox(m.sandstone, -2.52, +2.52, 3.42, 3.74, -0.48, +0.42);
        // Central arched heraldic pediment
        const archP = new THREE.CylinderGeometry(0.88, 0.88, 0.65, 16, 1, false, 0, Math.PI);
        archP.rotateZ(Math.PI / 2); archP.rotateY(Math.PI / 2);
        disposables.push(archP);
        const am = new THREE.Mesh(archP, m.sandstone);
        am.position.set(0, 3.74, 0);
        tg.add(am);
        b.flush(tg, disposables);
      } else if (g.style === 'euphrosyne') {
        // Euphrosyne-Denkmal: Classicist square sandstone pedestal crowned with carved urn!
        const b = createStaticBatcher(THREE);
        b.addBox(m.travertine, -0.95, +0.95, -0.3, 0.45, -0.95, +0.95);
        b.addBox(m.sandstone, -0.62, +0.62, 0.45, 2.35, -0.62, +0.62);
        b.addBox(m.stuccoTrim, -0.76, +0.76, 2.35, 2.55, -0.76, +0.76);
        b.flush(tg, disposables);
        const urnPts = [
          new THREE.Vector2(0.24, 0), new THREE.Vector2(0.14, 0.16),
          new THREE.Vector2(0.36, 0.50), new THREE.Vector2(0.32, 0.78),
          new THREE.Vector2(0.16, 0.94), new THREE.Vector2(0.22, 1.06), new THREE.Vector2(0.02, 1.12)
        ];
        const urnG = new THREE.LatheGeometry(urnPts, 16);
        disposables.push(urnG);
        const um = new THREE.Mesh(urnG, m.travertine);
        um.position.y = 2.55;
        tg.add(um);
      } else if (g.style === 'coudray' || g.style === 'obelisk') {
        // Classical Sandstone Obelisk (Coudray & Haussknecht)
        const b = createStaticBatcher(THREE);
        b.addBox(m.travertine, -0.78, +0.78, -0.3, 0.55, -0.78, +0.78);
        b.addBox(m.sandstone, -0.56, +0.56, 0.55, 1.45, -0.56, +0.56);
        b.flush(tg, disposables);
        const obG = new THREE.CylinderGeometry(0.14, 0.36, 2.45, 4);
        obG.rotateY(Math.PI / 4);
        disposables.push(obG);
        const om = new THREE.Mesh(obG, m.sandstone);
        om.position.y = 1.45 + 1.22;
        om.castShadow = true;
        tg.add(om);
      } else if (g.style === 'wall_tomb') {
        // PHOTO 5: Neo-Gothic Sandstone Wall Tomb with pointed gable, engaged colonnettes & dark granite tablet!
        const b = createStaticBatcher(THREE);
        b.addBox(m.mossyStone, -1.45, +1.45, -0.3, 0.45, -0.45, +0.35);
        b.addBox(m.sandstone, -1.30, +1.30, 0.45, 2.55, -0.38, +0.18);
        b.addBox(m.darkGranite, -0.62, +0.62, 0.75, 2.15, +0.16, +0.24);
        for (const px of [-1.15, +1.15]) b.addBox(m.mossyStone, px - 0.14, px + 0.14, 0.45, 2.75, +0.10, +0.30);
        // Pointed Gothic gablet
        const gSh = new THREE.Shape();
        gSh.moveTo(-1.15, 0); gSh.lineTo(+1.15, 0); gSh.lineTo(0, 1.05); gSh.closePath();
        const gGeo = new THREE.ExtrudeGeometry(gSh, { depth: 0.48, bevelEnabled: false });
        gGeo.translate(0, 2.55, -0.26);
        disposables.push(gGeo);
        tg.add(new THREE.Mesh(gGeo, m.sandstone));
        b.flush(tg, disposables);
      } else {
        // Classicist Weimar Stele (Vulpius, Eckermann, Theatergrabfeld)
        const b = createStaticBatcher(THREE);
        b.addBox(m.mossyStone, -0.68, +0.68, -0.3, 0.38, -0.42, +0.42);
        b.addBox(m.sandstone, -0.48, +0.48, 0.38, 1.95, -0.24, +0.24);
        b.addBox(m.darkGranite, -0.36, +0.36, 0.85, 1.65, +0.22, +0.27);
        b.flush(tg, disposables);
      }

      group.add(tg);
      // Readable historical wayfinding plaque cleanly offset in front of tomb
      const pOffX = Math.sin(yaw) * 1.45, pOffZ = Math.cos(yaw) * 1.45;
      addPlaquePost(wx + pOffX, wz + pOffZ, yaw, g.name, g.sub);
    }

    for (const g of FRIEDHOF_DATA.namedGraves) {
      buildHeroTomb(g);
    }

    // Additional Landmark Wall Tombs on orange historic wall zones along East & West walls
    const namedXZ = FRIEDHOF_DATA.namedGraves.map(g => ctx.llToXZ(g.lat, g.lon));
    for (const [olat, olon, ow, oh] of FRIEDHOF_DATA.orangeZones) {
      const [ox, oz] = ctx.llToXZ(olat, olon);
      if (namedXZ.some(p => Math.hypot(p[0] - ox, p[1] - oz) < 6.5)) continue;
      if (bldgExcl.some(b => Math.hypot(b.x - ox, b.z - oz) < b.r)) continue;
      if (distToPaths(ox, oz) < 1.55) continue;
      if (distToBoundary(ox, oz) < 5.5) {
        // Wall-backed architectural tomb along perimeter wall
        const gy = ctx.groundY(ox, oz);
        const yaw = CEM_ROT + (ox < fgCenter[0] ? Math.PI / 2 : -Math.PI / 2);
        batch.addCenteredBox(m.sandstone, ox, gy + 1.15, oz, 2.2, 2.5, 0.55, 0, yaw, 0);
        batch.addCenteredBox(m.darkGranite, ox, gy + 1.35, oz, 1.1, 1.25, 0.62, 0, yaw, 0);
      }
    }

    // -----------------------------------------------------------------------
    // C. PATH-SAFE GPU-INSTANCED GRAVE FIELDS (Northern Meadows & Southern Rows!)
    // -----------------------------------------------------------------------
    // 1. Wrought-Iron Filigree & Simple Crosses for Northern Meadows (Photos 10, 16, 18!)
    // 2. Weathered Limestone Steles, Dark Granite Stones & Mossy Plot Curbs for Southern/Central plots!
    const crossTransforms = [];
    const steleTransforms = [];
    const darkStoneTransforms = [];
    const curbTransforms = [];
    const flowerTransforms = [];

    // Compute cemetery XZ bounding box
    const minX = Math.min(...polyXZ.map(p => p[0])), maxX = Math.max(...polyXZ.map(p => p[0]));
    const minZ = Math.min(...polyXZ.map(p => p[1])), maxZ = Math.max(...polyXZ.map(p => p[1]));

    // Grid aligned to the -16 deg cemetery axis so graves stand in authentic historical rows!
    const cosA = Math.cos(CEM_ROT), sinA = Math.sin(CEM_ROT);
    for (let u = -95; u <= 95; u += 4.6) {
      for (let v = -185; v <= 165; v += 4.8) {
        const jx = (rng() - 0.5) * 1.15;
        const jz = (rng() - 0.5) * 1.15;
        const wx = fgCenter[0] + (u + jx) * cosA + (v + jz) * sinA;
        const wz = fgCenter[1] - (u + jx) * sinA + (v + jz) * cosA;
        if (wx < minX || wx > maxX || wz < minZ || wz > maxZ) continue;
        if (!inBoundary(wx, wz)) continue;
        if (distToBoundary(wx, wz) < 3.6) continue;
        if (distToPaths(wx, wz) < 2.25) continue; // strict wheelchair & footpath clearance!
        if (bldgExcl.some(b => Math.hypot(b.x - wx, b.z - wz) < b.r + 2.5)) continue;
        // Keep Fürstengruft front terrace & central avenue lawn corridor clean (Photos 1, 17, 19!)
        if (v < -8 && v > -175 && Math.abs(u) < 9.5) continue;

        const gy = ctx.groundY(wx, wz);
        const isNorthernMeadow = v < -18; // North of Fürstengruft!
        if (isNorthernMeadow) {
          // Sparse 1700s/1800s wrought-iron crosses + flowering meadow tufts (Photos 10, 16, 18!)
          const roll = rng();
          if (roll < 0.14) {
            crossTransforms.push({ x: wx, y: gy, z: wz, ry: CEM_ROT + (rng() - 0.5) * 0.25, s: 0.85 + rng() * 0.35 });
          } else if (roll < 0.21) {
            steleTransforms.push({ x: wx, y: gy, z: wz, ry: CEM_ROT + (rng() - 0.5) * 0.2, s: 0.72 + rng() * 0.26 });
          }
          if (rng() < 0.35) {
            flowerTransforms.push({ x: wx + (rng() - 0.5) * 2.5, y: gy + 0.08, z: wz + (rng() - 0.5) * 2.5, s: 0.5 + rng() * 0.7 });
          }
        } else {
          // Denser Southern & Central historic burial fields (1907 Schnaubert plot grid!)
          const roll = rng();
          if (roll < 0.28) {
            steleTransforms.push({ x: wx, y: gy, z: wz, ry: CEM_ROT + (rng() - 0.5) * 0.12, s: 0.85 + rng() * 0.38 });
            curbTransforms.push({ x: wx, y: gy, z: wz, ry: CEM_ROT, s: 0.9 + rng() * 0.2 });
          } else if (roll < 0.48) {
            darkStoneTransforms.push({ x: wx, y: gy, z: wz, ry: CEM_ROT + (rng() - 0.5) * 0.12, s: 0.82 + rng() * 0.34 });
            curbTransforms.push({ x: wx, y: gy, z: wz, ry: CEM_ROT, s: 0.85 + rng() * 0.2 });
          } else if (roll < 0.58) {
            crossTransforms.push({ x: wx, y: gy, z: wz, ry: CEM_ROT + (rng() - 0.5) * 0.18, s: 0.88 + rng() * 0.30 });
          }
        }
      }
    }

    // Build reusable composite geometries for InstancedMesh graves
    function makeMergedGeo(parts) {
      const pos = [], nor = [], uv = [], idx = [];
      let vBase = 0;
      const tmp = new THREE.Vector3();
      for (const p of parts) {
        const g = p.geo;
        const pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv;
        for (let i = 0; i < pa.count; i++) {
          tmp.fromBufferAttribute(pa, i);
          pos.push(tmp.x + (p.x || 0), tmp.y + (p.y || 0), tmp.z + (p.z || 0));
          nor.push(na.getX(i), na.getY(i), na.getZ(i));
          uv.push(ua ? ua.getX(i) : 0, ua ? ua.getY(i) : 0);
        }
        if (g.index) {
          for (let i = 0; i < g.index.count; i++) idx.push(vBase + g.index.getX(i));
        } else {
          for (let i = 0; i < pa.count; i++) idx.push(vBase + i);
        }
        vBase += pa.count;
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      out.setIndex(idx);
      out.computeBoundingSphere();
      disposables.push(out);
      return out;
    }

    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();

    function spawnInstanced(geo, mat, list, colorTintFn) {
      if (!list.length) return;
      const inst = new THREE.InstancedMesh(geo, mat, list.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(0, it.ry || 0, 0);
        dummy.scale.set(it.sx || it.s || 1, it.sy || it.s || 1, it.sz || it.s || 1);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        if (colorTintFn) {
          colorTintFn(tmpCol, it, i);
          inst.setColorAt(i, tmpCol);
        }
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      group.add(inst);
    }

    // 1. Wrought-iron historic cross (stone plinth + vertical shaft + flared crossbar + scrolled diagonal braces!)
    const crossGeo = makeMergedGeo([
      { geo: new THREE.BoxGeometry(0.46, 0.24, 0.36), y: 0.08 },
      { geo: new THREE.BoxGeometry(0.08, 1.38, 0.06), y: 0.85 },
      { geo: new THREE.BoxGeometry(0.76, 0.09, 0.06), y: 1.18 },
      { geo: new THREE.BoxGeometry(0.24, 0.24, 0.04), y: 1.18 }
    ]);
    spawnInstanced(crossGeo, m.wroughtIron, crossTransforms);

    // 2. Weathered limestone stele (base + shaft + classical cornice cap)
    const steleGeo = makeMergedGeo([
      { geo: new THREE.BoxGeometry(0.78, 0.28, 0.44), y: 0.10 },
      { geo: new THREE.BoxGeometry(0.58, 1.18, 0.24), y: 0.82 },
      { geo: new THREE.BoxGeometry(0.68, 0.14, 0.30), y: 1.46 }
    ]);
    spawnInstanced(steleGeo, m.sandstone, steleTransforms, (c, _, i) => {
      const v = 0.86 + ((i * 37) % 24) / 100;
      c.setRGB(v, v * 0.98, v * 0.93);
    });

    // 3. Dark polished granite monument
    const darkGeo = makeMergedGeo([
      { geo: new THREE.BoxGeometry(0.84, 0.26, 0.42), y: 0.10 },
      { geo: new THREE.BoxGeometry(0.66, 1.05, 0.20), y: 0.74 }
    ]);
    spawnInstanced(darkGeo, m.darkGranite, darkStoneTransforms);

    // 4. Low mossy stone grave plot border curb
    const curbGeo = makeMergedGeo([
      { geo: new THREE.BoxGeometry(0.96, 0.20, 0.12), y: 0.06, z: +0.92 },
      { geo: new THREE.BoxGeometry(0.12, 0.20, 1.75), y: 0.06, x: -0.44, z: +0.08 },
      { geo: new THREE.BoxGeometry(0.12, 0.20, 1.75), y: 0.06, x: +0.44, z: +0.08 }
    ]);
    spawnInstanced(curbGeo, m.mossyStone, curbTransforms);

    // 5. Wildflower meadow clusters (Photo 18 spring meadow!)
    if (flowerTransforms.length) {
      const flGeo = new THREE.DodecahedronGeometry(0.24, 0);
      flGeo.scale(1.6, 0.32, 1.6);
      disposables.push(flGeo);
      spawnInstanced(flGeo, m.wildflower, flowerTransforms);
    }

    // -----------------------------------------------------------------------
    // D. 276 GEOREFERENCED 2015 CANOPY-ACCURATE TREES (Spring-Summer Green!)
    //    Composite multi-part GPU-instanced trunks + multi-lobe organic canopies!
    // -----------------------------------------------------------------------
    const trunkList = [];
    const crownLobeList = [];

    for (let i = 0; i < FRIEDHOF_DATA.trees.length; i++) {
      const [tlat, tlon, radM, kind] = FRIEDHOF_DATA.trees[i];
      const [tx, tz] = ctx.llToXZ(tlat, tlon);
      const ty = ctx.groundY(tx, tz);
      const isAvenue = kind === 0;
      const isWillow = kind === 1;
      const isGrand = kind === 4;

      // Tree height scales realistically from 2015 map crown radius (slender tall lindens along avenue!)
      const trunkH = isAvenue ? (9.5 + (rng() - 0.5) * 1.4) : Math.max(5.5, Math.min(13.5, radM * 1.35 + 2.4));
      const trunkR = isAvenue ? 0.26 : Math.max(0.22, Math.min(0.68, radM * 0.068));
      const crownR = isAvenue ? Math.max(2.6, radM * 0.92) : Math.max(2.6, Math.min(10.8, radM * 0.88));
      const crownY = ty + trunkH * (isWillow ? 0.82 : 0.94);

      trunkList.push({ x: tx, y: ty - 0.25, z: tz, sx: trunkR, sy: trunkH, sz: trunkR, ry: rng() * Math.PI * 2 });

      // 3 overlapping organic foliage lobes per tree (zero lollipop spheres!)
      const nLobes = isGrand ? 4 : 3;
      const tintBase = isWillow ? 0.92 : (isAvenue ? 0.96 : (0.82 + rng() * 0.28));
      for (let l = 0; l < nLobes; l++) {
        const ang = (l / nLobes) * Math.PI * 2 + rng() * 0.9;
        const offR = l === 0 ? 0 : crownR * (0.34 + rng() * 0.16);
        const lobeR = l === 0 ? crownR * 0.88 : crownR * (0.58 + rng() * 0.18);
        const lobeH = isWillow ? lobeR * 1.15 : lobeR * (0.68 + rng() * 0.16);
        const ly = crownY + (l === 0 ? lobeH * 0.35 : (rng() - 0.35) * lobeH * 0.45);
        crownLobeList.push({
          x: tx + Math.cos(ang) * offR,
          y: ly,
          z: tz + Math.sin(ang) * offR,
          sx: lobeR, sy: lobeH, sz: lobeR * (0.9 + rng() * 0.2),
          ry: rng() * Math.PI * 2,
          tint: tintBase,
          warm: isAvenue ? 0.05 : (rng() - 0.5) * 0.10,
          willow: isWillow
        });
      }
    }

    // Tapered organic bark trunk geometry (bottom-center pivot at y = 0!)
    const trunkGeo = new THREE.CylinderGeometry(0.55, 1.18, 1.0, 8);
    trunkGeo.translate(0, 0.5, 0);
    disposables.push(trunkGeo);
    spawnInstanced(trunkGeo, m.bark, trunkList);

    // Organic faceted foliage crown cluster geometry (icosahedron detail 1 with gentle organic jitter)
    const crownGeo = new THREE.IcosahedronGeometry(1.0, 1);
    const cPos = crownGeo.attributes.position;
    const cRng = mulberry32(4242);
    for (let i = 0; i < cPos.count; i++) {
      const vx = cPos.getX(i), vy = cPos.getY(i), vz = cPos.getZ(i);
      const bump = 0.88 + cRng() * 0.24;
      cPos.setXYZ(i, vx * bump, vy * bump, vz * bump);
    }
    crownGeo.computeVertexNormals();
    disposables.push(crownGeo);
    spawnInstanced(crownGeo, m.canopy, crownLobeList, (col, it) => {
      if (it.willow) col.setRGB(0.68 * it.tint, 0.90 * it.tint, 0.52 * it.tint);
      else col.setRGB((0.72 + it.warm) * it.tint, (0.92 + it.warm * 0.4) * it.tint, 0.64 * it.tint);
    });

    batch.flush(group, disposables);
    ctx.rootGroup.add(group);

    return {
      group, disposables, inBoundary,
      stats: {
        trees: trunkList.length,
        crosses: crossTransforms.length,
        steles: steleTransforms.length,
        darkStones: darkStoneTransforms.length,
        curbs: curbTransforms.length,
        flowers: flowerTransforms.length
      }
    };
  }

  // ---------------------------------------------------------------------------
  // Main Public Manager (Drop-In Contract Matching WeimarBauhausCampus!)
  // ---------------------------------------------------------------------------
  function createHistorischerFriedhofManager(input) {
    const THREE = input.THREE || global.THREE;
    const {
      scene,
      groundY,
      llToXZ,
      registerWalkableQuad,
      registerInteriorCollider,
      maxAnisotropy
    } = input;

    const rootGroup = new THREE.Group();
    rootGroup.name = 'Weimar_Historischer_Friedhof';
    if (scene) scene.add(rootGroup);

    const mats = createMaterialPool(THREE, maxAnisotropy);
    const ctx = {
      rootGroup, mats, groundY, llToXZ,
      registerWalkableQuad, registerInteriorCollider
    };

    const mountedIds = new Set();
    const disposables = [];
    let fuerstengruftInst = null;
    let landscapeInst = null;
    const allDoors = [];

    // Precompute boundary polygon in world XZ immediately so containsXZ() works even before mountMissingFallbacks()!
    const polyXZ = FRIEDHOF_DATA.boundary.map(pt => llToXZ(pt[0], pt[1]));
    let polyMinX = Infinity, polyMaxX = -Infinity, polyMinZ = Infinity, polyMaxZ = -Infinity;
    for (const [px, pz] of polyXZ) {
      if (px < polyMinX) polyMinX = px; if (px > polyMaxX) polyMaxX = px;
      if (pz < polyMinZ) polyMinZ = pz; if (pz > polyMaxZ) polyMaxZ = pz;
    }

    function containsXZ(x, z) {
      if (x < polyMinX || x > polyMaxX || z < polyMinZ || z > polyMaxZ) return false;
      let inside = false;
      for (let i = 0, j = polyXZ.length - 1; i < polyXZ.length; j = i++) {
        const xi = polyXZ[i][0], zi = polyXZ[i][1], xj = polyXZ[j][0], zj = polyXZ[j][1];
        if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) inside = !inside;
      }
      return inside;
    }

    function matchOsmBuilding(id) {
      const numId = Number(id);
      if (numId === BUILDING_IDS.FUERSTENGRUFT) return HERO_SPECS.fuerstengruft;
      if (numId === BUILDING_IDS.RUSS_KAPELLE) return HERO_SPECS.russKapelle;
      if (numId === BUILDING_IDS.GEDAECHTNISHALLE) return HERO_SPECS.gedaechtnishalle;
      return null;
    }

    function mountSpec(spec) {
      if (!spec || mountedIds.has(spec.osmId)) return null;
      mountedIds.add(spec.osmId);
      let res = null;
      if (spec.osmId === BUILDING_IDS.FUERSTENGRUFT) {
        fuerstengruftInst = buildFuerstengruft(THREE, ctx, spec);
        res = fuerstengruftInst;
        for (const d of fuerstengruftInst.doors) allDoors.push(d);
      } else if (spec.osmId === BUILDING_IDS.RUSS_KAPELLE) {
        res = buildRussianChapel(THREE, ctx, spec);
      } else if (spec.osmId === BUILDING_IDS.GEDAECHTNISHALLE) {
        res = buildGedaechtnishalle(THREE, ctx, spec);
      }
      if (res && res.disposables) disposables.push(...res.disposables);
      return { height: spec.height, skipOuterCollider: !!spec.skipOuterCollider };
    }

    function mountOsmBuilding(osmBldg, spec) {
      return mountSpec(spec);
    }

    function mountMissingFallbacks() {
      for (const spec of Object.values(HERO_SPECS)) {
        if (!mountedIds.has(spec.osmId)) mountSpec(spec);
      }
      if (!landscapeInst) {
        landscapeInst = buildLandscapeAndGraves(THREE, ctx);
        disposables.push(...landscapeInst.disposables);
      }
    }

    function isColliderPassable(col) {
      if (!col || !col.doorId) return false;
      for (const d of allDoors) {
        if (d.id === col.doorId) return d.open;
      }
      return false;
    }

    function handleInteractKey(player) {
      if (!player) return null;
      for (const d of allDoors) {
        const dist = Math.hypot(player.x - d.wx, player.z - d.wz);
        if (dist < 3.4 && Math.abs(player.y - d.yWorld) < 2.2) {
          d.open = !d.open;
          return `${d.label}: ${d.open ? 'geöffnet (E)' : 'geschlossen (E)'}`;
        }
      }
      return null;
    }

    function update(dt, player) {
      const step = Math.min(0.1, Math.max(0.001, dt || 0.016));
      for (const d of allDoors) {
        const target = d.open ? 1.48 : 0;
        d.angle += (target - d.angle) * Math.min(1, step * 7.5);
        d.gL.rotation.y = +d.angle;
        d.gR.rotation.y = -d.angle;
      }
      if (!player) return null;
      let promptText = '';
      for (const d of allDoors) {
        const dist = Math.hypot(player.x - d.wx, player.z - d.wz);
        if (dist < 3.4 && Math.abs(player.y - d.yWorld) < 2.2) {
          promptText = `[E] ${d.label} ${d.open ? 'schließen' : 'öffnen'}`;
          break;
        }
      }
      const floorLabel = fuerstengruftInst ? fuerstengruftInst.isInside(player.x, player.z, player.y) : null;
      return {
        promptText,
        inBuilding: !!floorLabel,
        floorLabel
      };
    }

    function dispose() {
      for (const g of disposables) {
        if (g && typeof g.dispose === 'function') g.dispose();
      }
      disposables.length = 0;
      mats.dispose();
      if (rootGroup.parent) rootGroup.parent.remove(rootGroup);
    }

    return {
      rootGroup,
      containsXZ,
      matchOsmBuilding,
      mountOsmBuilding,
      mountMissingFallbacks,
      isColliderPassable,
      handleInteractKey,
      update,
      dispose,
      getStats() {
        return {
          mountedBuildings: mountedIds.size,
          doors: allDoors.length,
          landscape: landscapeInst ? landscapeInst.stats : null
        };
      },
      getFuerstengruftInstance() { return fuerstengruftInst; }
    };
  }

  function getFastTravelGroup() {
    return {
      plz: 'HF',
      label: 'Historischer Friedhof Weimar (UNESCO)',
      places: [
        { id: 'hf_north', name: 'Nordeingang & Gedächtnishalle', lat: 50.97422, lon: 11.32645, landmarkId: 204972865 },
        { id: 'hf_fuerstengruft', name: 'Fürstengruft & Russ.-Orth. Kapelle (Begehbar)', lat: 50.97288, lon: 11.32578, landmarkId: 243174107 },
        { id: 'hf_goethe_fam', name: 'Familie von Goethe & Westmauer', lat: 50.97288, lon: 11.32505 },
        { id: 'hf_euphrosyne', name: 'Euphrosyne-Denkmal & Herder-Stichling', lat: 50.97222, lon: 11.32542 }
      ]
    };
  }

  global.WeimarHistorischerFriedhof = {
    BUILDING_IDS,
    HERO_SPECS,
    createHistorischerFriedhofManager,
    getFastTravelGroup
  };
})(window);
