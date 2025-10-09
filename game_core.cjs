// game_core.cjs
const crypto = require("crypto");

class GameCore {
  constructor(boxCount) {
    if (!Number.isInteger(boxCount) || boxCount < 3) {
      throw new Error("Box count must be an integer greater than 2.");
    }
    this.boxCount = boxCount;
  }

  // Generate a provably fair pair (key, seed, hmac)
  generateCommitment() {
    const key = crypto.randomBytes(32);
    const seed = crypto.randomBytes(32);
    const hmac = crypto.createHmac("sha256", key).update(seed).digest("hex");
    return {
      keyHex: key.toString("hex"),
      seedHex: seed.toString("hex"),
      hmac,
    };
  }

  // Combine Rick's and Morty's values fairly
  collaborativeFairNumber(rickValue, mortySeedHex, range) {
    const mortySeed = parseInt(mortySeedHex.slice(0, 8), 16);
    return (rickValue + mortySeed) % range;
  }

  verifyHmac(keyHex, seedHex) {
    return crypto
      .createHmac("sha256", Buffer.from(keyHex, "hex"))
      .update(Buffer.from(seedHex, "hex"))
      .digest("hex");
  }
}

module.exports = { GameCore };
