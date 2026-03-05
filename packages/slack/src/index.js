'use strict';

const axios = require('axios');

/**
 * Slack adapter for smart-open-channels.
 *
 * Config options:
 *   webhookUrl  {string}  Slack Incoming Webhook URL
 *   -- OR --
 *   token       {string}  Bot token (xoxb-...)
 *   channel     {string}  Channel ID or name (e.g. #general)
 */
const slackAdapter = {
  name: 'slack',

  /**
   * @param {string} message
   * @param {{ webhookUrl?: string, token?: string, channel?: string }} config
   */
  async send(message, config) {
    if (config.webhookUrl) {
      const response = await axios.post(config.webhookUrl, { text: message });
      return response.data;
    }

    if (config.token && config.channel) {
      const response = await axios.post(
        'https://slack.com/api/chat.postMessage',
        { channel: config.channel, text: message },
        { headers: { Authorization: `Bearer ${config.token}` } }
      );
      if (!response.data.ok) {
        throw new Error(`Slack API error: ${response.data.error}`);
      }
      return response.data;
    }

    throw new Error('Slack adapter requires either `webhookUrl` or `token` + `channel` in config');
  },
};

module.exports = slackAdapter;
