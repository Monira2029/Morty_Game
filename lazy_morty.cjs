// lazy_morty.cjs
const { GameCore } = require("./game_core.cjs");

class LazyMorty extends GameCore {
  constructor(boxCount) {
    super(boxCount);
    this.name = "LazyMorty";
  }

  hideGun() {
    console.log(`Morty: I'm too lazy, Rick... I'll just put the gun in the first box (0).`);
    return { seedHex: "0000", keyHex: "", hmac: "none" };
  }

  chooseBoxToKeep() {
    console.log(`Morty: I'll remove the lowest-numbered box that isn't yours or the gun.`);
    return { seedHex: "0000", keyHex: "", hmac: "none" };
  }
}

module.exports = { LazyMorty };
