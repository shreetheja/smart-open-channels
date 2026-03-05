'use strict';

/**
 * Basic example — wire up all 4 channels and send one message.
 *
 * Set real credentials via environment variables to actually deliver messages,
 * or leave them blank to see the dry-run log output.
 */

const { SmartChannels } = require('smart-open-channels');
const slackAdapter = require('@smart-open-channels/slack');
const telegramAdapter = require('@smart-open-channels/telegram');
const whatsappAdapter = require('@smart-open-channels/whatsapp');
const teamsAdapter = require('@smart-open-channels/teams');

async function main() {
  const channels = new SmartChannels();

  channels
    .use(slackAdapter, {
      webhookUrl: process.env.SLACK_WEBHOOK_URL,
    })
    .use(telegramAdapter, {
      botToken: process.env.TELEGRAM_BOT_TOKEN,
      chatId: process.env.TELEGRAM_CHAT_ID,
    })
    .use(whatsappAdapter, {
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      from: process.env.TWILIO_WHATSAPP_FROM,  // e.g. whatsapp:+14155238886
      to: process.env.TWILIO_WHATSAPP_TO,      // e.g. whatsapp:+1XXXXXXXXXX
    })
    .use(teamsAdapter, {
      webhookUrl: process.env.TEAMS_WEBHOOK_URL,
    });

  // Hook to inspect results
  channels.onResponse((results) => {
    console.log('\n--- send results ---');
    for (const r of results) {
      if (r.status === 'fulfilled') {
        console.log(`[${r.channel}] sent`);
      } else {
        console.error(`[${r.channel}] failed:`, r.reason?.message ?? r.reason);
      }
    }
  });

  // Send to ALL channels
  await channels.send('Hello from smart-open-channels!');

  // Send to a specific channel only
  // await channels.send('Slack-only ping', { to: ['slack'] });
}

main().catch(console.error);
