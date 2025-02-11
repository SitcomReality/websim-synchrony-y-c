export class CombatManager {
  constructor(gridManager, gameState, tileManager, opponentManager) {
    this.gridManager = gridManager;
    this.gameState = gameState;
    this.tileManager = tileManager;
    this.opponentManager = opponentManager;
    this.attackQueue = [];
    this.isProcessing = false;
  }

  startCollisionPhase() {
    this.moveTilesToBottom(this.gridManager.grids.player1);
    if (this.gameState.playerCount === 2) {
      this.moveTilesToBottom(this.gridManager.grids.player2);
    }
    this.moveTilesToTop(this.gridManager.grids.opponent);
    this.buildAttackQueue();
    this.nextCombatTurn();
  }

  moveTilesToBottom(grid) {
    const numCols = grid.style.gridTemplateColumns.split(" ").length;

    for (let col = 0; col < numCols; col++) {
      for (let row = 2; row >= 0; row--) {
        // Start from the second-to-last row
        const cell = grid.querySelector(
          `.grid-cell[data-row="${row}"][data-col="${col}"]`
        );
        if (cell && cell.firstChild) {
          let currentRow = row;
          let nextRow = currentRow + 1;

          // Find the next empty cell below
          while (
            nextRow < 3 &&
            !grid.querySelector(
              `.grid-cell[data-row="${nextRow}"][data-col="${col}"]`
            ).firstChild
          ) {
            currentRow = nextRow;
            nextRow++;
          }

          // Move the tile if a lower empty cell was found
          if (currentRow !== row) {
            const destinationCell = grid.querySelector(
              `.grid-cell[data-row="${currentRow}"][data-col="${col}"]`
            );
            destinationCell.appendChild(cell.firstChild);
          }
        }
      }
    }
  }

  moveTilesToTop(grid) {
    const numCols = grid.style.gridTemplateColumns.split(" ").length;
    for (let col = 0; col < numCols; col++) {
      for (let row = 0; row < 3; row++) {
        // Start checking from row 0 upwards
        const cell = grid.querySelector(
          `.grid-cell[data-row="${row}"][data-col="${col}"]`
        );

        if (cell && cell.firstChild) {
          let currentRow = row;
          let nextRow = currentRow - 1;

          // Find the next empty cell above (moving upwards)
          while (
            nextRow >= 0 &&
            !grid.querySelector(
              `.grid-cell[data-row="${nextRow}"][data-col="${col}"]`
            ).firstChild
          ) {
            currentRow = nextRow;
            nextRow--;
          }

          // Move the tile if a higher empty cell was found
          if (currentRow !== row) {
            const destinationCell = grid.querySelector(
              `.grid-cell[data-row="${currentRow}"][data-col="${col}"]`
            );
            destinationCell.appendChild(cell.firstChild);
          }
        }
      }
    }
  }

  buildAttackQueue() {
    this.attackQueue = [];

    // Add player 1 tiles that still exist and have attack > 0
    this.addTilesToQueue(this.gridManager.grids.player1, "player");

    // Add player 2 tiles if applicable
    if (this.gameState.playerCount === 2) {
      this.addTilesToQueue(this.gridManager.grids.player2, "player");
    }

    // Add opponent tiles
    this.addTilesToQueue(this.gridManager.grids.opponent, "opponent");

    // Sort the queue based on attack speed or other criteria (for now, just random)
    this.attackQueue.sort(() => Math.random() - 0.5);
  }

  addTilesToQueue(grid, team) {
    grid.querySelectorAll(".tile").forEach((tile) => {
      // Only add tiles that still exist in the DOM and have attack > 0
      if (document.body.contains(tile)) {
        const attack = parseInt(tile.querySelector('.attack').textContent.split(':')[1], 10);
        if (attack > 0) {
          this.attackQueue.push({
            tile,
            team,
          });
        }
      }
    });
  }

  findTarget(attacker, team) {
    // Verify attacker still exists
    if (!document.body.contains(attacker)) return null;

    const opponentGrid =
      team === "player"
        ? this.gridManager.grids.opponent
        : this.gameState.playerCount === 2
        ? Math.random() > 0.5
          ? this.gridManager.grids.player1
          : this.gridManager.grids.player2
        : this.gridManager.grids.player1;

    // Find first existing tile in opponent's grid
    const availableTargets = Array.from(opponentGrid.querySelectorAll(".tile"))
      .filter(tile => document.body.contains(tile));
    
    return availableTargets.length > 0 ? availableTargets[0] : null;
  }

  async nextCombatTurn() {
    if (this.isProcessing) return;

    // Check win/loss/draw conditions before continuing combat
    const battleState = this.checkBattleState();
    if (battleState !== 'ongoing') {
      this.handleBattleEnd(battleState);
      return;
    }

    if (this.attackQueue.length === 0) {
      this.buildAttackQueue();
      if (this.attackQueue.length === 0) {
        // Check again after rebuilding queue
        const finalState = this.checkBattleState();
        this.handleBattleEnd(finalState);
        return;
      }
    }

    const attackerInfo = this.attackQueue.shift();
    
    // Verify attacker still exists before proceeding
    if (!document.body.contains(attackerInfo.tile)) {
      this.nextCombatTurn();
      return;
    }

    const attacker = attackerInfo.tile;
    const team = attackerInfo.team;

    const target = this.findTarget(attacker, team);
    if (target) {
      console.log("Attacker:", attacker, "Target:", target);
      await this.performAttack(attacker, target);
    } else {
      this.nextCombatTurn(); // Skip if no target
    }
  }

  async performAttack(attacker, target) {
    this.isProcessing = true;

    // Get current stats
    const attackerAttack = parseInt(attacker.querySelector('.attack').textContent.split(':')[1], 10);
    const attackerHealth = parseInt(attacker.querySelector('.health').textContent.split(':')[1], 10);
    const targetAttack = parseInt(target.querySelector('.attack').textContent.split(':')[1], 10);
    const targetHealth = parseInt(target.querySelector('.health').textContent.split(':')[1], 10);

    // Calculate new health values
    const newAttackerHealth = attackerHealth - (targetAttack || 0); // Use 0 if target has no attack
    const newTargetHealth = targetHealth - attackerAttack;

    const attackerRect = attacker.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    // Calculate the center position for attacker and target
    const attackerCenterX = attackerRect.left + attackerRect.width / 2;
    const attackerCenterY = attackerRect.top + attackerRect.height / 2;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    // Calculate transform needed for the "attack" animation
    const deltaX = targetCenterX - attackerCenterX;
    const deltaY = targetCenterY - attackerCenterY;

    // Set the transform using CSS variables
    attacker.style.setProperty("--attack-translate-x", `${deltaX}px`);
    attacker.style.setProperty("--attack-translate-y", `${deltaY}px`);
    attacker.classList.add("attacking");

    // Create a promise that resolves when the attack animation ends
    await new Promise((resolve) => {
      attacker.addEventListener("animationend", () => {
        // Clean up animation classes and properties
        attacker.classList.remove("attacking");
        attacker.style.removeProperty("--attack-translate-x");
        attacker.style.removeProperty("--attack-translate-y");

        // Update health displays
        this.updateTileHealth(attacker, newAttackerHealth);
        this.updateTileHealth(target, newTargetHealth);

        // Clean up any dead tiles
        this.cleanupDeadTiles([attacker, target]);

        this.isProcessing = false;
        resolve();
      }, { once: true }); // Use once: true to auto-remove the event listener
    });
  }

  updateTileHealth(tile, newHealth) {
    const healthSpan = tile.querySelector(".health");
    if (healthSpan) {
      healthSpan.textContent = `H:${newHealth}`;
    }
  }

  cleanupDeadTiles(tiles) {
    tiles.forEach(tile => {
      const health = parseInt(tile.querySelector('.health').textContent.split(':')[1], 10);
      if (health < 1) {
        // Add a fade-out animation before removal
        tile.style.transition = 'opacity 0.5s';
        tile.style.opacity = '0';
        setTimeout(() => tile.remove(), 500);
      }
    });
  }

  checkBattleState() {
    const playerTiles = this.getTeamTiles('player');
    const opponentTiles = this.getTeamTiles('opponent');

    const playerHasAttackers = playerTiles.some(tile => 
      parseInt(tile.querySelector('.attack').textContent.split(':')[1]) > 0
    );
    const opponentHasAttackers = opponentTiles.some(tile => 
      parseInt(tile.querySelector('.attack').textContent.split(':')[1]) > 0
    );

    // No tiles or no attackers on either side = draw
    if ((!playerTiles.length && !opponentTiles.length) || 
        (!playerHasAttackers && !opponentHasAttackers)) {
      return 'draw';
    }

    // Player has no tiles but opponent has attackers = game over
    if (!playerTiles.length && opponentHasAttackers) {
      return 'defeat';
    }

    // Opponent has no tiles but player has attackers = victory
    if (!opponentTiles.length && playerHasAttackers) {
      return 'victory';
    }

    // Stalemate (no attackers) = draw
    if (!playerHasAttackers && !opponentHasAttackers) {
      return 'draw';
    }

    return 'ongoing';
  }

  getTeamTiles(team) {
    const grids = team === 'player' ? 
      [this.gridManager.grids.player1, this.gameState.playerCount === 2 ? this.gridManager.grids.player2 : null].filter(Boolean) :
      [this.gridManager.grids.opponent];
    
    return grids.flatMap(grid => 
      Array.from(grid.querySelectorAll('.tile'))
        .filter(tile => document.body.contains(tile))
    );
  }

  handleBattleEnd(battleState) {
    // Remove any existing battle end screen
    const existingScreen = document.getElementById('battle-end-screen');
    if (existingScreen) existingScreen.remove();

    const screen = document.createElement('div');
    screen.id = 'battle-end-screen';
    
    const message = document.createElement('h2');
    const button = document.createElement('button');
    
    switch (battleState) {
      case 'victory':
        message.textContent = "You Defeated The Encroaching World";
        button.textContent = "Proceed to Next Level";
        button.onclick = () => {
          screen.remove();
          window.endCollisionPhase();
        };
        break;
      
      case 'defeat':
        message.textContent = "Your Timeline Was Erased And Your World No Longer Exists";
        button.textContent = "Return to Start";
        button.onclick = () => {
          screen.remove();
          this.returnToStartScreen();
        };
        break;
      
      case 'draw':
        message.textContent = "Your World Has Merged With Another";
        button.textContent = "Proceed to Next Level";
        button.onclick = () => {
          screen.remove();
          window.endCollisionPhase();
        };
        break;
    }
    
    screen.appendChild(message);
    screen.appendChild(button);
    document.body.appendChild(screen);
  }

  returnToStartScreen() {
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('start-screen').style.display = 'block';
    // Reset any game state if needed
    document.body.dataset.phase = 'preparation';
    document.body.dataset.players = '1';
    document.body.className = '';
  }
}