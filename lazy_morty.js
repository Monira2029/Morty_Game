const crypto = require('crypto');

class LazyMorty {
  constructor(boxCount) {
    this.boxCount = boxCount;
    this._store = {};
  }

  // Commit with very predictable seed (bad random), simulates laziness
  async commitRandom(label) {
    if (!label) throw new Error('label required');
    
    const key = Buffer.alloc(32, 0x01);  // Not random, fixed key
    const seed = Buffer.alloc(32, 0x02); // Not random, fixed seed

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

module.exports = { LazyMorty };
