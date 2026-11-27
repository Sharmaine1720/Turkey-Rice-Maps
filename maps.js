// Map 1 coordinates are measured against the uncropped 1536 × 1024 illustration.
const mapSize = { width: 1536, height: 1024 };
const nodes = {
  gate: [968, 702],
  gateWalk: [968, 615],
  southWest: [315, 615],
  southCross: [1021, 615],
  westBranch: [1250, 699],
  westEnd: [1337, 875],
  eastBranch: [1409, 643],
  eastEnd: [1505, 811],
  southEast: [1508, 615],
  northCross: [1021, 442],
  northWest: [315, 442],
  northEast: [1508, 442],
  restaurant: [1021, 432],
};

const mainRoad = 'Xingmei 6th Road';
const branchRoad = 'Xingmei Road';
const connections = [
  ['gate', 'gateWalk', mainRoad],
  ['southWest', 'gateWalk', mainRoad],
  ['gateWalk', 'southCross', mainRoad],
  ['southCross', 'westBranch', mainRoad, false, [[1150, 615], [1188, 622], [1220, 652]]],
  ['westBranch', 'westEnd', branchRoad, false, [[1288, 776]]],
  ['eastBranch', 'eastEnd', branchRoad, false, [[1458, 728]]],
  ['eastBranch', 'southEast', mainRoad, false, [[1421, 623], [1458, 615]]],
  ['westBranch', 'eastBranch', branchRoad, true],
  ['southCross', 'northCross', mainRoad, true],
  ['northWest', 'northCross', mainRoad],
  ['northCross', 'northEast', mainRoad],
  ['northCross', 'restaurant', mainRoad],
];

export const missions = {
  1: {
    title: 'The First Bite',
    restaurant: 'Xing An Turkey Rice',
    chinese: '興安火雞肉飯',
    mapSize,
    nodes,
    connections,
    initialHeading: -Math.PI / 2,
    spriteWidth: 131,
  },
};

// Map 2 road centerlines use the native artwork dimensions. The START artwork
// covers the school entrance. The confirmed spawn is on the visible road beside it.
const west = 'Xingami Road';
const center = 'Xing’an Road';
const minzu = 'Minzu Road';
const xingan = 'Xing’an Street';
const xhizihui = 'Xhizihui Street';
const wufeye = 'Wufeye East Road';
missions[2] = {
  title: 'The Street Explorer',
  restaurant: 'Datong Turkey Rice',
  chinese: '大同火雞肉飯',
  mapSize: { width: 1535, height: 1024 },
  initialHeading: 0,
  spriteWidth: 134,
  nodes: {
    gate: [526, 741],
    lowerWestBank: [923, 741], lowerCenter: [951, 741], lowerEastBank: [978, 741],
    lowerMinzu: [1414, 659], minzuSouth: [1501, 805], centerSouth: [954, 855],
    westSouth: [486, 641], westMiddle: [487, 575], centerMiddle: [950, 575], minzuMiddle: [1358, 575],
    westUpper: [487, 425], centerUpper: [948, 427], minzuUpper: [1284, 430],
    compassBank: [460, 286], westNorth: [486, 274], westEastBank: [513, 274],
    centerWestBank: [917, 274], centerNorth: [944, 274], centerEastBank: [971, 274],
    minzuNorth: [1212, 276], westTop: [486, 147], centerTop: [944, 147], minzuTop: [1155, 147],
    restaurant: [1240, 288],
  },
  connections: [
    ['gate', 'lowerWestBank', mainRoad],
    ['lowerWestBank', 'lowerCenter', mainRoad, true],
    ['lowerCenter', 'lowerEastBank', mainRoad, true],
    ['lowerEastBank', 'lowerMinzu', mainRoad, false, [[1120, 742], [1171, 739], [1218, 727], [1312, 694]]],
    ['lowerCenter', 'centerSouth', center],
    ['lowerMinzu', 'minzuSouth', minzu],
    ['westSouth', 'westMiddle', west],
    ['westMiddle', 'westUpper', west],
    ['westUpper', 'westNorth', west],
    ['westNorth', 'westTop', west],
    ['compassBank', 'westNorth', xingan, true],
    ['westNorth', 'westEastBank', xingan, true],
    ['westEastBank', 'centerWestBank', xingan],
    ['centerWestBank', 'centerNorth', xingan, true],
    ['centerNorth', 'centerEastBank', xingan, true],
    ['centerEastBank', 'minzuNorth', xingan],
    ['centerNorth', 'centerTop', center],
    ['centerNorth', 'centerUpper', center],
    ['centerUpper', 'centerMiddle', center],
    ['centerMiddle', 'lowerCenter', center],
    ['westUpper', 'centerUpper', xhizihui],
    ['centerUpper', 'minzuUpper', xhizihui],
    ['westMiddle', 'centerMiddle', wufeye],
    ['centerMiddle', 'minzuMiddle', wufeye],
    ['minzuTop', 'minzuNorth', minzu],
    ['minzuNorth', 'minzuUpper', minzu],
    ['minzuUpper', 'minzuMiddle', minzu],
    ['minzuMiddle', 'lowerMinzu', minzu],
    ['minzuNorth', 'restaurant', minzu],
  ],
};

