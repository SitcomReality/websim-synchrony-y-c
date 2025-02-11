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

    // Add player 1 tiles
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
      this.attackQueue.push({
        tile,
        team,
      });
    });
  }

  async nextCombatTurn() {
    if (this.isProcessing) return;

    if (this.attackQueue.length === 0) {
      // Rebuild to ensure no on death etc
      this.buildAttackQueue();
      if (this.attackQueue.length === 0) {
        endCollisionPhase();
        return;
      }
    }
    const attackerInfo = this.attackQueue.shift();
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

  findTarget(attacker, team) {
    const opponentGrid =
      team === "player"
        ? this.gridManager.grids.opponent
        : this.gameState.playerCount === 2
        ? Math.random() > 0.5
          ? this.gridManager.grids.player1
          : this.gridManager.grids.player2
        : this.gridManager.grids.player1;

    // Basic targeting logic: find the first tile in the opponent's grid
    return opponentGrid.querySelector(".tile");
  }

  async performAttack(attacker, target) {
    this.isProcessing = true;
    const attackerRect = attacker.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    // Calculate the center position for attacker and target
    const attackerCenterX = attackerRect.left + attackerRect.width / 2;
    const attackerCenterY = attackerRect.top + attackerRect.height / 2;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    // Get the original position of the attacker.
    const originalPosition = {
      left: attacker.style.left,
      top: attacker.style.top,
    };

    // Calculate transform needed for the "attack" animation.
    const deltaX = targetCenterX - attackerCenterX;
    const deltaY = targetCenterY - attackerCenterY;

    // Set the transform using a CSS variable, instead of direct transform.
    attacker.style.setProperty("--attack-translate-x", `${deltaX}px`);
    attacker.style.setProperty("--attack-translate-y", `${deltaY}px`);
    attacker.classList.add("attacking");

    // Create a promise that resolves when the attack has finished animating.
    await new Promise((resolve) => {
      attacker.addEventListener("animationend", () => {
        attacker.classList.remove("attacking");
        attacker.style.removeProperty("--attack-translate-x");
        attacker.style.removeProperty("--attack-translate-y");

        // Restore original position
        attacker.style.left = originalPosition.left;
        attacker.style.top = originalPosition.top;

        // Reduce target's health
        let currentHealth = parseInt(target.dataset.health, 10);
        let attackerDamage = parseInt(attacker.dataset.attack, 10);
        target.dataset.health = currentHealth - attackerDamage;

        // Update health display on the target tile.
        const healthSpan = target.querySelector(".health");
        if (healthSpan) {
          healthSpan.textContent = `H:${target.dataset.health}`;
        }

        // Check if target died
        if (target.dataset.health <= 0) {
          target.remove();
        }

        this.isProcessing = false;
        resolve();
      });
    });
  }
}