import { tier1Opponents } from '../opponents-tier01.js';
// import { tier2Opponents } from '../opponents-tier02.js';
// import { tier3Opponents } from '../opponents-tier03.js';
// import { tier4Opponents } from '../opponents-tier04.js';

export class OpponentManager {
    constructor(tileManager, gameState, gridManager) {
        this.tileManager = tileManager;
        this.gameState = gameState;
        this.gridManager = gridManager;
        this.opponents = {
            1: tier1Opponents,
            // 2: tier2Opponents,
            // 3: tier3Opponents,
            // 4: tier4Opponents,
        };
    }

    loadOpponent(level) {
      console.log('Loading opponent for level:', level);
      
      const tier = Math.floor((level - 1) / 3) + 1;
      const difficulty = (level - 1) % 3;  // 0: normal, 1: +1, 2: +2

      console.log('Calculated tier:', tier, 'difficulty:', difficulty);

      const availableOpponents = this.opponents[tier];
      if (!availableOpponents || availableOpponents.length === 0) {
        console.error(`No opponents available for tier ${tier}`);
        return;
      }

      const selectedOpponent = availableOpponents[Math.floor(Math.random() * availableOpponents.length)];
      console.log('Selected opponent:', selectedOpponent);

      // Ensure grid is initialized with cells before populating
      this.gridManager.createGrid('opponent-grid', 12);
      
      this.populateOpponentGrid(selectedOpponent, difficulty);
    }
  
  populateOpponentGrid(opponent, difficulty) {
    console.log('Populating opponent grid with:', opponent);
    const opponentGrid = document.getElementById('opponent-grid');
    
    if (!opponentGrid) {
      console.error('Opponent grid element not found!');
      return;
    }

    // Clear the grid before populating
    opponentGrid.innerHTML = '';

    console.log('Current opponent grid HTML:', opponentGrid.innerHTML);

    // Ensure grid has cells
    if (!opponentGrid.querySelector('.grid-cell')) {
      console.log('No grid cells found, initializing grid...');
      this.gridManager.createGrid('opponent-grid', 12); // This line seems redundant, but it can catch edge cases.
    }

    opponent.layout.forEach((tileId, index) => {
      if (tileId !== null) {
        const row = Math.floor(index / 12);
        const col = index % 12;

        // Get cell *after* clearing grid
        const cell = opponentGrid.querySelector(`.grid-cell[data-row="${row}"][data-col="${col}"]`);

        if (cell) {
            const tileTemplate = this.tileManager.allTiles.find(t => t.id === tileId);
            if(tileTemplate) {
                // Clone and modify tile
                let modifiedTile = { ...tileTemplate };
                if(difficulty > 0) {
                    modifiedTile.attack += difficulty;
                    modifiedTile.health += difficulty;
                }

                const tile = this.tileManager.createTile(modifiedTile);
                const tileElement = tile.createElement();

                // Set health and attack data attributes
                tileElement.dataset.attack = modifiedTile.attack;
                tileElement.dataset.health = modifiedTile.health;

                cell.appendChild(tileElement);
            } else {
              console.error(`No tile template found for id ${tileId}`);
            }
        } else {
          console.error(`No cell found at row ${row}, col ${col}`);
        }
      }
    });
  }
}