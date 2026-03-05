<p align="center">
  <h1 align="center">smart-open-channels</h1>
  <p align="center">One message. Any channel.</p>
  <p align="center">
    <img src="https://img.shields.io/badge/node-%3E%3D18-brightgreen" alt="Node version" />
    <img src="https://img.shields.io/badge/license-MIT-blue" alt="License" />
    <img src="https://img.shields.io/badge/pnpm-workspace-orange" alt="pnpm workspace" />
    <img src="https://img.shields.io/badge/status-early--dev-yellow" alt="Status" />
  </p>
</p>

---

Send a single message to Slack, Telegram, WhatsApp, Microsoft Teams — or all of them at once — with one line of code.

```js
await channels.send('Hello world!');
```

No more copy-pasting webhook calls across services. Register your channels once, broadcast everywhere.

---

## Table of Contents

- [Packages](#packages)
- [Install](#install)
- [Quick Start](#quick-start)
- [Channel Config](#channel-config)
- [API Reference](#api-reference)
- [Genkit Integration](#genkit-integration)
- [Custom Adapters](#custom-adapters)
- [Development](#development)
- [Roadmap](#roadmap)

---

## Packages

This is a pnpm monorepo. Install only what you need.

| Package | Version | Description |
|---|---|---|
| [`smart-open-channels`](packages/core) | `0.0.1` | Core — `SmartChannels` class |
| [`@smart-open-channels/slack`](packages/slack) | `0.0.1` | Slack (Incoming Webhook or Bot Token) |
| [`@smart-open-channels/telegram`](packages/telegram) | `0.0.1` | Telegram Bot API |
| [`@smart-open-channels/whatsapp`](packages/whatsapp) | `0.0.1` | WhatsApp via Twilio |
| [`@smart-open-channels/teams`](packages/teams) | `0.0.1` | Microsoft Teams Incoming Webhook |
| [`@smart-open-channels/genkit`](packages/genkit) | `0.0.1` | Genkit tool wrapper for AI flows |

---

## Install

```bash
# Core + whichever adapters you need
pnpm add smart-open-channels @smart-open-channels/slack
pnpm add smart-open-channels @smart-open-channels/telegram
pnpm add smart-open-channels @smart-open-channels/whatsapp
pnpm add smart-open-channels @smart-open-channels/teams
```

---

## Quick Start

```js
const { SmartChannels } = require('smart-open-channels');
const slack    = require('@smart-open-channels/slack');
const telegram = require('@smart-open-channels/telegram');
const whatsapp = require('@smart-open-channels/whatsapp');
const teams    = require('@smart-open-channels/teams');

const channels = new SmartChannels();

channels
  .use(slack,    { webhookUrl: process.env.SLACK_WEBHOOK_URL })
  .use(telegram, { botToken: process.env.TELEGRAM_BOT_TOKEN, chatId: process.env.TELEGRAM_CHAT_ID })
  .use(whatsapp, {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken:  process.env.TWILIO_AUTH_TOKEN,
    from:       process.env.TWILIO_WHATSAPP_FROM,
    to:         process.env.TWILIO_WHATSAPP_TO,
  })
  .use(teams, { webhookUrl: process.env.TEAMS_WEBHOOK_URL });

// Broadcast to all registered channels
await channels.send('Deploying v1.2.0 to production...');

// Or target specific ones
await channels.send('Slack-only alert', { to: ['slack'] });
await channels.send('Mobile alert',     { to: ['telegram', 'whatsapp'] });
```

### Results

`send()` uses `Promise.allSettled` under the hood — one failing channel never blocks the rest.

```js
const results = await channels.send('Hello!');
// [
//   { channel: 'slack',    status: 'fulfilled', value: 'ok'      },
//   { channel: 'telegram', status: 'fulfilled', value: { ... }   },
//   { channel: 'whatsapp', status: 'rejected',  reason: Error('Invalid credentials') },
//   { channel: 'teams',    status: 'fulfilled', value: '1'       },
// ]
```

---

## Channel Config

<details>
<summary><strong>Slack</strong></summary>

```js
// Option A — Incoming Webhook (recommended, no bot scopes needed)
channels.use(slack, {
  webhookUrl: 'https://hooks.slack.com/services/....',
});

// Option B — Bot Token
channels.use(slack, {
  token:   'xoxb-your-bot-token',
  channel: '#general',           // channel name or ID
});
```

Get a webhook URL at **api.slack.com/apps → Incoming Webhooks**.

</details>

<details>
<summary><strong>Telegram</strong></summary>

```js
channels.use(telegram, {
  botToken:  '123456789:ABCdefGhIJKlmNoPQRstuVWXyz',
  chatId:    '-1001234567890',   // group / channel ID, or a user's chat ID
  parseMode: 'HTML',             // optional — 'HTML' | 'Markdown' | 'MarkdownV2'
});
```

Create a bot at **@BotFather** on Telegram to get a `botToken`. Get your `chatId` from **@userinfobot**.

</details>

<details>
<summary><strong>WhatsApp (via Twilio)</strong></summary>

```js
channels.use(whatsapp, {
  accountSid: 'ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  authToken:  'your_auth_token',
  from:       'whatsapp:+14155238886',  // Twilio sandbox or approved sender
  to:         'whatsapp:+1XXXXXXXXXX',  // recipient
});
```

Sign up at **twilio.com** and enable the WhatsApp sandbox under **Messaging → Try it out**.

</details>

<details>
<summary><strong>Microsoft Teams</strong></summary>

```js
channels.use(teams, {
  webhookUrl: 'https://outlook.office.com/webhook/xxxxxxxx/IncomingWebhook/...',
  title:      'Deployment Alert',  // optional card title
});
```

Get a webhook URL via **Teams channel → Connectors → Incoming Webhook**.

</details>

---

## API Reference

### `new SmartChannels()`

Creates a new instance.

### `.use(adapter, config)` → `this`

Registers a channel adapter. Chainable.

| Param | Type | Description |
|---|---|---|
| `adapter` | `ChannelAdapter` | An object with `{ name, send }` |
| `config` | `Object` | Adapter-specific credentials / options |

### `.send(message, options?)` → `Promise<SendResult[]>`

Sends a message. Resolves when all targeted channels have settled.

| Param | Type | Description |
|---|---|---|
| `message` | `string` | The message text |
| `options.to` | `string[]` | Limit to these channel names. Omit to send to all. |

### `.onResponse(fn)` → `this`

Registers a callback that fires after every `send()` with the full results array. Designed for future Genkit / database response-learning integrations.

```js
channels.onResponse((results) => {
  db.log(results); // store for analysis
});
```

---

## Genkit Integration

`@smart-open-channels/genkit` wraps your `SmartChannels` instance as a **Genkit tool**, letting an LLM decide when and where to send notifications inside a flow.

```js
const { genkit }                  = require('genkit');
const { googleAI }                = require('@genkit-ai/googleai');
const { createSmartChannelsTool } = require('@smart-open-channels/genkit');

const ai = genkit({ plugins: [googleAI()] });

// Pass your already-configured channels instance
const sendMessageTool = createSmartChannelsTool(ai, channels);

const notifyFlow = ai.defineFlow('notifyFlow', async (userPrompt) => {
  return ai.generate({
    model:  'googleai/gemini-2.0-flash',
    prompt: userPrompt,
    tools:  [sendMessageTool],
  });
});

// The LLM can now call sendMessage(message, channels?) autonomously
await notifyFlow('Let the team know the deploy succeeded');
```

Tool schema the model sees:

```
sendMessage(message: string, channels?: string[])
```

---

## Custom Adapters

Any object with a `name` string and an async `send(message, config)` function is a valid adapter.

```js
const discordAdapter = {
  name: 'discord',

  async send(message, config) {
    const response = await fetch(config.webhookUrl, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ content: message }),
    });
    return response.ok;
  },
};

channels.use(discordAdapter, { webhookUrl: process.env.DISCORD_WEBHOOK_URL });
```

---

## Development

```bash
# Clone and install
git clone https://github.com/your-username/smart-open-channels.git
cd smart-open-channels
pnpm install

# Run the example (copy .env.example → .env and fill in credentials)
node examples/basic.js
```

### Workspace structure

```
packages/
  core/       → smart-open-channels
  slack/      → @smart-open-channels/slack
  telegram/   → @smart-open-channels/telegram
  whatsapp/   → @smart-open-channels/whatsapp
  teams/      → @smart-open-channels/teams
  genkit/     → @smart-open-channels/genkit
examples/
  basic.js
```

---

## Roadmap

- [ ] Discord adapter
- [ ] Email adapter (SMTP / SendGrid / Resend)
- [ ] SMS adapter (Twilio SMS)
- [ ] Database adapter — store responses and learn from them (SQL / NoSQL)
- [ ] Genkit flow templates for common notification patterns
- [ ] TypeScript types / declaration files
- [ ] Test suite

---

## License

[MIT](LICENSE)
