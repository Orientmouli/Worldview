// Hardcoded badge catalog — small and fixed enough that it doesn't need its own
// DB table; only which codes a user has earned (UserBadge) is persisted.
export type Badge = {
  code: string;
  name: string;
  description: string;
  emoji: string;
};

export const BADGE_CATALOG: Badge[] = [
  { code: "first_story", name: "First Story", description: "Read your first story", emoji: "📰" },
  { code: "news_buff", name: "News Buff", description: "Read 10 stories", emoji: "🗞️" },
  { code: "news_addict", name: "News Addict", description: "Read 50 stories", emoji: "📚" },
  { code: "streak_3", name: "3-Day Streak", description: "Came back 3 days in a row", emoji: "🔥" },
  { code: "streak_7", name: "Week Streak", description: "Came back 7 days in a row", emoji: "⚡" },
  { code: "streak_30", name: "Month Streak", description: "Came back 30 days in a row", emoji: "🏆" },
  { code: "podcast_listener", name: "Podcast Listener", description: "Listened to your first audio story", emoji: "🎧" },
  { code: "video_watcher", name: "Video Watcher", description: "Watched your first video briefing", emoji: "🎬" },
  { code: "quiz_whiz", name: "Quiz Whiz", description: "Completed your first daily quiz", emoji: "🧠" },
];

export const BADGE_BY_CODE: Record<string, Badge> = Object.fromEntries(
  BADGE_CATALOG.map((b) => [b.code, b])
);
