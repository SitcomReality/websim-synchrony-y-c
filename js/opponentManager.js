import { tier1Opponents } from '../opponents-tier01.js';
// import { tier2Opponents } from '../opponents-tier02.js';
// import { tier3Opponents } from '../opponents-tier03.js';
// import { tier4Opponents } from '../opponents-tier04.js';

export class OpponentManager {
    constructor(tileManager, gameState) {
        this.tileManager = tileManager;
        this.gameState = gameState;
        this.opponents = {
            1: tier1Opponents,
            // 2: tier2Opponents,
            // 3: tier3Opponents,
            // 4: tier4Opponents,
        };
    }

    loadOpponent(level) {
      const tier = Math.floor((level - 1) / 3) + 1;
      const difficulty = (level - 1) % 3;  // 0: normal, 1: +1, 2: +2

      const availableOpponents = this.opponents[tier]; // TODO: Change from `1` to tier once we have more tiers.
      if (!availableOpponents || availableOpponents.length === 0) {
        console.error(`No opponents available for tier ${tier}`);
        return;
      }

      const selectedOpponent = availableOpponents[Math.floor(Math.random() * availableOpponents.length)];

      this.populateOpponentGrid(selectedOpponent, difficulty);
    }
  
  populateOpponentGrid(opponent, difficulty) {
    const opponentGrid = document.getElementById('opponent-grid');
    opponentGrid.innerHTML = ''; // Clear the grid

    opponent.layout.forEach((tileId, index) => {
      if (tileId !== null) {
        const row = Math.floor(index / 12);
        const col = index % 12;
        const cell = opponentGrid.querySelector(`.grid-cell[data-row="${row}"][data-col="${col}"]`);

        if (cell) {
            const tileTemplate = this.tileManager.allTiles.find(t => t.id === tileId);
            if (tileTemplate) {
                // Clone tile template and apply difficulty buff
                let modifiedTile = { ...tileTemplate };
                if (difficulty > 0) {
                  modifiedTile.attack += difficulty;
                  modifiedTile.health += difficulty;
                }

                const tile = this.tileManager.createTile(modifiedTile);
                cell.appendChild(tile.createElement());
            }
        }
      }
    });
  }
}