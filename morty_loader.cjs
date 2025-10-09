const path = require("path");

class MortyLoader {
  static load(filePath, className) {
    try {
      const MortyModule = require(path.resolve(filePath));
      const MortyClass = MortyModule[className];
      if (!MortyClass) throw new Error(`Class "${className}" not found in ${filePath}`);
      return new MortyClass();
    } catch (err) {
      throw new Error(`❌ Error loading Morty: ${err.message}`);
    }
  }
}

module.exports = MortyLoader;
