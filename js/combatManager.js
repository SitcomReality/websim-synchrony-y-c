export class CombatManager {
  constructor(gridManager, gameState, tileManager, opponentManager, onEndCollision) {
    this.gridManager = gridManager;
    this.gameState = gameState;
    this.tileManager = tileManager;
    this.opponentManager = opponentManager;
    this.onEndCollision = onEndCollision; 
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
        const cell = grid.querySelector(
          `.grid-cell[data-row="${row}"][data-col="${col}"]`
        );
        if (cell && cell.firstChild) {
          let currentRow = row;
          let nextRow = currentRow + 1;

          while (
            nextRow < 3 &&
            !grid.querySelector(
              `.grid-cell[data-row="${nextRow}"][data-col="${col}"]`
            ).firstChild
          ) {
            currentRow = nextRow;
            nextRow++;
          }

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
        const cell = grid.querySelector(
          `.grid-cell[data-row="${row}"][data-col="${col}"]`
        );

        if (cell && cell.firstChild) {
          let currentRow = row;
          let nextRow = currentRow - 1;

          while (
            nextRow >= 0 &&
            !grid.querySelector(
              `.grid-cell[data-row="${nextRow}"][data-col="${col}"]`
            ).firstChild
          ) {
            currentRow = nextRow;
            nextRow--;
          }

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

    this.addTilesToQueue(this.gridManager.grids.player1, "player");

    if (this.gameState.playerCount === 2) {
      this.addTilesToQueue(this.gridManager.grids.player2, "player");
    }

    this.addTilesToQueue(this.gridManager.grids.opponent, "opponent");

    this.attackQueue.sort(() => Math.random() - 0.5);
  }

  addTilesToQueue(grid, team) {
    grid.querySelectorAll(".tile").forEach((tile) => {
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
    if (!document.body.contains(attacker)) return null;

    const opponentGrid =
      team === "player"
        ? this.gridManager.grids.opponent
        : this.gameState.playerCount === 2
        ? Math.random() > 0.5
          ? this.gridManager.grids.player1
          : this.gridManager.grids.player2
        : this.gridManager.grids.player1;

    const availableTargets = Array.from(opponentGrid.querySelectorAll(".tile"))
      .filter(tile => document.body.contains(tile));
    
    return availableTargets.length > 0 ? availableTargets[0] : null;
  }

  async nextCombatTurn() {
    if (this.isProcessing) return;

    const battleState = this.checkBattleState();
    if (battleState !== 'ongoing') {
      this.handleBattleEnd(battleState);
      return;
    }

    if (this.attackQueue.length === 0) {
      this.buildAttackQueue();
      if (this.attackQueue.length === 0) {
        const finalState = this.checkBattleState();
        this.handleBattleEnd(finalState);
        return;
      }
    }

    const attackerInfo = this.attackQueue.shift();
    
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
      this.nextCombatTurn(); 
    }
  }

  async performAttack(attacker, target) {
    this.isProcessing = true;

    const attackerAttack = parseInt(attacker.querySelector('.attack').textContent.split(':')[1], 10);
    const attackerHealth = parseInt(attacker.querySelector('.health').textContent.split(':')[1], 10);
    const targetAttack = parseInt(target.querySelector('.attack').textContent.split(':')[1], 10);
    const targetHealth = parseInt(target.querySelector('.health').textContent.split(':')[1], 10);

    const newAttackerHealth = attackerHealth - (targetAttack || 0); 
    const newTargetHealth = targetHealth - attackerAttack;

    const attackerRect = attacker.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const attackerCenterX = attackerRect.left + attackerRect.width / 2;
    const attackerCenterY = attackerRect.top + attackerRect.height / 2;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    const deltaX = targetCenterX - attackerCenterX;
    const deltaY = targetCenterY - attackerCenterY;

    attacker.style.setProperty("--attack-translate-x", `${deltaX}px`);
    attacker.style.setProperty("--attack-translate-y", `${deltaY}px`);
    attacker.classList.add("attacking");

    await new Promise((resolve) => {
      attacker.addEventListener("animationend", () => {
        attacker.classList.remove("attacking");
        attacker.style.removeProperty("--attack-translate-x");
        attacker.style.removeProperty("--attack-translate-y");

        this.updateTileHealth(attacker, newAttackerHealth);
        this.updateTileHealth(target, newTargetHealth);

        this.cleanupDeadTiles([attacker, target]);

        this.isProcessing = false;
        resolve();
      }, { once: true }); 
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
        // Check for death effects before removing the tile
        this.handleDeathEffects(tile);
        
        tile.style.transition = 'opacity 0.5s';
        tile.style.opacity = '0';
        setTimeout(() => tile.remove(), 500);
      }
    });
  }

  handleDeathEffects(deadTile) {
    // Find the original tile template to check for death effects
    const tileId = parseInt(deadTile.id.split('-')[1]);
    const template = this.tileManager.allTiles.find(t => t.id === tileId);
    
    if (!template?.deathEffect) return;

    switch (template.deathEffect.type) {
      case 'buffMatterAttack':
        this.applyMatterAttackBuff(deadTile, template.deathEffect.amount);
        break;
    }
  }

  applyMatterAttackBuff(deadTile, amount) {
    // Determine which team the dead tile belonged to
    const isOpponentTile = !!deadTile.closest('#opponent-grid');
    
    // Get all grids for the relevant team
    let relevantGrids = [];
    if (isOpponentTile) {
      relevantGrids = [this.gridManager.grids.opponent];
    } else {
      relevantGrids = [this.gridManager.grids.player1];
      if (this.gameState.playerCount === 2) {
        relevantGrids.push(this.gridManager.grids.player2);
      }
    }

    // Find and buff all Matter tiles on the relevant team's grids
    relevantGrids.forEach(grid => {
      const matterTiles = Array.from(grid.querySelectorAll('.tile')).filter(tile => {
        return tile.dataset.force === 'Matter';
      });

      matterTiles.forEach(tile => {
        const attackSpan = tile.querySelector('.attack');
        const currentAttack = parseInt(attackSpan.textContent.split(':')[1]);
        attackSpan.textContent = `A:${currentAttack + amount}`;
        
        // Add visual feedback for the buff
        tile.style.animation = 'buff-flash 0.5s ease';
      });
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

    if ((!playerTiles.length && !opponentTiles.length) || 
        (!playerHasAttackers && !opponentHasAttackers)) {
      return 'draw';
    }

    if (!playerTiles.length && opponentHasAttackers) {
      return 'defeat';
    }

    if (!opponentTiles.length && playerHasAttackers) {
      return 'victory';
    }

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
          this.onEndCollision(); 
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
          this.onEndCollision(); 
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
    document.body.dataset.phase = 'preparation';
    document.body.dataset.players = '1';
    document.body.className = '';
  }
}