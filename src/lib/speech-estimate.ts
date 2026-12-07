// Rough reading-speed estimate — browser text-to-speech gives no duration up
// front, so this only drives an approximate progress bar, not an exact one.
const WORDS_PER_MINUTE = 160;

export function estimateSpeechSeconds(text: string) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(8, Math.round((words / WORDS_PER_MINUTE) * 60));
}
