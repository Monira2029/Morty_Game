// game_core.cjs
const crypto = require('crypto');

function randHex(n = 32) { return crypto.randomBytes(n).toString('hex'); }
function hmacHex(keyHex, msgHex) {
  return crypto.createHmac('sha256', Buffer.from(keyHex, 'hex')).update(Buffer.from(msgHex, 'hex')).digest('hex');
}
function sha256Hex(text) {
  return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex');
}
function numericFromHexMod(hex, mod) {
  return Number((BigInt('0x' + hex) % BigInt(mod)));
}

class GameCore {
  // rlOpt: a readline.Interface for interactive prompts, or null for non-interactive (auto) mode
  constructor(boxCount, rlOpt = null) {
    if (!Number.isInteger(boxCount) || boxCount <= 2) throw new Error('Box count must be integer > 2.');
    this.boxCount = boxCount;
    this.rl = rlOpt;
    this._counter = 0;
  }

  // internal helper to ask a question if rl is present; otherwise return '' (caller treats as "auto")
  async _ask(question) {
    if (!this.rl) return '';
    return new Promise((resolve) => {
      this.rl.question(question, (ans) => resolve(String(ans).trim()));
    });
  }

  // The provably-fair collaborative generator.
  // label - textual label (e.g., 'hide' / 'remove'), modulus - integer range
  // returns { final, mortyNumeric, rickNumeric, mortyKey, mortySeed, mortyHmac, rickKey, rickSeed }
  async collaborativeValue(label, modulus) {
    this._counter += 1;
    const n = this._counter;

    // Morty: new key + seed + HMAC (commit)
    const mortyKey = randHex(32);
    const mortySeed = randHex(32);
    const mortyHmac = hmacHex(mortyKey, mortySeed);

    console.log(`Morty: HMAC${n}=${mortyHmac.toUpperCase()}`);

    // Ask Rick for a number in [0, modulus). If interactive, prompt; if non-interactive, auto-generate.
    const prompt = `Morty: Rick, enter your number [0,${modulus}) so you don’t whine later that I cheated, alright? `;
    let rickInput = await this._ask(prompt);

    let rickNumeric;
    if (rickInput === '') {
      // auto-generate
      rickNumeric = Math.floor(Math.random() * modulus);
      console.log(`Rick: ${rickNumeric}`);
    } else {
      // parse integer; if invalid -> fallback to random but echo what user typed
      const maybe = Number.parseInt(rickInput, 10);
      if (Number.isInteger(maybe) && maybe >= 0 && maybe < modulus) {
        rickNumeric = maybe;
        console.log(`Rick: ${rickInput}`);
      } else {
        // invalid input -> auto-generate and show notice
        console.log(`Rick: ${rickInput} (invalid, using auto)`);
        rickNumeric = Math.floor(Math.random() * modulus);
        console.log(`Rick: ${rickNumeric}`);
      }
    }

    // Rick's seed hex — for commitments we use SHA256 of his supplied numeric string (deterministic)
    const rickSeedHex = sha256Hex(String(rickNumeric));
    const rickKey = randHex(32);
    const rickHmac = hmacHex(rickKey, rickSeedHex);
    // Show Rick's HMAC (commit) immediately so both parties have commitments
    console.log(`Rick: HMAC${n}=${rickHmac.toUpperCase()}`);

    // Morty reveals (reveal step)
    console.log(`Morty: KEY${n}=${mortyKey.toUpperCase()}`);
    console.log(`Morty: SEED${n}=${mortySeed.toUpperCase()}`);

    // verify Morty commitment
    const mortyVerify = hmacHex(mortyKey, mortySeed);
    if (mortyVerify !== mortyHmac) {
      throw new Error('Morty HMAC verification failed (internal).');
    }

    // Rick reveals his key/seed (we already computed them)
    console.log(`Rick: KEY${n}=${rickKey.toUpperCase()}`);
    console.log(`Rick: SEED${n}=${rickSeedHex.toUpperCase()}`);
    const rickVerify = hmacHex(rickKey, rickSeedHex);
    if (rickVerify !== rickHmac) {
      throw new Error('Rick HMAC verification failed (internal).');
    }

    // Convert mortySeedHex -> integer in [0, modulus)
    const mortyNumeric = numericFromHexMod(mortySeed, modulus);
    const final = (mortyNumeric + rickNumeric) % modulus;

    // Display same-sentence messages similar to sample
    console.log(`Morty: Aww man, my ${n}th random value is ${mortyNumeric}.`);
    console.log(`Morty: So the ${n}th fair number is (${rickNumeric} + ${mortyNumeric}) % ${modulus} = ${final}.`);

    return {
      final,
      mortyNumeric,
      rickNumeric,
      mortyKey,
      mortySeed,
      mortyHmac,
      rickKey,
      rickSeedHex,
      rickHmac,
    };
  }
}

module.exports = GameCore;
