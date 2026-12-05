import { createNotification } from '../store/dataStore.js';

export async function notifyUser({ userId, title, message, complaintId = null }) {
  if (!userId) return null;
  return createNotification({
    userId,
    title,
    message,
    complaintId,
  });
}
