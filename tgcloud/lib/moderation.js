export function isModerationEnabled(settings) {
  return settings?.moderationEnabled !== 0;
}

export function isGroupAdministrator(member) {
  return member?.status === 'creator' || member?.status === 'administrator';
}

export const AUTO_MUTE_THRESHOLD = 3;
export const AUTO_MUTE_WINDOW_SECONDS = 24 * 60 * 60;
export const AUTO_MUTE_DURATION_SECONDS = 10 * 60;

export function nextAutomaticWarningCount(previous, now) {
  const lastWarningAt = Number(previous?.lastWarningAt || 0);
  const previousCount = lastWarningAt > 0 && now - lastWarningAt <= AUTO_MUTE_WINDOW_SECONDS
    ? Number(previous?.warningCount || 0)
    : 0;
  return Math.max(0, previousCount) + 1;
}

export function shouldApplyAutomaticMute(settings, warningCount) {
  return settings?.autoMuteEnabled === 1 && warningCount >= AUTO_MUTE_THRESHOLD;
}
