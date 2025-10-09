// classic_morty.cjs
const { GameCore } = require("./game_core.cjs");

class ClassicMorty extends GameCore {
  constructor(boxCount) {
    super(boxCount);
    this.name = "ClassicMorty";
  }

  hideGun() {
    const c1 = this.generateCommitment();
    console.log(`Morty: HMAC1=${c1.hmac}`);
    return c1;
  }

  chooseBoxToKeep() {
    const c2 = this.generateCommitment();
    console.log(`Morty: HMAC2=${c2.hmac}`);
    return c2;
  }

  reveal(label, commitment) {
    console.log(`Morty: Aww man, my ${label} random value is ${parseInt(commitment.seedHex.slice(0, 4), 16) % this.boxCount}.`);
    console.log(`Morty: KEY${label === "1st" ? "1" : "2"}=${commitment.keyHex}`);
  }
}

module.exports = { ClassicMorty };
