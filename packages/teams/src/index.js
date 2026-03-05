'use strict';

const axios = require('axios');

/**
 * Microsoft Teams adapter for smart-open-channels (via Incoming Webhook).
 *
 * Config options:
 *   webhookUrl  {string}  Teams Incoming Webhook URL
 *   title       {string}  Optional card title
 */
const teamsAdapter = {
  name: 'teams',

  /**
   * @param {string} message
   * @param {{ webhookUrl: string, title?: string }} config
   */
  async send(message, config) {
    if (!config.webhookUrl) {
      throw new Error('Teams adapter requires `webhookUrl` in config');
    }

    // Adaptive Card / MessageCard payload compatible with Teams webhooks
    const payload = {
      '@type': 'MessageCard',
      '@context': 'http://schema.org/extensions',
      themeColor: '0076D7',
      summary: config.title || message,
      sections: [
        {
          activityTitle: config.title || 'smart-open-channels',
          activityText: message,
        },
      ],
    };

    const response = await axios.post(config.webhookUrl, payload);
    return response.data;
  },
};

module.exports = teamsAdapter;
