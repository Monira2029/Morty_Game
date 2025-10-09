class ArgsParser {
  static parse(args) {
    if (args.length < 4) {
      throw new Error(
        ` Invalid arguments.\nUsage: node rickmorty.cjs <box_count> <path_to_morty_file> <MortyClass>\nExample: node rickmorty.cjs 3 ./classic_morty.cjs ClassicMorty`
      );
    }

    const boxCount = parseInt(args[2], 10);
    const filePath = args[3];
    const className = args[4];

    if (isNaN(boxCount) || boxCount < 3) {
      throw new Error(" Box count must be an integer greater than 2.");
    }

    return { boxCount, filePath, className };
  }
}

module.exports = ArgsParser;
