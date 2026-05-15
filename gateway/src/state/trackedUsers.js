const trackedUsers = new Set();

export function trackUser(email) {
  trackedUsers.add(email);
}

export function untrackUser(email) {
  trackedUsers.delete(email);
}

export function getTrackedUsers() {
  return trackedUsers;
}

