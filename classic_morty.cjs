const RandomProtocol = require("./random_protocol.cjs");

class ClassicMorty {
  play(boxCount, stats, rl, callback) {
    console.log(`Morty: Oh geez, Rick, I'm gonna hide your portal gun in one of the ${boxCount} boxes, okay?`);
    
    const step1 = RandomProtocol.generateFairNumber(boxCount);
    console.log(`Morty: HMAC1=${step1.hmac}`);
    
    rl.question(`Morty: Rick, enter your number [0,${boxCount}) so you don’t whine later: `, (rick1) => {
      const fair1 = RandomProtocol.computeFinal(step1.mortyValue, parseInt(rick1), boxCount);
      console.log(`Morty: Aww man, my 1st random value is ${step1.mortyValue}.`);
      console.log(`Morty: KEY1=${step1.key}`);
      console.log(`Morty: So the 1st fair number is (${rick1} + ${step1.mortyValue}) % ${boxCount} = ${fair1}.`);

      rl.question(`Morty: What’s your guess [0,${boxCount})? `, (guess) => {
        const step2 = RandomProtocol.generateFairNumber(boxCount - 1);
        console.log(`Morty: HMAC2=${step2.hmac}`);
        rl.question(`Morty: Rick, enter your number [0,${boxCount - 1}) again: `, (rick2) => {
          const fair2 = RandomProtocol.computeFinal(step2.mortyValue, parseInt(rick2), boxCount - 1);
          console.log(`Morty: Aww man, my 2nd random value is ${step2.mortyValue}.`);
          console.log(`Morty: KEY2=${step2.key}`);
          console.log(`Morty: So the 2nd fair number is (${rick2} + ${step2.mortyValue}) % ${boxCount - 1} = ${fair2}.`);

          const win = fair1 === parseInt(guess);
          console.log(`Morty: You portal gun is in the box ${fair1}.`);
          console.log(win ? `Morty: Aww man, you won, Rick!` : `Morty: Aww man, you lost, Rick.`);
          stats.recordRound(false, win);
          callback();
        });
      });
    });
  }
}

module.exports = { ClassicMorty };
