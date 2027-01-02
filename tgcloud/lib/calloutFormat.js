export const CALLOUT_BATCH_SIZE = 5;

export function splitCalloutBatches(members, size = CALLOUT_BATCH_SIZE) {
  if (!Number.isInteger(size) || size < 1) throw new TypeError('Batch size must be a positive integer');
  const batches = [];
  for (let i = 0; i < members.length; i += size) batches.push(members.slice(i, i + size));
  return batches;
}

export function buildCalloutBatch(members) {
  let text = '📣 Guruhga chaqiruv:';
  const entities = [];
  for (const member of members.slice(0, CALLOUT_BATCH_SIZE)) {
    const name = String(member.firstName || 'A’zo').replace(/[\r\n]+/g, ' ').slice(0, 40);
    text += `\n\n🔔 ${name}`;
    entities.push({
      type: 'text_mention',
      offset: text.length - name.length,
      length: name.length,
      user: { id: member.userId, is_bot: false, first_name: name },
    });
  }
  return { text, entities };
}
