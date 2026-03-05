'use strict';

const axios = require('axios');

/**
 * Telegram adapter for smart-open-channels.
 *
 * Config options:
 *   botToken  {string}  Telegram Bot API token
 *   chatId    {string|number}  Target chat / group / channel ID
 *   parseMode {string}  Optional: 'HTML' | 'Markdown' | 'MarkdownV2'
 */
const telegramAdapter = {
  name: 'telegram',

  /**
   * @param {string} message
   * @param {{ botToken: string, chatId: string|number, parseMode?: string }} config
   */
  async send(message, config) {
    if (!config.botToken || !config.chatId) {
      throw new Error('Telegram adapter requires `botToken` and `chatId` in config');
    }

    const url = `https://api.telegram.org/bot${config.botToken}/sendMessage`;
    const payload = { chat_id: config.chatId, text: message };
    if (config.parseMode) payload.parse_mode = config.parseMode;

    const response = await axios.post(url, payload);

    if (!response.data.ok) {
      throw new Error(`Telegram API error: ${JSON.stringify(response.data)}`);
    }

    return response.data;
  },
};

module.exports = telegramAdapter;
