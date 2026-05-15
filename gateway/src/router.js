import dotenv from 'dotenv';
import HashRing from './HashRing.js';

dotenv.config();

const configuredApps = [
  { name: 'App-1', url: process.env.APP1_URL },
  { name: 'App-2', url: process.env.APP2_URL},
  { name: 'App-3', url: process.env.APP3_URL}
];

const replicas = Number(process.env.VNODE_REPLICAS);
const ringSize = Number(process.env.RING_SIZE);
const hashRing = new HashRing({ replicas, ringSize });

for (const app of configuredApps) {
  hashRing.addServer(app);
}

export function routeRequest(key) {
  return hashRing.getServer(key);
}

export function getRoutingInfo(key) {
  return hashRing.getRoutingInfo(key);
}

export function addAppToRing(server) {
  hashRing.addServer(server);
}


export function removeAppFromRing(name) {
  hashRing.removeServer(name);
}

export function getRingState() {
  return hashRing.getRingState();
}

export function getConfiguredApps() {
  return [...configuredApps];
}
