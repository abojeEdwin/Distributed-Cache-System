import { addAppToRing, getRingState, removeAppFromRing } from '../../router.js';
import { logGateway } from '../../utils/log.js';

export function handleGetRing(req, res) {
  return res.json({ success: true, ring: getRingState() });
}

export function handleRemoveRing(req, res) {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }

  removeAppFromRing(name);
  logGateway(`Removed ${name} from ring.`);

  return res.json({
    success: true,
    removed: name,
    ring: getRingState()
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
