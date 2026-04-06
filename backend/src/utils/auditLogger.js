export function logAction(userId, action, resource) {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const payload = {
    at: new Date().toISOString(),
    userId: userId?.toString?.() ?? String(userId ?? 'unknown'),
    action,
    resource,
  };

  console.info('[AUDIT]', JSON.stringify(payload));
}