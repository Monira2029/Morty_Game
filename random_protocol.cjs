const crypto = require("crypto");

class RandomProtocol {
  static generateFairNumber(n) {
    const key = crypto.randomBytes(32).toString("hex");
    const mortyValue = crypto.randomInt(0, n);
    const hmac = crypto.createHmac("sha3-256", key).update(mortyValue.toString()).digest("hex");
    return { key, mortyValue, hmac };
  }

  static computeFinal(mortyValue, rickValue, n) {
    return (mortyValue + rickValue) % n;
  }
}

module.exports = RandomProtocol;
