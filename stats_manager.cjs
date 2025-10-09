class StatsManager {
  constructor() {
    this.rounds = { switched: 0, stayed: 0 };
    this.wins = { switched: 0, stayed: 0 };
  }

  recordRound(switched, win) {
    if (switched) {
      this.rounds.switched++;
      if (win) this.wins.switched++;
    } else {
      this.rounds.stayed++;
      if (win) this.wins.stayed++;
    }
  }

  showTable() {
    const AsciiTable = require("ascii-table");
    const table = new AsciiTable("GAME STATS");
    table.addRowMatrix([
      ["Game results", "Rick switched", "Rick stayed"],
      ["Rounds", this.rounds.switched, this.rounds.stayed],
      ["Wins", this.wins.switched, this.wins.stayed],
      [
        "P (estimate)",
        this.rounds.switched ? (this.wins.switched / this.rounds.switched).toFixed(3) : "?",
        this.rounds.stayed ? (this.wins.stayed / this.rounds.stayed).toFixed(3) : "0.000",
      ],
      ["P (exact)", "0.667", "0.333"]
    ]);
    console.log(table.toString());
  }
}

module.exports = StatsManager;
