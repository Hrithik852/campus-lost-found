const ALLOWED_TRANSITIONS = Object.freeze({
  OPEN: new Set(['HANDOVER_READY', 'EXPIRED']),
  HANDOVER_READY: new Set(['RETURNED', 'OPEN']),
  RETURNED: new Set([]),
  EXPIRED: new Set([]),
});

export function canTransition(currentStatus, nextStatus) {
  const allowed = ALLOWED_TRANSITIONS[currentStatus];
  return Boolean(allowed && allowed.has(nextStatus));
}

export function assertValidTransition(currentStatus, nextStatus) {
  if (!canTransition(currentStatus, nextStatus)) {
    const err = new Error(
      `Invalid item state transition: ${currentStatus} -> ${nextStatus}`
    );
    err.statusCode = 409;
    throw err;
  }
}
