/* Bright-star catalogue for the night sky.
 * Each star: [RA hours, Dec degrees, visual magnitude].
 * Constellations list star keys and the lines between them. */
window.WHStars = {
  stars: {
    // Orion
    betelgeuse: [5.919, 7.407, 0.5], rigel: [5.242, -8.202, 0.1], bellatrix: [5.419, 6.350, 1.6],
    mintaka: [5.533, -0.299, 2.2], alnilam: [5.603, -1.202, 1.7], alnitak: [5.679, -1.943, 1.8],
    saiph: [5.796, -9.670, 2.1], meissa: [5.585, 9.934, 3.4],
    // Taurus + Pleiades
    aldebaran: [4.599, 16.509, 0.9], elnath: [5.438, 28.608, 1.7], zetaTau: [5.627, 21.142, 3.0],
    gammaTau: [4.330, 15.628, 3.6], deltaTau: [4.382, 17.543, 3.8], epsTau: [4.477, 19.180, 3.5],
    lambdaTau: [4.011, 12.490, 3.4],
    alcyone: [3.791, 24.105, 2.9], electra: [3.749, 24.113, 3.7], maia: [3.763, 24.368, 3.9],
    atlas: [3.819, 24.053, 3.6], merope: [3.772, 23.948, 4.2], taygeta: [3.754, 24.467, 4.3],
    // Gemini
    castor: [7.577, 31.888, 1.6], pollux: [7.755, 28.026, 1.1], alhena: [6.629, 16.399, 1.9],
    mebsuta: [6.732, 25.131, 3.0], tejat: [6.383, 22.514, 2.9], wasat: [7.335, 21.982, 3.5],
    // Canis Major / Minor
    sirius: [6.752, -16.716, -1.46], mirzam: [6.378, -17.956, 2.0], wezen: [7.140, -26.393, 1.8],
    adhara: [6.977, -28.972, 1.5], aludra: [7.402, -29.303, 2.4],
    procyon: [7.655, 5.225, 0.4], gomeisa: [7.453, 8.289, 2.9],
    // Auriga
    capella: [5.278, 45.998, 0.1], menkalinan: [5.992, 44.948, 1.9], thetaAur: [5.995, 37.213, 2.6],
    iotaAur: [4.950, 33.166, 2.7],
    // Perseus
    mirfak: [3.405, 49.861, 1.8], algol: [3.136, 40.956, 2.1], deltaPer: [3.715, 47.788, 3.0],
    gammaPer: [3.080, 53.506, 2.9], zetaPer: [3.902, 31.884, 2.8], epsPer: [3.964, 40.010, 2.9],
    // Cassiopeia
    caph: [0.153, 59.150, 2.3], schedar: [0.675, 56.537, 2.2], gammaCas: [0.945, 60.717, 2.5],
    ruchbah: [1.430, 60.235, 2.7], segin: [1.907, 63.670, 3.4],
    // Andromeda / Pegasus
    alpheratz: [0.140, 29.091, 2.1], deltaAnd: [0.655, 30.861, 3.3], mirach: [1.162, 35.621, 2.1],
    almach: [2.065, 42.330, 2.1],
    markab: [23.079, 15.205, 2.5], scheat: [23.063, 28.083, 2.4], algenib: [0.221, 15.184, 2.8],
    enif: [21.736, 9.875, 2.4], homam: [22.691, 10.831, 3.4],
    // Aries
    hamal: [2.120, 23.463, 2.0], sheratan: [1.911, 20.808, 2.6], mesarthim: [1.892, 19.294, 3.9],
    // Ursa Major
    dubhe: [11.062, 61.751, 1.8], merak: [11.031, 56.382, 2.4], phecda: [11.897, 53.695, 2.4],
    megrez: [12.257, 57.033, 3.3], alioth: [12.900, 55.960, 1.8], mizar: [13.399, 54.925, 2.2],
    alkaid: [13.792, 49.313, 1.9],
    // Leo
    regulus: [10.139, 11.967, 1.4], denebola: [11.818, 14.572, 2.1], algieba: [10.333, 19.842, 2.0],
    zosma: [11.235, 20.524, 2.6], chertan: [11.237, 15.430, 3.3], etaLeo: [10.122, 16.763, 3.5],
    adhafera: [10.278, 23.417, 3.4], rasalas: [9.879, 26.007, 3.9], epsLeo: [9.764, 23.774, 3.0],
    // Summer triangle
    deneb: [20.690, 45.280, 1.3], sadr: [20.370, 40.257, 2.2], gienah: [20.770, 33.970, 2.5],
    deltaCyg: [19.750, 45.131, 2.9], albireo: [19.512, 27.960, 3.1],
    vega: [18.616, 38.784, 0.0], sheliak: [18.835, 33.363, 3.5], sulafat: [18.982, 32.690, 3.3],
    zetaLyr: [18.746, 37.605, 4.4], deltaLyr: [18.908, 36.899, 4.3],
    altair: [19.846, 8.868, 0.8], tarazed: [19.771, 10.613, 2.7], alshain: [19.922, 6.407, 3.7],
    // Others that light up the year
    arcturus: [14.261, 19.182, -0.05], spica: [13.420, -11.161, 1.0], antares: [16.490, -26.432, 1.0],
    fomalhaut: [22.961, -29.622, 1.2], polaris: [2.530, 89.264, 2.0], diphda: [0.726, -17.987, 2.0],
    menkar: [3.038, 4.090, 2.5], regor: [8.159, -47.337, 1.8]
  },
  constellations: [
    { name: 'Orion', lines: [['betelgeuse', 'bellatrix'], ['betelgeuse', 'alnitak'], ['bellatrix', 'mintaka'],
      ['mintaka', 'alnilam'], ['alnilam', 'alnitak'], ['alnitak', 'saiph'], ['mintaka', 'rigel'],
      ['betelgeuse', 'meissa'], ['bellatrix', 'meissa']] },
    { name: 'Taurus', zodiac: true, lines: [['lambdaTau', 'gammaTau'], ['gammaTau', 'deltaTau'], ['deltaTau', 'epsTau'],
      ['epsTau', 'elnath'], ['gammaTau', 'aldebaran'], ['aldebaran', 'zetaTau']] },
    { name: 'Pleiades', cluster: true, lines: [] , stars: ['alcyone', 'electra', 'maia', 'atlas', 'merope', 'taygeta'] },
    { name: 'Gemini', zodiac: true, lines: [['castor', 'pollux'], ['castor', 'mebsuta'], ['mebsuta', 'tejat'],
      ['pollux', 'wasat'], ['wasat', 'alhena']] },
    { name: 'Canis Major', lines: [['mirzam', 'sirius'], ['sirius', 'wezen'], ['wezen', 'adhara'], ['wezen', 'aludra']] },
    { name: 'Canis Minor', lines: [['procyon', 'gomeisa']] },
    { name: 'Auriga', lines: [['capella', 'menkalinan'], ['menkalinan', 'thetaAur'], ['thetaAur', 'elnath'],
      ['elnath', 'iotaAur'], ['iotaAur', 'capella']] },
    { name: 'Perseus', lines: [['gammaPer', 'mirfak'], ['mirfak', 'deltaPer'], ['deltaPer', 'epsPer'],
      ['epsPer', 'zetaPer'], ['mirfak', 'algol']] },
    { name: 'Cassiopeia', lines: [['caph', 'schedar'], ['schedar', 'gammaCas'], ['gammaCas', 'ruchbah'], ['ruchbah', 'segin']] },
    { name: 'Andromeda', lines: [['alpheratz', 'deltaAnd'], ['deltaAnd', 'mirach'], ['mirach', 'almach']] },
    { name: 'Pegasus', lines: [['markab', 'scheat'], ['scheat', 'alpheratz'], ['alpheratz', 'algenib'],
      ['algenib', 'markab'], ['markab', 'homam'], ['homam', 'enif']] },
    { name: 'Aries', zodiac: true, lines: [['hamal', 'sheratan'], ['sheratan', 'mesarthim']] },
    { name: 'Ursa Major', lines: [['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'],
      ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid']] },
    { name: 'Leo', zodiac: true, lines: [['regulus', 'etaLeo'], ['etaLeo', 'algieba'], ['algieba', 'adhafera'],
      ['adhafera', 'rasalas'], ['rasalas', 'epsLeo'], ['algieba', 'zosma'], ['zosma', 'denebola'],
      ['denebola', 'chertan'], ['chertan', 'regulus']] },
    { name: 'Cygnus', lines: [['deneb', 'sadr'], ['sadr', 'albireo'], ['deltaCyg', 'sadr'], ['sadr', 'gienah']] },
    { name: 'Lyra', lines: [['vega', 'zetaLyr'], ['zetaLyr', 'sheliak'], ['sheliak', 'sulafat'], ['sulafat', 'deltaLyr'], ['deltaLyr', 'zetaLyr']] },
    { name: 'Aquila', lines: [['tarazed', 'altair'], ['altair', 'alshain']] }
  ],
  // deep-sky glows: [RA h, Dec, size deg, rgb]
  nebulae: [
    [5.588, -5.39, 1.6, '255,120,170'],   // Orion Nebula
    [0.712, 41.27, 2.2, '190,180,255'],   // Andromeda Galaxy
    [20.98, 44.33, 3.0, '255,110,120'],   // North America Nebula
    [5.575, 9.9, 3.2, '255,100,120'],     // Lambda Orionis ring
    [3.79, 24.1, 1.4, '140,170,255']      // Pleiades reflection haze
  ]
};
