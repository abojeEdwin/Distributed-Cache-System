import crypto from 'crypto';

class HashRing {

  constructor(options = {}) {
    this.ring = {};
    this.sortedPositions = [];
    // Map<serverName, number[]>: all ring positions occupied by this server (its virtual nodes).
    this.serverPositions = new Map();
    // How many virtual nodes to add per server. Higher = more even distribution, larger ring state.
    this.replicas = Number.isFinite(options.replicas) ? options.replicas : 100;
    // Size of the hash space. Must be larger than total vnodes across servers to avoid heavy collisions.
    this.ringSize = Number.isFinite(options.ringSize) ? options.ringSize : 3600;
  }

  hash(key) {
    // Stable, well-distributed hash for consistent hashing.
    // We take the first 4 bytes of SHA-256 as an unsigned 32-bit integer.
    const digest = crypto.createHash('sha256').update(key).digest();
    const value = digest.readUInt32BE(0);
    return value % this.ringSize;
  }

  findAvailablePosition(position) {
    let nextPosition = position;
    while (this.ring[nextPosition]) {
      nextPosition = (nextPosition + 1) % this.ringSize;
    }
    return nextPosition;
  }


  addServer(server) {
    const existingPositions = this.serverPositions.get(server.name);
    if (existingPositions && existingPositions.length > 0) {
      console.log(`[Ring] ${server.name} is already in the ring (${existingPositions.length} vnodes)`);
      return;
    }

    const positions = [];
    for (let i = 0; i < this.replicas; i += 1) {
      const vnodeKey = `${server.name}#${i}`;
      const initialPosition = this.hash(vnodeKey);
      const position = this.findAvailablePosition(initialPosition);
      this.ring[position] = server;
      positions.push(position);
      this.sortedPositions.push(position);
    }

    this.serverPositions.set(server.name, positions);
    this.sortedPositions.sort(comparePositionsAscending);

    console.log(`[Ring] ${server.name} added with ${positions.length} vnodes`);
  }


  removeServer(name) {
    const positions = this.serverPositions.get(name);
    if (!positions || positions.length === 0) {
      console.log(`[Ring] ${name} not found in ring`);
      return;
    }

    this.serverPositions.delete(name);

    const removed = new Set(positions);
    for (const position of positions) {
      delete this.ring[position];
    }

    // Filter out removed positions from the sorted list.
    const remainingPositions = [];
    for (const currentPosition of this.sortedPositions) {
      if (!removed.has(currentPosition)) remainingPositions.push(currentPosition);
    }
    this.sortedPositions = remainingPositions;

    console.log(`[Ring] ${name} removed (${positions.length} vnodes)`);
  }

  getServer(key) {
    const routing = this.getRoutingInfo(key);
    return routing ? routing.server : null;
  }

  getRoutingInfo(key) {
    if (this.sortedPositions.length === 0) {
      console.log('[Ring] No servers available in the ring.');
      return null;
    }

    const keyPosition = this.hash(key);
    for (const position of this.sortedPositions) {
      if (position >= keyPosition) {
        const server = this.ring[position];
        console.log(`[Ring] '${key}' -> position ${keyPosition} -> routed to ${server.name}`);
        return { server, keyPosition, serverPosition: position };
      }
    }

    const serverPosition = this.sortedPositions[0];
    const server = this.ring[serverPosition];
    console.log(`[Ring] '${key}' -> position ${keyPosition} -> routed to ${server.name}`);
    return { server, keyPosition, serverPosition };
  }

  getRingState() {
    const state = [];
    for (const position of this.sortedPositions) {
      state.push({
        position,
        name: this.ring[position].name,
        url: this.ring[position].url
      });
    }
    return state;
  }
}

function comparePositionsAscending(left, right) {
  return left - right;
}

export default HashRing;
