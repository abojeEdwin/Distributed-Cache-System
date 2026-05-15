import { addAppToRing, getRingState, getRoutingInfo, removeAppFromRing } from '../../router.js';
import { logGateway } from '../../utils/log.js';
import { getTrackedUsers } from '../../state/trackedUsers.js';

function mapUsersToServers(emails) {
  const mapping = {};
  for (const email of emails) {
    const routing = getRoutingInfo(email);
    mapping[email] = routing ? routing.server.name : 'No Server';
  }
  return mapping;
}

function logMovedUsers(movedUsers) {
  if (movedUsers.length === 0) {
    logGateway('No users moved after ring change.');
    return;
  }
  for (const user of movedUsers) {
    logGateway(`User ${user.email} moved from ${user.from} to ${user.to}`);
  }
}

export function handleGetRing(req, res) {
  return res.json({ success: true, ring: getRingState() });
}

export function handleRemoveRing(req, res) {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }

  const trackedUsers = getTrackedUsers();
  const before = mapUsersToServers(trackedUsers);
  removeAppFromRing(name);
  const after = mapUsersToServers(trackedUsers);

  const movedUsers = [];
  for (const email of trackedUsers) {
    if (before[email] !== after[email]) {
      movedUsers.push({ email, from: before[email], to: after[email] });
    }
  }

  logGateway(`Removed ${name} from ring. Users affected: ${movedUsers.length}`);
  logMovedUsers(movedUsers);

  return res.json({
    success: true,
    removed: name,
    ring: getRingState(),
    movedUsers
  });
}

export function handleAddRing(req, res) {
  const { name, url } = req.body;
  if (!name || !url) {
    return res.status(400).json({ success: false, message: 'Name and url are required' });
  }

  addAppToRing({ name, url });
  logGateway(`Added ${name} to ring.`);

  return res.json({ success: true, ring: getRingState() });
}

