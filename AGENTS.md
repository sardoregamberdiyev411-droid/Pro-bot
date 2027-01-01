# Agent guidance

- Follow Telegram Serverless conventions from https://core.telegram.org/bots/serverless/.
- Runtime modules live only under `tgcloud/`; import platform APIs from `sdk` and project modules with relative `.js` paths.
- Do not use Node APIs, npm packages, filesystem access, timers, or arbitrary network APIs inside runtime modules.
- Keep user profile data private: only answer profile requests in the requesting user's private chat.
- Do not archive raw group/private message text by default. Store counters and minimal operational metadata only.
- Never add gambling, paid chance mechanics, harassment, or unsolicited mass messaging.
- Run syntax checks and `npx tgcloud run` for relevant handlers before deployment. `push` and `migrate` are separate operations.
- Never commit bot tokens, CLI access tokens, or personal credentials.
