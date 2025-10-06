const crypto = require('crypto');

class ClassicMorty {
  constructor(boxCount) {
    this.boxCount = boxCount;
    this._store = {};
  }

  async commitRandom(label) {
    if (!label) throw new Error('label required');
    const key = crypto.randomBytes(32);
    const seed = crypto.randomBytes(32);
    const hmac = crypto.createHmac('sha256', key).update(seed).digest('hex');
    this._store[label] = {
      keyHex: key.toString('hex'),
      seedHex: seed.toString('hex'),
      hmac
    };
    return { hmac };
  }

  async revealRandom(label) {
    const rec = this._store[label];
    if (!rec) throw new Error('no such label committed: ' + label);
    return { keyHex: rec.keyHex, seedHex: rec.seedHex };
  }
}

module.exports = { ClassicMorty };
