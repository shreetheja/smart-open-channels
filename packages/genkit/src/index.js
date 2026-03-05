'use strict';

/**
 * @smart-open-channels/genkit
 *
 * Wraps a SmartChannels instance as a Genkit tool so an LLM can trigger
 * channel sends inside a Genkit flow.
 *
 * Usage:
 *
 *   const { genkit, z } = require('genkit');
 *   const { SmartChannels } = require('smart-open-channels');
 *   const { createSmartChannelsTool } = require('@smart-open-channels/genkit');
 *
 *   const channels = new SmartChannels();
 *   channels.use(slackAdapter, { webhookUrl: process.env.SLACK_WEBHOOK });
 *
 *   const ai = genkit({ plugins: [] });
 *   const sendMessageTool = createSmartChannelsTool(ai, channels);
 *
 *   // Use sendMessageTool inside any ai.defineFlow(...)
 */

/**
 * Creates a Genkit tool that calls channels.send().
 *
 * @param {import('genkit').Genkit} ai  - Genkit instance
 * @param {import('smart-open-channels').SmartChannels} channels - configured SmartChannels instance
 * @returns Genkit tool
 */
function createSmartChannelsTool(ai, channels) {
  const { z } = require('genkit');

  return ai.defineTool(
    {
      name: 'sendMessage',
      description:
        'Send a message to one or more communication channels (Slack, Telegram, WhatsApp, Teams). ' +
        'Omit `channels` to send to all registered channels.',
      inputSchema: z.object({
        message: z.string().describe('The message text to send'),
        channels: z
          .array(z.string())
          .optional()
          .describe('Optional list of channel names to target (e.g. ["slack", "telegram"])'),
      }),
      outputSchema: z.array(
        z.object({
          channel: z.string(),
          status: z.enum(['fulfilled', 'rejected']),
          value: z.any().optional(),
          reason: z.string().optional(),
        })
      ),
    },
    async ({ message, channels: to }) => {
      const results = await channels.send(message, to ? { to } : {});
      return results.map((r) => ({
        ...r,
        reason: r.reason ? String(r.reason) : undefined,
      }));
    }
  );
}

module.exports = { createSmartChannelsTool };
