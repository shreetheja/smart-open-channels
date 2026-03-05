'use strict';

/**
 * @typedef {Object} ChannelAdapter
 * @property {string} name - unique adapter id (e.g. 'slack')
 * @property {function(string, Object): Promise<any>} send
 */

/**
 * @typedef {Object} SendOptions
 * @property {string[]} [to] - limit send to specific channel names; omit to send to all
 */

/**
 * @typedef {Object} SendResult
 * @property {string} channel
 * @property {'fulfilled'|'rejected'} status
 * @property {any} [value]
 * @property {Error} [reason]
 */

class SmartChannels {
  constructor() {
    /** @type {Map<string, { plugin: ChannelAdapter, config: Object }>} */
    this._adapters = new Map();
    this._responseHooks = [];
  }

  /**
   * Register a channel adapter with its config.
   * @param {ChannelAdapter} plugin
   * @param {Object} config
   * @returns {this}
   */
  use(plugin, config = {}) {
    if (!plugin || typeof plugin.name !== 'string' || typeof plugin.send !== 'function') {
      throw new Error('Invalid plugin: must have a string `name` and a `send` function');
    }
    this._adapters.set(plugin.name, { plugin, config });
    return this;
  }

  /**
   * Send a message to all registered channels, or a subset via options.to.
   * @param {string} message
   * @param {SendOptions} [options]
   * @returns {Promise<SendResult[]>}
   */
  async send(message, options = {}) {
    const targets = options.to
      ? [...this._adapters.entries()].filter(([name]) => options.to.includes(name))
      : [...this._adapters.entries()];

    if (targets.length === 0) {
      throw new Error('No matching channels found. Did you call .use() to register adapters?');
    }

    const results = await Promise.allSettled(
      targets.map(([name, { plugin, config }]) =>
        plugin.send(message, config).then((value) => ({ channel: name, value }))
      )
    );

    const formatted = results.map((r, i) => {
      const name = targets[i][0];
      if (r.status === 'fulfilled') {
        return { channel: name, status: 'fulfilled', value: r.value.value };
      }
      return { channel: name, status: 'rejected', reason: r.reason };
    });

    for (const hook of this._responseHooks) {
      hook(formatted);
    }

    return formatted;
  }

  /**
   * Register a hook called after every send with the results array.
   * Placeholder for future Genkit / DB integration.
   * @param {function(SendResult[]): void} fn
   * @returns {this}
   */
  onResponse(fn) {
    if (typeof fn !== 'function') throw new Error('onResponse expects a function');
    this._responseHooks.push(fn);
    return this;
  }
}

module.exports = SmartChannels;
