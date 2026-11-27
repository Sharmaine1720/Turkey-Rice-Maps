// Map 1 coordinates are measured against the uncropped 1536 × 1024 illustration.
export const mapSize = { width: 1536, height: 1024 };
export const nodes = {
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

export const start = 'gate';
export const destination = 'restaurant';
export const initialHeading = -Math.PI / 2;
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

const heading = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const delta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const outgoing = Object.fromEntries(Object.keys(nodes).map((node) => [node, []]));

for (const [from, to, street, crossing = false, bends = []] of connections) {
  const points = [nodes[from], ...bends, nodes[to]];
  const length = points.slice(1).reduce((sum, point, index) => sum + distance(points[index], point), 0);
  for (const [source, target, path] of [[from, to, points], [to, from, [...points].reverse()]]) {
    outgoing[source].push({
      from: source, to: target, street, crossing, path, length,
      heading: heading(path[0], path[1]),
      arrival: heading(path.at(-2), path.at(-1)),
    });
  }
}

const turns = { straight: 0, left: -Math.PI / 2, right: Math.PI / 2, around: Math.PI };
export function chooseEdge(node, facing, command, previous = null) {
  const options = outgoing[node];
  if (command === 'cross') return options.find((edge) => edge.crossing);
  if (command === 'around' && previous) {
    return options.find((edge) => edge.to === previous);
  }
  const turn = turns[command];
  if (turn === undefined) return undefined;
  const candidates = options.map((edge) => [edge, Math.abs(delta(facing + turn, edge.heading))])
    .filter(([, error]) => error <= Math.PI / 4)
    .sort((a, b) => a[1] - b[1]);
  return candidates[0]?.[0];
}

function shortest(weight) {
  const distances = new Map([[start, 0]]);
  const pending = new Set(Object.keys(nodes));
  while (pending.size) {
    const [node] = [...pending].sort((a, b) => (distances.get(a) ?? Infinity) - (distances.get(b) ?? Infinity));
    const current = distances.get(node) ?? Infinity;
    if (node === destination) return current;
    pending.delete(node);
    for (const edge of outgoing[node]) {
      const next = current + weight(edge);
      if (next < (distances.get(edge.to) ?? Infinity)) distances.set(edge.to, next);
    }
  }
  return Infinity;
}

export const minimumCommands = shortest(() => 1);
export const shortestDistance = shortest((edge) => edge.length);

export function scoreMission(commands, traveled, reached) {
  const navigation = 50 * Math.min(Math.max(commands, 0) / minimumCommands, 1);
  const efficiency = reached && traveled > 0 ? 20 * Math.min(shortestDistance / traveled, 1) : 0;
  return Math.round(navigation + (reached ? 30 : 0) + efficiency);
}

export function sampleEdge(edge, fraction) {
  let remaining = Math.min(Math.max(fraction, 0), 1) * edge.length;
  for (let i = 1; i < edge.path.length; i++) {
    const a = edge.path[i - 1];
    const b = edge.path[i];
    const length = distance(a, b);
    if (remaining <= length || i === edge.path.length - 1) {
      const portion = Math.min(1, remaining / length);
      return {
        point: [a[0] + (b[0] - a[0]) * portion, a[1] + (b[1] - a[1]) * portion],
        facing: heading(a, b),
      };
    }
    remaining -= length;
  }
}

export function drawGraph(canvas) {
  canvas.width = mapSize.width;
  canvas.height = mapSize.height;
  const ctx = canvas.getContext('2d');
  for (const [from, to] of connections) {
    const edge = outgoing[from].find((item) => item.to === to);
    ctx.strokeStyle = edge.crossing ? '#ffdb29' : '#27eaff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    edge.path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
    const { point: [x, y], facing } = sampleEdge(edge, .5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(facing);
    ctx.beginPath();
    ctx.moveTo(-8, -7);
    ctx.lineTo(5, 0);
    ctx.lineTo(-8, 7);
    ctx.stroke();
    ctx.restore();
  }
  for (const [name, [x, y]] of Object.entries(nodes)) {
    ctx.fillStyle = '#fc497c';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 16px system-ui';
    ctx.strokeStyle = '#082131';
    ctx.strokeText(name, x + 9, y + 5);
    ctx.fillStyle = 'white';
    ctx.fillText(name, x + 9, y + 5);
  }
}
