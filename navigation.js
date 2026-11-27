const heading = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const delta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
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

export function createNavigation({ mapSize, nodes, connections, initialHeading }) {
  const start = 'gate';
  const destination = 'restaurant';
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
  function chooseEdge(node, facing, command, previous = null) {
    const options = outgoing[node];
    if (command === 'cross') {
      const crossings = options.filter((edge) => edge.crossing);
      if (crossings.length === 1) return crossings[0];
      return crossings.find((edge) => Math.abs(delta(facing, edge.heading)) <= Math.PI / 4);
    }
    if (command === 'around' && previous) {
      return options.find((edge) => edge.to === previous);
    }
    const turn = turns[command];
    if (turn === undefined) return undefined;
    const candidates = options.map((edge) => [edge, Math.abs(delta(facing + turn, edge.heading))])
      .filter(([edge, error]) => {
        if (command !== 'left' && command !== 'right') return error <= Math.PI / 4;
        const relative = delta(facing, edge.heading) * Math.sign(turn);
        return edge.to !== previous && relative >= Math.PI / 4;
      })
      .sort((a, b) => a[1] - b[1]);
    return candidates[0]?.[0];
  }

  function shortest(weight) {
    const pending = [{ node: start, facing: initialHeading, previous: null, cost: 0 }];
    const visited = new Set();
    while (pending.length) {
      pending.sort((a, b) => b.cost - a.cost);
      const { node, facing, previous, cost } = pending.pop();
      const key = node + '|' + previous;
      if (visited.has(key)) continue;
      if (node === destination) return cost;
      visited.add(key);
      for (const command of [...Object.keys(turns), 'cross']) {
        const edge = chooseEdge(node, facing, command, previous);
        if (edge) pending.push({ node: edge.to, facing: edge.arrival, previous: node, cost: cost + weight(edge) });
      }
    }
    return Infinity;
  }

  const minimumCommands = shortest(() => 1);
  const shortestDistance = shortest((edge) => edge.length);

  function scoreMission(commands, traveled, reached) {
    const navigation = 50 * Math.min(Math.max(commands, 0) / minimumCommands, 1);
    const efficiency = reached && traveled > 0 ? 20 * Math.min(shortestDistance / traveled, 1) : 0;
    return Math.round(navigation + (reached ? 30 : 0) + efficiency);
  }

  function drawGraph(canvas) {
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

  return { chooseEdge, drawGraph, minimumCommands, shortestDistance, scoreMission, start, destination };
}
