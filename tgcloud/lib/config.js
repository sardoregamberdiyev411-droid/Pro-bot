// Configure these values through the deployment environment (.env locally).
export const OWNER_USER_ID = Number.parseInt(process.env.OWNER_USER_ID || '0', 10);
export const BOT_USERNAME = String(process.env.BOT_USERNAME || '').replace(/^@/, '').trim();
export const SUPPORTED_LANGUAGES = ['uz', 'ru', 'en'];
export const EVENT_RETENTION_DAYS = 30;
