// rickmorty.cjs
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const AsciiTable = require("ascii-table");

async function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (ans) => { rl.close(); resolve(ans.trim()); }));
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.log(`Usage: node rickmorty.cjs <boxCount> <mortyPath> <MortyClassName>`);
    console.log(`Example: node rickmorty.cjs 3 ./classic_morty.cjs ClassicMorty`);
    return;
  }

  const [boxCountStr, mortyPath, mortyClassName] = args;
  const boxCount = parseInt(boxCountStr, 10);
  if (isNaN(boxCount) || boxCount < 3) {
    console.log("Error: Box count must be an integer greater than 2.");
    return;
  }

  const absPath = path.resolve(mortyPath);
  if (!fs.existsSync(absPath)) {
    console.log(`Error: Morty implementation file not found: ${absPath}`);
    return;
  }

  const mortyModule = require(absPath);
  const MortyClass = mortyModule[mortyClassName];
  if (!MortyClass) {
    console.log(`Error: Class "${mortyClassName}" not found in ${absPath}`);
    return;
  }

  const morty = new MortyClass(boxCount);

  console.log(`Morty: Oh geez, Rick, I'm gonna hide your portal gun in one of the ${boxCount} boxes, okay?`);

  // 1. Morty hides the gun using a fair random commit
  const hideCommit = morty.hideGun();
  const rickVal1 = parseInt(await ask(`Morty: Rick, enter your number [0,${boxCount}) so you don’t whine later: `));
  const hideFair = morty.collaborativeFairNumber(rickVal1, hideCommit.seedHex, boxCount);
  morty.reveal("1st", hideCommit);
  console.log(`Morty: So the 1st fair number is (${rickVal1} + seed) % ${boxCount} = ${hideFair}.`);

  const gunBox = hideFair;

  // 2. Rick makes a guess
  const guess = parseInt(await ask(`Morty: What’s your guess [0,${boxCount})? `));

  // 3. Morty chooses a box to keep (if needed)
  const keepCommit = morty.chooseBoxToKeep();
  const rickVal2 = parseInt(await ask(`Morty: Rick, enter your number [0,${boxCount - 1}) again: `));
  const keepFair = morty.collaborativeFairNumber(rickVal2, keepCommit.seedHex, boxCount - 1);
  morty.reveal("2nd", keepCommit);
  console.log(`Morty: So the 2nd fair number is (${rickVal2} + seed) % ${boxCount - 1} = ${keepFair}.`);

  console.log(`Morty: You portal gun is in the box ${gunBox}.`);
  if (guess === gunBox) {
    console.log(`Morty: Aww man, you won, Rick!`);
  } else {
    console.log(`Morty: Aww man, you lost, Rick. Now we gotta go on one of *my* adventures!`);
  }

  // Just one round stats for demo
  const table = new AsciiTable("GAME STATS");
  table.addRowMatrix([
    ["Game results", "Rick switched", "Rick stayed"],
    ["Rounds", 0, 1],
    ["Wins", 0, guess === gunBox ? 1 : 0],
    ["P (estimate)", "?", "0.000"],
    ["P (exact)", (2 / 3).toFixed(3), (1 / 3).toFixed(3)],
  ]);
  console.log(table.toString());
}

main().catch((err) => console.log("Unexpected error:", err.message));
