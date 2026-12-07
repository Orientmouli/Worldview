import { db } from "@/lib/db";
import { BADGE_CATALOG, BADGE_BY_CODE, type Badge } from "@/lib/badges";

export type ActivityType = "read" | "listen_audio" | "watch_video" | "quiz";

function utcMidnight(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function daysBetween(a: Date, b: Date): number {
  return Math.round((utcMidnight(a).getTime() - utcMidnight(b).getTime()) / 86_400_000);
}

function badgesEarnedBy(stats: {
  totalReads: number;
  totalAudioListens: number;
  totalVideoWatches: number;
  totalQuizzesCompleted: number;
  currentStreak: number;
}): string[] {
  const codes: string[] = [];
  if (stats.totalReads >= 1) codes.push("first_story");
  if (stats.totalReads >= 10) codes.push("news_buff");
  if (stats.totalReads >= 50) codes.push("news_addict");
  if (stats.currentStreak >= 3) codes.push("streak_3");
  if (stats.currentStreak >= 7) codes.push("streak_7");
  if (stats.currentStreak >= 30) codes.push("streak_30");
  if (stats.totalAudioListens >= 1) codes.push("podcast_listener");
  if (stats.totalVideoWatches >= 1) codes.push("video_watcher");
  if (stats.totalQuizzesCompleted >= 1) codes.push("quiz_whiz");
  return codes;
}

/**
 * Records one unit of activity (a story read, a podcast listened to, a video
 * watched, a quiz completed), updates the user's reading streak and totals,
 * and awards any badges newly qualified for. Call this once per meaningful
 * action — callers are responsible for not spamming it (e.g. once per page
 * load, not per second of audio playback).
 */
export async function recordActivity(userId: string, type: ActivityType) {
  const existing = await db.userStats.findUnique({ where: { userId } });
  const today = new Date();

  let currentStreak = 1;
  let longestStreak = 1;

  if (existing) {
    if (existing.lastActiveDate) {
      const diff = daysBetween(today, existing.lastActiveDate);
      if (diff === 0) currentStreak = existing.currentStreak || 1;
      else if (diff === 1) currentStreak = existing.currentStreak + 1;
      else currentStreak = 1;
    }
    longestStreak = Math.max(existing.longestStreak, currentStreak);
  }

  const increments = {
    totalReads: type === "read" ? 1 : 0,
    totalAudioListens: type === "listen_audio" ? 1 : 0,
    totalVideoWatches: type === "watch_video" ? 1 : 0,
    totalQuizzesCompleted: type === "quiz" ? 1 : 0,
  };

  const stats = await db.userStats.upsert({
    where: { userId },
    create: {
      userId,
      currentStreak,
      longestStreak,
      lastActiveDate: today,
      ...increments,
    },
    update: {
      currentStreak,
      longestStreak,
      lastActiveDate: today,
      totalReads: { increment: increments.totalReads },
      totalAudioListens: { increment: increments.totalAudioListens },
      totalVideoWatches: { increment: increments.totalVideoWatches },
      totalQuizzesCompleted: { increment: increments.totalQuizzesCompleted },
    },
  });

  const qualifyingCodes = badgesEarnedBy(stats);
  const alreadyEarned = await db.userBadge.findMany({
    where: { userId, badgeCode: { in: qualifyingCodes } },
    select: { badgeCode: true },
  });
  const alreadyEarnedSet = new Set(alreadyEarned.map((b) => b.badgeCode));
  const codesToAward = qualifyingCodes.filter((c) => !alreadyEarnedSet.has(c));

  let newBadges: Badge[] = [];
  if (codesToAward.length > 0) {
    await db.userBadge.createMany({
      data: codesToAward.map((badgeCode) => ({ userId, badgeCode })),
      skipDuplicates: true,
    });
    newBadges = codesToAward.map((c) => BADGE_BY_CODE[c]).filter(Boolean);
  }

  return { stats, newBadges };
}

export async function getUserAchievements(userId: string) {
  const [stats, earned] = await Promise.all([
    db.userStats.findUnique({ where: { userId } }),
    db.userBadge.findMany({ where: { userId }, select: { badgeCode: true, earnedAt: true } }),
  ]);

  const earnedCodes = new Set(earned.map((b) => b.badgeCode));
  const badges = BADGE_CATALOG.map((b) => ({
    ...b,
    earned: earnedCodes.has(b.code),
    earnedAt: earned.find((e) => e.badgeCode === b.code)?.earnedAt ?? null,
  }));

  return {
    currentStreak: stats?.currentStreak ?? 0,
    longestStreak: stats?.longestStreak ?? 0,
    totalReads: stats?.totalReads ?? 0,
    totalAudioListens: stats?.totalAudioListens ?? 0,
    totalVideoWatches: stats?.totalVideoWatches ?? 0,
    totalQuizzesCompleted: stats?.totalQuizzesCompleted ?? 0,
    badges,
  };
}
