// East is +x and the Thames is to the south. The two maps use different
// projections. Keep the sequence of turnings, allowing more room around
// the Exchange and compressing the long walk east to Aldgate.
export const londonPlan = {
  roads: [
    // From the bridge to the gate. Cornhill, Lombard Street and
    // Threadneedle Street fan out from the same junction in the west.
    [
      'Fish Street Hill',
      6.3,
      [
        [-135, 41],
        [-133, 23],
        [-125, 6],
        [-112, -12],
      ],
    ],
    [
      'Gracechurch Street',
      6.6,
      [
        [-112, -12],
        [-98, -26],
        [-76, -45],
        [-64, -59],
        [-51, -79],
      ],
    ],
    [
      'Bishopsgate Street',
      6.5,
      [
        [-51, -79],
        [-47, -94],
        [-43, -107],
        [-32, -128],
        [-19, -150],
      ],
    ],
    [
      'Cornhill',
      7,
      [
        [-180, -64],
        [-160, -69],
        [-143, -72],
        [-110, -75],
        [-85, -76],
        [-51, -79],
      ],
    ],
    [
      'Lombard Street',
      5.8,
      [
        [-180, -64],
        [-163, -62],
        [-131, -55],
        [-104, -48],
        [-76, -45],
      ],
    ],
    [
      'Threadneedle Street',
      5.6,
      [
        [-180, -64],
        [-168, -80],
        [-161, -97],
        [-148, -103],
        [-125, -104],
        [-95, -105],
        [-72, -107],
        [-43, -107],
      ],
    ],
    [
      'Leadenhall Street',
      6.3,
      [
        [-51, -79],
        [-35, -85],
        [-5, -88],
        [16, -92],
        [43, -96],
        [75, -97],
        [111, -99],
        [129, -103],
      ],
    ],
    [
      'Aldgate High Street',
      6.6,
      [
        [129, -103],
        [157, -109],
        [180, -120],
      ],
    ],
    [
      'Fenchurch Street',
      6.2,
      [
        [-76, -45],
        [-42, -43],
        [-21, -43],
        [-8, -45],
        [10, -49],
        [32, -55],
        [54, -64],
        [77, -76],
        [111, -99],
      ],
    ],

    // Exchange alleys and the approaches to the college.
    [
      'Bartholomew Lane',
      4.1,
      [
        [-161, -97],
        [-169, -112],
        [-166, -137],
        [-162, -150],
      ],
    ],
    [
      'Castle Alley',
      3.2,
      [
        [-148, -103],
        [-145, -89],
        [-143, -72],
      ],
    ],
    [
      'Passage to the Crown',
      3.1,
      [
        [-148, -103],
        [-148, -111],
      ],
    ],
    [
      'Exchange side court',
      3.1,
      [
        [-110, -75],
        [-107, -89],
      ],
    ],
    [
      'Finch Lane',
      3.5,
      [
        [-95, -105],
        [-94, -94],
        [-90, -90],
        [-85, -76],
      ],
    ],
    [
      'St Benet Fink churchyard',
      3.1,
      [
        [-109, -104.5],
        [-114, -117],
        [-108, -124],
      ],
    ],
    [
      'Broad Street',
      5.4,
      [
        [-95, -105],
        [-92, -124],
        [-84, -136],
        [-74, -150],
      ],
    ],
    [
      'Throgmorton Street',
      4.3,
      [
        [-180, -135],
        [-166, -137],
        [-138, -138],
        [-113, -131],
        [-92, -124],
      ],
    ],
    [
      'Passage to Austin Friars',
      3.2,
      [
        [-138, -138],
        [-131, -146],
        [-113, -148],
        [-111, -150],
      ],
    ],
    [
      'Crosby Place entrance',
      3.3,
      [
        [-32, -128],
        [-15, -124],
        [-1, -126],
      ],
    ],
    [
      'Great St Helen’s',
      4,
      [
        [-43, -107],
        [-27, -106],
        [-11, -111],
        [4, -112],
        [13, -116],
      ],
    ],
    [
      'St Mary Axe',
      4.3,
      [
        [16, -92],
        [13, -116],
        [18, -134],
        [27, -150],
      ],
    ],
    [
      'Camomile Street',
      4.2,
      [
        [-19, -150],
        [7, -148],
        [27, -150],
      ],
    ],
    [
      'Bevis Marks',
      4.2,
      [
        [27, -150],
        [55, -142],
        [80, -134],
        [97, -126],
      ],
    ],
    [
      'Houndsditch',
      5.7,
      [
        [81, -150],
        [109, -137],
        [137, -122],
        [157, -109],
      ],
    ],
    [
      'Bury Street',
      3.4,
      [
        [43, -96],
        [40, -113],
        [44, -128],
        [55, -142],
      ],
    ],
    [
      'Creechurch Lane',
      3.7,
      [
        [75, -97],
        [72, -114],
        [82, -123],
        [97, -126],
      ],
    ],
    [
      'Duke’s Place',
      3.6,
      [
        [97, -126],
        [111, -114],
        [129, -103],
      ],
    ],

    // The lanes between Cornhill and Eastcheap. The market is reached
    // from Gracechurch Street and from Lime Street round the eastern side.
    [
      'Birchin Lane',
      3.7,
      [
        [-143, -72],
        [-146, -58.3],
      ],
    ],
    [
      'Exchange Alley',
      3.1,
      [
        [-122, -74],
        [-123, -65],
        [-112, -64],
        [-110, -49.5],
      ],
    ],
    [
      'Gracechurch passage',
      3.1,
      [
        [-85, -76],
        [-81, -63],
        [-76, -57],
        [-66, -56.6],
      ],
    ],
    [
      'Abchurch Lane',
      3.8,
      [
        [-163, -62],
        [-167, -42],
        [-177, -21],
      ],
    ],
    [
      'Sherborne Lane',
      3.2,
      [
        [-131, -55],
        [-137, -38],
        [-146, -17],
      ],
    ],
    [
      'Clement’s Lane',
      3.8,
      [
        [-104, -48],
        [-112, -33],
        [-121, -26],
        [-128, -14],
      ],
    ],
    [
      'Eastcheap passage',
      3.1,
      [
        [-167, -42],
        [-148, -39],
        [-137, -38],
        [-112, -33],
      ],
    ],
    [
      'Leadenhall market entrance',
      4.2,
      [
        [-58, -68],
        [-46, -67],
        [-41, -63],
        [-38, -56],
      ],
    ],
    [
      'Leadenhall passage',
      3.3,
      [
        [-38, -56],
        [-20, -55],
        [-4, -57],
      ],
    ],
    [
      'Lime Street',
      4.2,
      [
        [16, -92],
        [12, -75],
        [6, -65],
        [-4, -57],
        [-8, -45],
      ],
    ],
    [
      'Billiter Lane',
      3.4,
      [
        [43, -96],
        [46, -81],
        [54, -64],
      ],
    ],
    [
      'Fenchurch passage',
      3.1,
      [
        [32, -55],
        [29, -67],
        [29, -76],
        [43, -77],
        [46, -81],
      ],
    ],

    // Tower Street Ward. Hart Street turns east out of Mark Lane.
    // In 1665 the Navy Office still stood east of Seething Lane.
    [
      'Philpot Lane',
      4.1,
      [
        [-63, -44.2],
        [-70, -28],
        [-71, -11],
      ],
    ],
    [
      'Rood Lane',
      3.6,
      [
        [-42, -43],
        [-45, -25],
        [-45, -16],
      ],
    ],
    [
      'Mincing Lane',
      4.2,
      [
        [-21, -43],
        [-18, -26],
        [-19, -14],
        [-15, -8],
      ],
    ],
    [
      'Mark Lane',
      4.4,
      [
        [10, -49],
        [9, -39],
        [10, -15],
        [8, -4],
      ],
    ],
    [
      'Hart Street',
      3.8,
      [
        [9, -39],
        [27, -40],
        [48, -42],
      ],
    ],
    [
      'Seething Lane',
      4.1,
      [
        [48, -42],
        [47, -24],
        [48, -12],
        [48, 1],
      ],
    ],
    [
      'Crutched Friars',
      4.5,
      [
        [48, -42],
        [72, -50],
        [96, -57],
        [114, -66],
      ],
    ],
    [
      'Jewry Street',
      4.2,
      [
        [129, -103],
        [119, -83],
        [114, -66],
      ],
    ],
    [
      'Poor Jewry Lane',
      3.5,
      [
        [114, -66],
        [116, -51],
        [126, -39],
        [128, -30],
      ],
    ],
    [
      'Garden path',
      3.1,
      [
        [72, -50],
        [80, -39],
        [83, -26],
        [84, -13],
      ],
    ],
    [
      'The Minories',
      6,
      [
        [157, -109],
        [165, -92],
        [169, -69],
        [172, -51],
        [176, -30],
      ],
    ],
    [
      'Tower Hill',
      5,
      [
        [180, -25],
        [176, -30],
        [157, -30],
        [134, -28],
        [108, -28],
        [94, -28],
        [91, -17],
        [89, 7],
        [89, 25],
      ],
    ],

    // East and west routes to Tower Hill, and the stairs, lanes and
    // quays between them. The two Church Lanes flank St Dunstan’s.
    [
      'Great Eastcheap',
      6.6,
      [
        [-180, -21],
        [-146, -17],
        [-128, -14],
        [-112, -12],
      ],
    ],
    [
      'Little Eastcheap',
      5.5,
      [
        [-112, -12],
        [-94, -10],
        [-71, -11],
        [-60, -15],
        [-45, -16],
        [-31, -15],
        [-30, -11],
      ],
    ],
    [
      'Great Tower Street',
      6.1,
      [
        [-30, -11],
        [-15, -8],
        [8, -4],
        [28, -1],
        [48, 1],
        [68, 2],
        [82, 4],
        [89, 7],
      ],
    ],
    [
      'Thames Street',
      5.6,
      [
        [-180, 18],
        [-151, 21],
        [-133, 23],
        [-109, 25],
        [-84, 27],
        [-57, 28],
        [-31, 29],
        [-6, 29],
        [21, 30],
        [40, 32],
        [56, 36],
        [89, 37],
      ],
    ],
    [
      'St Michael’s Lane',
      3.8,
      [
        [-164, -19],
        [-167, 0],
        [-175, 18.5],
      ],
    ],
    [
      'Crooked Lane',
      3.6,
      [
        [-167, 0],
        [-148, 4],
        [-145, 8],
        [-126, 8],
      ],
    ],
    [
      'Pudding Lane',
      3.8,
      [
        [-94, -10],
        [-100, 6],
        [-109, 25],
      ],
    ],
    [
      'Botolph Lane',
      3.5,
      [
        [-81, -10.6],
        [-86, 6],
        [-94, 26],
      ],
    ],
    [
      'St Mary at Hill',
      3.9,
      [
        [-71, -11],
        [-73, 4],
        [-79, 27.2],
      ],
    ],
    [
      'Love Lane',
      3.1,
      [
        [-100, 6],
        [-86, 6],
        [-73, 4],
        [-59, 4],
      ],
    ],
    [
      'West Church Lane',
      3.5,
      [
        [-60, -15],
        [-59, 4],
        [-57, 28],
      ],
    ],
    [
      'East Church Lane',
      3.4,
      [
        [-23, -9.6],
        [-24, 6],
        [-23, 29],
      ],
    ],
    [
      'Harp Lane',
      3.2,
      [
        [-15, -8],
        [-15, 9],
        [-14, 29],
      ],
    ],
    [
      'Water Lane',
      4.4,
      [
        [-5, -6.3],
        [-6, 12],
        [-6, 29],
      ],
    ],
    [
      'Bear Lane',
      3.4,
      [
        [28, -1],
        [30, 11],
        [29, 30.8],
      ],
    ],
    [
      'Tower Dock',
      4.8,
      [
        [89, 25],
        [89, 37],
        [89, 41],
      ],
    ],
    [
      'Old Swan stairs',
      3.1,
      [
        [-151, 21],
        [-154, 33],
        [-155, 41],
      ],
    ],
    [
      'Bridge foot',
      3.2,
      [
        [-119, 24.2],
        [-122, 37],
      ],
    ],
    [
      'Botolph Wharf',
      3.4,
      [
        [-94, 26],
        [-96, 38],
      ],
    ],
    [
      'Billingsgate',
      5,
      [
        [-79, 27.2],
        [-78, 37],
      ],
    ],
    [
      'St Dunstan’s stairs',
      3.2,
      [
        [-31, 29],
        [-31, 40],
      ],
    ],
    [
      'Custom House quay',
      4.2,
      [
        [-6, 29],
        [-5, 39],
      ],
    ],
  ],
  water: [
    [-240, 46],
    [-203, 45],
    [-182, 48],
    [-167, 46],
    [-163, 42],
    [-152, 42],
    [-150, 45],
    [-143, 44],
    [-141, 41],
    [-135, 41],
    [-128, 41],
    [-124, 38],
    [-116, 38],
    [-114, 41],
    [-103, 42],
    [-100, 39],
    [-90, 39],
    [-85, 42],
    [-82, 38],
    [-75, 37],
    [-72, 41],
    [-63, 41],
    [-61, 44],
    [-48, 43],
    [-45, 40],
    [-36, 40],
    [-34, 42],
    [-23, 42],
    [-21, 40],
    [-8, 40],
    [-5, 39],
    [12, 39],
    [15, 42],
    [24, 42],
    [27, 40],
    [39, 41],
    [42, 44],
    [56, 44],
    [59, 46],
    [73, 46],
    [76, 44],
    [84, 44],
    [88, 42],
    [95, 43],
    [109, 45],
    [143, 46],
    [166, 46],
    [175, 45],
    [180, 43],
    [186, 43],
    [190, 46],
    [210, 43],
    [240, 47],
  ],
  squares: [
    [
      'Tower of London',
      [
        [96, -23],
        [175, -23],
        [175, 37],
        [96, 37],
      ],
    ],
    [
      'Great Tower Hill',
      [
        [82, 6],
        [83, -21],
        [93, -40],
        [114, -42],
        [127, -24],
        [96, -23],
        [96, 37],
        [84, 39],
      ],
    ],
    [
      'Little Tower Hill',
      [
        [128, -24],
        [139, -36],
        [159, -41],
        [175, -39],
        [180, -24],
      ],
    ],
    [
      'Billingsgate',
      [
        [-88, 27],
        [-68, 27],
        [-72, 41],
        [-85, 41],
      ],
    ],
    [
      'Custom House quay',
      [
        [-9, 31],
        [14, 32],
        [16, 41],
        [-10, 39],
      ],
    ],
    [
      'Leadenhall market',
      [
        [-52, -64],
        [-34, -65],
        [-33, -59],
        [-18, -58],
        [-20, -48],
        [-48, -49],
      ],
    ],
    [
      'Royal Exchange',
      [
        [-140, -102],
        [-108, -102],
        [-109, -75],
        [-140, -72],
      ],
    ],
    [
      'Crown Tavern yard',
      [
        [-160, -115],
        [-136, -115],
        [-136, -107],
        [-160, -107],
      ],
    ],
    [
      'Gresham College garden',
      [
        [-86, -130],
        [-80, -143],
        [-53, -145],
        [-43, -134],
        [-47, -117],
        [-60, -116],
      ],
    ],
    [
      'Gresham College court',
      [
        [-78, -118],
        [-54, -118],
        [-54, -107],
        [-78, -107],
      ],
    ],
    [
      'East India House yard',
      [
        [-32, -66],
        [-8, -66],
        [-8, -58],
        [-32, -58],
      ],
    ],
    [
      'Belfry court',
      [
        [133, -93],
        [157, -93],
        [157, -71],
        [133, -71],
      ],
    ],
    [
      'St Helen’s churchyard',
      [
        [-18, -120],
        [8, -122],
        [9, -105],
        [-12, -102],
      ],
    ],
    [
      'St Olave’s churchyard',
      [
        [14, -36],
        [44, -39],
        [44, -10],
        [15, -10],
      ],
    ],
    [
      'Navy Office yard',
      [
        [53, -39],
        [71, -42],
        [78, -27],
        [78, -6],
        [53, -6],
      ],
    ],
    [
      'St Dunstan’s churchyard',
      [
        [-56, -6],
        [-28, -6],
        [-27, 22],
        [-55, 24],
      ],
    ],
    [
      'All Hallows churchyard',
      [
        [53, 6],
        [81, 9],
        [82, 33],
        [52, 32],
      ],
    ],
  ],
  sites: [
    [10, 16],
    [-66, -122],
    [-148, -121],
    [-20, -72],
    [-124, -91],
    [66, -20],
    [145, -85],
  ],
  churches: [
    [-41, 10],
    [29, -23],
    [68, 20],
  ],
  labels: [
    ['Cornhill', -122, -73.9, -0.09],
    ['Bishopsgate', -35, -122, -1.08],
    ['Leadenhall Street', 39, -95.3, -0.09],
    ['Fenchurch Street', 0, -46.8, -0.23],
    ['Gracechurch', -82, -40, -0.77],
    ['Eastcheap', -94, -11, 0.04],
    ['Tower Street', 21, -2, 0.13],
    ['Billingsgate', -79, 33, 0],
    ['Great Tower Hill', 106, -31, -0.08],
    ['Tower of London', 136, 9, 0],
  ],
  sources: [
    [
      'London Museum, Hollar’s old St Paul’s from the west',
      'https://www.londonmuseum.org.uk/collections/v/object-99134/st-pauls-from-the-west/',
    ],
    [
      'London City Churches, All Hallows Barking and its brick tower, p. 31',
      'https://upload.wikimedia.org/wikipedia/commons/d/de/London_city_churches_%28IA_londoncitychurch00dani%29.pdf#page=31',
    ],
    [
      'Historic Royal Palaces, the Tower precinct in 1597, p. 14',
      'https://www.hrp.org.uk/media/2978/tower-of-london-historic-environment-source-capsule.pdf#page=14',
    ],
    [
      'Newcourt and Faithorne, London, 1658. Detail in Mitton, plate VII',
      'https://www.gutenberg.org/files/40274/old/40274-h/images/i_066.jpg',
    ],
    [
      'Ogilby and Morgan, London, 1677. Detail in Mitton, plate VIII',
      'https://www.gutenberg.org/files/40274/old/40274-h/images/i_070.jpg',
    ],
    ['A Survey of London, 1633. Tower Street Ward', 'https://mapoflondon.uvic.ca/stow_1633_TOWE4.htm'],
    [
      'London and Middlesex Archaeological Society, Transactions 19. The Navy Office site',
      'https://www.lamas.org.uk/transactions-archive/Vol%2019.pdf#page=130',
    ],
    [
      'British Library, East India Company headquarters on Leadenhall Street',
      'https://www.bl.uk/stories/blogs/posts/east-india-company-headquarters-on-leadenhall-street',
    ],
    [
      'Thomas Blagrave at the Crown Tavern in Threadneedle Street',
      'https://c17thlondontokens.com/2013/10/12/thomas-blagrave-at-the-crown-tavern-in-threadneedle-street/',
    ],
    [
      'Borough and Bankside in 1658, London Borough of Southwark',
      'https://ideal-homes.gre.ac.uk/southwark/assets/maps/borough/1658.html',
    ],
    [
      'Southwark Council, Borough High Street, pp. 12–15',
      'https://services.southwark.gov.uk/assets/attach/2125/Borough_High_Street.pdf#page=13',
    ],
  ],
  note: 'Look for the two Church Lanes on either side of St Dunstan’s. Both led down to Thames Street. The 1658 map shows the City Pepys knew. We used a survey published after the Great Fire to help trace the turns, keeping the Navy Office on its earlier side of Seething Lane, the east. Across the bridge, follow Borough High Street south or turn east along Tooley Street. The main roads follow the 1658 plan. Distances are compressed. The smaller courts, houses, residents, messages and outlying villages are imagined.',
}
