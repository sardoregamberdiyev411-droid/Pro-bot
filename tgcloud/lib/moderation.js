export function isModerationEnabled(settings) {
  return settings?.moderationEnabled !== 0;
}

export function isGroupAdministrator(member) {
  return member?.status === 'creator' || member?.status === 'administrator';
}
