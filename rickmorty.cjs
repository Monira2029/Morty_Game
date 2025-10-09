const readline = require("readline");
const ArgsParser = require("./args_parser.cjs");
const MortyLoader = require("./morty_loader.cjs");
const StatsManager = require("./stats_manager.cjs");

(async () => {
  try {
    const { boxCount, filePath, className } = ArgsParser.parse(process.argv);
    const morty = MortyLoader.load(filePath, className);
    const stats = new StatsManager();

    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    const playRound = (round = 1) => {
      if (round > 3) {
        rl.close();
        stats.showTable();
        return;
      }
      morty.play(boxCount, stats, rl, () => playRound(round + 1));
    };

    playRound();
  } catch (err) {
    console.error(err.message);
  }
})();