// The school artwork obscures the gate. The playable start is the first
// unobstructed section of Xingmei 6th Road next to the START sign.
const xingmei = 'Xingmei Road';
const heping = 'Heping Road';
const shizihui = 'Shizihui Street';
const xingye = 'Xingye East Road';
const wufeng = 'Wufeng South Road';
missions[3] = {
  title: 'The Lost Pikmin',
  restaurant: 'Heping Chiayi Turkey Rice',
  chinese: '和平嘉義火雞肉飯',
  mapSize: { width: 1536, height: 1024 },
  initialHeading: 0,
  spriteWidth: 175,
  nodes: {
    gate: [556, 834],
    lowerWestBank: [1078, 834], lowerCenter: [1105, 834], lowerEastBank: [1133, 834],
    lowerEast: [1504, 834], hepingSouth: [1105, 962],
    westSouth: [491, 709], hepingWufeng: [1105, 752],
    westMiddle: [491, 616], hepingMiddle: [1105, 616],
    westUpper: [491, 474], hepingUpper: [1105, 481], upperEast: [1504, 490],
    compassBank: [464, 320], westNorth: [491, 320], westEastBank: [521, 320],
    hepingWestBank: [1077, 320], hepingNorth: [1105, 320],
    westTop: [491, 191], hepingTop: [1105, 191], restaurant: [1134, 320],
  },
  connections: [
    ['gate', 'lowerWestBank', mainRoad],
    ['lowerWestBank', 'lowerCenter', mainRoad, true],
    ['lowerCenter', 'lowerEastBank', mainRoad, true],
    ['lowerEastBank', 'lowerEast', mainRoad],
    ['lowerCenter', 'hepingSouth', heping],
    ['lowerCenter', 'hepingWufeng', heping],
    ['westSouth', 'hepingWufeng', wufeng, false, [[518, 744], [552, 752]]],
    ['westSouth', 'westMiddle', xingmei],
    ['westMiddle', 'westUpper', xingmei],
    ['westUpper', 'westNorth', xingmei],
    ['westNorth', 'westTop', xingmei],
    ['compassBank', 'westNorth', xingan, true],
    ['westNorth', 'westEastBank', xingan, true],
    ['westEastBank', 'hepingWestBank', xingan],
    ['hepingWestBank', 'hepingNorth', xingan, true],
    ['hepingNorth', 'restaurant', xingan, true],
    ['hepingNorth', 'hepingTop', heping],
    ['hepingNorth', 'hepingUpper', heping],
    ['hepingUpper', 'hepingMiddle', heping],
    ['hepingMiddle', 'hepingWufeng', heping],
    ['westUpper', 'hepingUpper', shizihui],
    ['hepingUpper', 'upperEast', shizihui],
    ['westMiddle', 'hepingMiddle', xingye],
  ],
};
