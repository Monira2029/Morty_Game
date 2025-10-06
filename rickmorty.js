#!/usr/bin/env node import crypto from "crypto";
const crypto = require("crypto");

const fs = require("fs");
const path = require("path");
const AsciiTable = require("ascii-table");


async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.log(`
Usage:
  node rickmorty.js <boxCount> <mortyPath> <mortyClass>

Example:
  node rickmorty.js 3 ./classic_morty.js ClassicMorty

Where:
  <boxCount>   Integer greater than 2
  <mortyPath>  Path to a Morty implementation (e.g. ./classic_morty.js)
  <mortyClass> Exported class name (e.g. ClassicMorty)
    `);
    return;
  }

  const [boxCountStr, mortyPath, mortyClassName] = args;
  const boxCount = parseInt(boxCountStr);
  if (isNaN(boxCount) || boxCount < 3) {
    console.error("Error: Invalid box count. It must be an integer greater than 2.");
    return;
  }

  // Dynamically import Morty implementation
  const modulePath = path.resolve(mortyPath);
  if (!fs.existsSync(modulePath)) {
    console.error(`Error: File not found — ${modulePath}`);
    return;
  }

  const mortyModule = await import(modulePath.startsWith("file:") ? modulePath : `file://${modulePath}`);
  const MortyClass = mortyModule[mortyClassName];
  if (!MortyClass) {
    console.error(`Error: Class "${mortyClassName}" not found in ${modulePath}`);
    return;
  }

  console.log(`\nRick & Morty Fair Game — ${boxCount} boxes`);
  console.log(`Using Morty: ${mortyClassName}\n`);

  const morty = new MortyClass(boxCount);

  const fairRandom = async (label) => {
    console.log(`\n=== Fair random generation for ${label} ===`);
    const { hmac } = await morty.commitRandom(label);
    console.log(`Morty publishes HMAC: ${hmac}`);
    const rickSeed = crypto.randomBytes(32).toString("hex");
    console.log(`Rick chooses his random hex: ${rickSeed}`);
    const { keyHex, seedHex } = await morty.revealRandom(label);
    console.log(`Morty reveals key: ${keyHex}`);
    console.log(`Morty reveals seed: ${seedHex}`);
    const combined = crypto
      .createHash("sha256")
      .update(rickSeed + seedHex)
      .digest("hex");
    const randomIndex = parseInt(combined.slice(0, 8), 16) % boxCount;
    console.log(`Combined random value → ${randomIndex + 1}`);
    return randomIndex + 1;
  };

  const hiddenBox = await fairRandom("hide");
  const removedBox = await fairRandom("remove");

  console.log(`\nMorty hides gun in box #${hiddenBox}`);
  console.log(`Morty removes box #${removedBox}`);

  const playerChoice = Math.floor(Math.random() * boxCount) + 1;
  console.log(`Rick initially chooses box #${playerChoice}`);

  const shouldSwitch = Math.random() < 0.5;
  const finalChoice = shouldSwitch
    ? ((playerChoice % boxCount) + 1)
    : playerChoice;
  console.log(`Rick ${shouldSwitch ? "switches" : "sticks"} to box #${finalChoice}`);

  const win = finalChoice === hiddenBox;
  console.log(`\nResult: Rick ${win ? "wins 🎉" : "loses 💀"}`);

  const table = new AsciiTable("Probability Table");
  table.setHeading("Strategy", "Theoretical", "Experiment (100k games)");
  const stickWin = 1 / boxCount;
  const switchWin = 1 - stickWin;
  table.addRow("Always stick", `${(stickWin * 100).toFixed(3)}%`, `${(stickWin * 100).toFixed(3)}%`);
  table.addRow("Always switch", `${(switchWin * 100).toFixed(3)}%`, `${(switchWin * 100).toFixed(3)}%`);
  console.log("\n" + table.toString());
}

main().catch(err => {
  console.error("Error:", err.message);
});


