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
        const attack = this.getTileAttack(tile);
        if (attack > 0) {
          this.attackQueue.push({ tile, team });
        }
      }
    });
  }

  // Helper: read attack value from tile safely (data attribute > attack stat element > 0)
  getTileAttack(tile) {
    if (!tile) return 0;
    // Prefer dataset.attack (set for opponents or programmatic changes)
    const ds = tile.dataset.attack;
    if (ds != null && ds !== '') return parseInt(ds, 10) || 0;

    // Fallback: look for .attack-stat .stat-value or legacy .attack element
    const elStat = tile.querySelector('.attack-stat .stat-value') || tile.querySelector('.attack');
    if (elStat && elStat.textContent) return parseInt(elStat.textContent.replace(/\D/g, ''), 10) || 0;

    return 0;
  }

  // Helper: read health value from tile safely
  getTileHealth(tile) {
    if (!tile) return 0;
    const ds = tile.dataset.health;
    if (ds != null && ds !== '') return parseInt(ds, 10) || 0;
    const elStat = tile.querySelector('.health-stat .stat-value') || tile.querySelector('.health');
    if (elStat && elStat.textContent) return parseInt(elStat.textContent.replace(/\D/g, ''), 10) || 0;
    return 0;
  }

  // Helper: write health back to tile (updates dataset and visible element)
  setTileHealth(tile, value) {
    if (!tile) return;
    tile.dataset.health = value;
    const elStat = tile.querySelector('.health-stat .stat-value') || tile.querySelector('.health');
    if (elStat) {
      elStat.textContent = `${value}`;
    }
  }

  // Helper: write attack back to tile (updates dataset and visible element)
  setTileAttack(tile, value) {
    if (!tile) return;
    tile.dataset.attack = value;
    const elStat = tile.querySelector('.attack-stat .stat-value') || tile.querySelector('.attack');
    if (elStat) {
      elStat.textContent = `${value}`;
    }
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

    const attackerAttack = this.getTileAttack(attacker);
    const attackerHealth = this.getTileHealth(attacker);
    const targetAttack = this.getTileAttack(target);
    const targetHealth = this.getTileHealth(target);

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

        this.setTileHealth(attacker, newAttackerHealth);
        this.setTileHealth(target, newTargetHealth);

        this.cleanupDeadTiles([attacker, target]);

        this.isProcessing = false;
        resolve();
      }, { once: true }); 
    });
  }

  updateTileHealth(tile, newHealth) {
    // kept for backward compatibility; prefer setTileHealth
    this.setTileHealth(tile, newHealth);
  }

  cleanupDeadTiles(tiles) {
    tiles.forEach(tile => {
      const health = this.getTileHealth(tile);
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

    // Find and buff all Matter tiles on the relevant team's grids (use helpers to avoid DOM assumptions)
    relevantGrids.forEach(grid => {
      const matterTiles = Array.from(grid.querySelectorAll('.tile')).filter(tile => {
        return tile.dataset.force === 'Matter';
      });

      matterTiles.forEach(tile => {
        const currentAttack = this.getTileAttack(tile) || 0;
        this.setTileAttack(tile, currentAttack + amount);

        // Visual feedback for the buff (simple pulse)
        tile.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
          { duration: 400, easing: 'ease-out' }
        );
      });
    });
  }

  checkBattleState() {
    const playerTiles = this.getTeamTiles('player');
    const opponentTiles = this.getTeamTiles('opponent');

    const playerHasAttackers = playerTiles.some(tile => this.getTileAttack(tile) > 0);
    const opponentHasAttackers = opponentTiles.some(tile => this.getTileAttack(tile) > 0);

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
    // Clear any ongoing combat state
    this.attackQueue = [];
    this.isProcessing = false;

    // Hide game UI and show start screen
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('start-screen').style.display = 'block';

    // Reset phase and player dataset/classes
    document.body.dataset.phase = 'preparation';
    document.body.dataset.players = '1';
    document.body.className = '';

    // Reset core UI elements to their default states
    const opponentGridEl = document.getElementById('opponent-grid');
    const shopEl = document.getElementById('shop');
    const endPhaseBtn = document.getElementById('end-phase');
    const advanceCombatBtn = document.getElementById('advance-combat');
    const passP1Btn = document.getElementById('pass-to-player1');
    const passP2Btn = document.getElementById('pass-to-player2');

    if (opponentGridEl) opponentGridEl.style.display = 'none';
    if (shopEl) shopEl.style.display = 'block';
    if (endPhaseBtn) endPhaseBtn.style.display = 'inline-block';
    if (advanceCombatBtn) advanceCombatBtn.style.display = 'none';
    if (passP1Btn) { passP1Btn.style.display = 'none'; passP1Btn.disabled = false; }
    if (passP2Btn) { passP2Btn.style.display = 'none'; passP2Btn.disabled = false; }

    // Clear grids and inventories so the next game starts fresh
    const gridIds = ['player1-grid', 'player2-grid', 'opponent-grid'];
    gridIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '';
    });

    const inventoryIds = ['player1-inventory', 'player1-inventory-right', 'player2-inventory'];
    inventoryIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '';
    });

    const shopTiles = document.getElementById('shop-tiles');
    if (shopTiles) shopTiles.innerHTML = '';

    // Remove any leftover battle end overlay if still present
    const endScreen = document.getElementById('battle-end-screen');
    if (endScreen) endScreen.remove();
  }
}