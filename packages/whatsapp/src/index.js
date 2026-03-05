'use strict';

const axios = require('axios');

/**
 * WhatsApp adapter for smart-open-channels (via Twilio WhatsApp API).
 *
 * Config options:
 *   accountSid  {string}  Twilio Account SID
 *   authToken   {string}  Twilio Auth Token
 *   from        {string}  Sender number in format: whatsapp:+1415XXXXXXX
 *   to          {string}  Recipient number in format: whatsapp:+1415XXXXXXX
 */
const whatsappAdapter = {
  name: 'whatsapp',

  /**
   * @param {string} message
   * @param {{ accountSid: string, authToken: string, from: string, to: string }} config
   */
  async send(message, config) {
    const { accountSid, authToken, from, to } = config;

    if (!accountSid || !authToken || !from || !to) {
      throw new Error(
        'WhatsApp adapter requires `accountSid`, `authToken`, `from`, and `to` in config'
      );
    }

    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;

    const params = new URLSearchParams();
    params.append('From', from);
    params.append('To', to);
    params.append('Body', message);

    const response = await axios.post(url, params, {
      auth: { username: accountSid, password: authToken },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    return response.data;
  },
};

module.exports = whatsappAdapter;
