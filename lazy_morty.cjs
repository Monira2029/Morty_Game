const RandomProtocol = require("./random_protocol.cjs");

class LazyMorty {
  play(boxCount, stats, rl, callback) {
    console.log(`Morty: Uh, Rick, let's just do ${boxCount} boxes again...`);
    const { key, mortyValue, hmac } = RandomProtocol.generateFairNumber(boxCount);
    console.log(`Morty: HMAC=${hmac}`);
    rl.question(`Rick: Pick your number [0,${boxCount}): `, (rickVal) => {
      const result = RandomProtocol.computeFinal(mortyValue, parseInt(rickVal), boxCount);
      console.log(`Morty: My number was ${mortyValue}, KEY=${key}, final=${result}`);
      const win = result === parseInt(rickVal);
      stats.recordRound(false, win);
      callback();
    });
  }
}

module.exports = { LazyMorty };
