export function formatGroupActivity(members) {
  return members.slice(0, 10).map((member, index) => {
    const name = String(member.firstName || 'User').replace(/[\\r\\n]+/g, ' ').slice(0, 40);
    const count = Number.isFinite(member.messagesCount) ? Math.max(0, member.messagesCount) : 0;
    return `${index + 1}. ${name}: ${count}`;
  }).join('\\n');
}
