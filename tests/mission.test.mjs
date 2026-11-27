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

test('recognizes only three movement commands and rejects conflicting and unrelated speech', () => {
  for (const [words, command] of [
    ['Go straight ahead!', 'straight'], ['Go straight on Xingmei 6th Road', 'straight'],
    ['Turn left at the intersection', 'left'], ['Turn right at Minzu Road', 'right'],
  ]) {
    assert.equal(parseMovement(words), command);
  }
  for (const words of ['go straight then turn left', 'cross the road', 'cross the street', 'turn around', 'make a U-turn', 'it’s on your left', 'it’s on your right', 'restaurant', 'have lunch']) {
    assert.equal(parseMovement(words), null);
  }
});

test('shortest route from the main gate reaches the restaurant and scores 100', () => {
  const commands = ['straight', 'right', 'left', 'straight'];
  const { node, distance } = traverse(commands);
  assert.equal(node, destination);
  assert.equal(commands.length, minimumCommands);
  assert.ok(Math.abs(distance - shortestDistance) < 1e-8);
  assert.equal(scoreMission(commands.length, distance, true), 100);
});

test('a wrong turn to a dead end is valid and has no available forward direction', () => {
  const { node, distance } = traverse(['straight', 'left']);
  assert.equal(node, 'southWest');
  for (const command of ['straight', 'left', 'right']) {
    assert.equal(chooseEdge(node, Math.PI, command, 'gateWalk'), undefined);
  }
  assert.ok(scoreMission(minimumCommands + 1, shortestDistance + distance, true) < 100);
  assert.equal(scoreMission(300, 0, false), 50);
});

test('go straight follows a marked crossing directly ahead', () => {
  const edge = chooseEdge('southCross', -Math.PI / 2, 'straight', 'gateWalk');
  assert.equal(edge.to, 'northCross');
  assert.equal(edge.crossing, true);
});

function verifyShortestRoute(mission, instructions) {
  const game = createNavigation(mission);
  let node = game.start;
  let facing = mission.initialHeading;
  let previous = null;
  let length = 0;
  let crossed = false;
  for (const command of instructions) {
    const edge = game.chooseEdge(node, facing, command, previous);
    assert.ok(edge, command + ' from ' + node);
    crossed ||= edge.crossing;
    previous = node;
    node = edge.to;
    facing = edge.arrival;
    length += edge.length;
  }
  assert.equal(node, game.destination);
  assert.equal(crossed, true);
  assert.ok(Math.abs(length - game.shortestDistance) < 1e-8);
  assert.equal(game.scoreMission(instructions.length, length, true), 100);
}

test('Mission 2 reaches Datong through a marked crossing and scores 100 on the shortest route', () => {
  verifyShortestRoute(missions[2], ['straight', 'straight', 'left', 'straight', 'straight', 'right', 'straight', 'straight']);
});

test('Mission 3 reaches Heping through a marked crossing and scores 100 on the shortest route', () => {
  verifyShortestRoute(missions[3], ['straight', 'straight', 'left', 'straight', 'straight', 'straight', 'right']);
});

test('Mission 4 reaches Chiayi Ren through a marked crossing and scores 100 on the shortest route', () => {
  verifyShortestRoute(missions[4], ['straight', 'left', 'straight', 'straight', 'straight', 'straight', 'right', 'straight']);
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
    for (const command of ['straight', 'left', 'right']) {
      const edge = game.chooseEdge(node, facing, command, previous);
      if (!edge) continue;
      reached.add(node + '|' + edge.to);
      queue.push({ node: edge.to, facing: edge.arrival, previous: node });
    }
  }
  for (const [a, b] of mission.connections) {
    assert.ok(reached.has(a + '|' + b) || reached.has(b + '|' + a), a + ' ↔ ' + b);
  }
}

for (const level of [1, 2, 3, 4]) {
  test('all Mission ' + level + ' road segments can be reached by voice before finishing', () => {
    verifyRoadAccess(missions[level]);
  });
}
