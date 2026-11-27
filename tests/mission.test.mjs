import assert from 'node:assert/strict';
import test from 'node:test';
import { createNavigation, sampleEdge } from '../navigation.js';
import { missions } from '../maps.js';
import { parseMovement } from '../speech.js';

const { initialHeading, nodes } = missions[1];
const { chooseEdge, destination, minimumCommands, scoreMission, shortestDistance, start } = createNavigation(missions[1]);

function traverse(commands) {
  let node = start;
  let facing = initialHeading;
  let previous = null;
  let distance = 0;
  for (const command of commands) {
    const edge = chooseEdge(node, facing, command, previous);
    assert.ok(edge, command + ' from ' + node);
    assert.deepEqual(sampleEdge(edge, 0).point, nodes[node]);
    const end = sampleEdge(edge, 1).point;
    assert.ok(end.every((value, i) => Math.abs(value - nodes[edge.to][i]) < 1e-8));
    previous = node;
    node = edge.to;
    facing = edge.arrival;
    distance += edge.length;
  }
  return { node, distance };
}

test('recognizes five commands and rejects conflicting and unrelated speech', () => {
  for (const [words, command] of [
    ['Go straight ahead!', 'straight'], ['Go straight on Xingmei 6th Road', 'straight'],
    ['Turn left at the intersection', 'left'], ['Turn right at Minzu Road', 'right'],
    ['Cross Xingmei 6th Road', 'cross'], ['Cross the street', 'cross'], ['Make a U-turn', 'around'],
  ]) {
    assert.equal(parseMovement(words), command);
  }
  for (const words of ['go straight then turn left', 'cross the river', 'have lunch']) {
    assert.equal(parseMovement(words), null);
  }
});

test('shortest route from the main gate reaches the restaurant and scores 100', () => {
  const commands = ['straight', 'right', 'cross', 'straight'];
  const { node, distance } = traverse(commands);
  assert.equal(node, destination);
  assert.equal(commands.length, minimumCommands);
  assert.ok(Math.abs(distance - shortestDistance) < 1e-8);
  assert.equal(scoreMission(commands.length, distance, true), 100);
});

test('wrong turns remain valid, relative turns change, and backtracking recovers', () => {
  const commands = ['straight', 'left', 'around', 'straight', 'cross', 'straight'];
  const { node, distance } = traverse(commands);
  assert.equal(node, destination);
  assert.ok(distance > shortestDistance);
  assert.ok(scoreMission(commands.length, distance, true) < 100);
  assert.equal(chooseEdge(start, initialHeading, 'cross'), undefined);
  assert.equal(scoreMission(300, 0, false), 50);
});

test('diagonal branch, second crossing, and illustrated road ends are explorable', () => {
  assert.equal(traverse(['straight', 'right', 'straight', 'cross', 'straight']).node, 'southEast');
  assert.equal(traverse(['straight', 'right', 'straight', 'straight', 'around', 'cross', 'right']).node, 'eastEnd');
});

function verifyShortestRoute(mission, instructions) {
  const game = createNavigation(mission);
  let node = game.start;
  let facing = mission.initialHeading;
  let previous = null;
  let length = 0;
  for (const command of instructions) {
    const edge = game.chooseEdge(node, facing, command, previous);
    assert.ok(edge, command + ' from ' + node);
    if (command === 'cross') assert.equal(edge.crossing, true);
    previous = node;
    node = edge.to;
    facing = edge.arrival;
    length += edge.length;
  }
  assert.equal(node, game.destination);
  assert.ok(Math.abs(length - game.shortestDistance) < 1e-8);
  assert.equal(game.scoreMission(instructions.length, length, true), 100);
}

test('Mission 2 reaches Datong through a marked crossing and scores 100 on the shortest route', () => {
  verifyShortestRoute(missions[2], ['straight', 'cross', 'left', 'straight', 'straight', 'right', 'straight', 'straight']);
});

test('Mission 3 reaches Heping through a marked crossing and scores 100 on the shortest route', () => {
  verifyShortestRoute(missions[3], ['straight', 'cross', 'left', 'straight', 'straight', 'straight', 'right']);
});

function verifyRoadAccess(mission) {
  const game = createNavigation(mission);
  const queue = [{ node: game.start, facing: mission.initialHeading, previous: null }];
  const visited = new Set();
  const reached = new Set();
  while (queue.length) {
    const { node, facing, previous } = queue.shift();
    const key = node + '|' + previous;
    if (visited.has(key) || node === game.destination) continue;
    visited.add(key);
    for (const command of ['straight', 'left', 'right', 'around', 'cross']) {
      const edge = game.chooseEdge(node, facing, command, previous);
      if (!edge) continue;
      reached.add(node + '|' + edge.to);
      queue.push({ node: edge.to, facing: edge.arrival, previous: node });
    }
  }
  for (const [a, b] of mission.connections) {
    assert.ok(reached.has(a + '|' + b), a + ' → ' + b);
    if (b !== game.destination) assert.ok(reached.has(b + '|' + a), b + ' → ' + a);
  }
}

for (const level of [2, 3]) {
  test('all Mission ' + level + ' road segments can be reached by voice before finishing', () => {
    verifyRoadAccess(missions[level]);
  });
}
