import * as webpush from "web-push";
import { db } from "@/lib/db";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT || "https://worldview-orient9.vercel.app";

if (publicKey && privateKey) {
  webpush.setVapidDetails(subject, publicKey, privateKey);
}

export function pushConfigured(): boolean {
  return Boolean(publicKey && privateKey);
}

type NotifyPayload = {
  title: string;
  body: string;
  url: string;
};

/**
 * Sends a free browser push notification (Web Push + self-generated VAPID keys,
 * no vendor account) to every subscribed device for the given users. Any dead
 * subscription (410/404 from the push service) is cleaned up automatically.
 */
async function sendToUser(userId: string, payload: NotifyPayload) {
  const subs = await db.pushSubscription.findMany({ where: { userId } });
  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          JSON.stringify(payload)
        );
      } catch (err) {
        const statusCode = (err as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        }
      }
    })
  );
}

/**
 * Notifies every user who saved/follows the given story that it has a new
 * update — the push-notification counterpart to the in-app notification bell.
 */
export async function notifyFollowersOfUpdate(clusterId: string, update: { content: string }) {
  if (!pushConfigured()) return;

  const cluster = await db.newsCluster.findUnique({ where: { id: clusterId }, select: { title: true } });
  if (!cluster) return;

  const savers = await db.savedArticle.findMany({ where: { clusterId }, select: { userId: true } });
  if (savers.length === 0) return;

  const payload: NotifyPayload = {
    title: `💌 Update: ${cluster.title}`,
    body: update.content,
    url: `/news/${clusterId}`,
  };

  await Promise.all(savers.map((s) => sendToUser(s.userId, payload)));
}
