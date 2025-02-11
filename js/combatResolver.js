export class CombatResolver {
  constructor(gridManager, gameState) {
    this.gridManager = gridManager;
    this.gameState = gameState;
    this.attackQueue = [];
    this.currentAttacker = null;
    this.combatActive = false;
  }

  initializeCombat() {
    this.combatActive = true;
    this.processFallingTiles();
    this.populateAttackQueue();
    document.querySelectorAll('.tile').forEach(t => t.classList.add('combat-active'));
  }

  populateAttackQueue() {
    const allTiles = [...document.querySelectorAll('.tile')];
    this.attackQueue = allTiles.sort(() => Math.random() - 0.5);
  }

  async advanceCombat() {
    if (!this.combatActive) return;

    // Get next attacking tile
    this.currentAttacker = this.attackQueue.shift();
    if (!this.currentAttacker || !this.currentAttacker.isConnected) {
      return this.checkCombatConclusion();
    }

    // Find attack target
    const target = this.findAttackTarget();
    if (!target) return this.checkCombatConclusion();

    // Process attack sequence
    await this.processAttack(this.currentAttacker, target);
    
    // Check for deaths and falling tiles
    this.checkForDeaths();
    this.processFallingTiles();
    
    // Continue combat
    this.advanceCombat();
  }

  async processAttack(attacker, target) {
    // Animate attack
    const originalPos = attacker.getBoundingClientRect();
    await this.animateAttack(attacker, target);
    
    // Apply damage
    const attackPower = parseInt(attacker.querySelector('.attack').textContent.match(/\d+/)[0]);
    const targetHealth = target.querySelector('.health');
    const currentHealth = parseInt(targetHealth.textContent.match(/\d+/)[0]);
    targetHealth.textContent = `H:${currentHealth - attackPower}`;

    // Return attacker to position
    attacker.style.transform = `translate(${originalPos.left}px, ${originalPos.top}px)`;
  }

  async animateAttack(attacker, target) {
    const targetRect = target.getBoundingClientRect();
    const attackerRect = attacker.getBoundingClientRect();
    
    // Attack forward motion
    attacker.style.transition = 'transform 250ms';
    attacker.style.transform = `translate(${targetRect.left - attackerRect.left}px, 
                                          ${targetRect.top - attackerRect.top}px)`;
    
    await new Promise(resolve => setTimeout(resolve, 250));
    
    // Return motion
    attacker.style.transform = 'none';
    await new Promise(resolve => setTimeout(resolve, 250));
  }

  checkForDeaths() {
    document.querySelectorAll('.tile').forEach(tile => {
      const health = parseInt(tile.querySelector('.health').textContent.match(/\d+/)[0]);
      if (health <= 0) {
        tile.remove();
      }
    });
  }

  processFallingTiles() {
    // Player team tiles fall down
    this.fallTilesTowards(document.querySelectorAll('#player1-grid .tile, #player2-grid .tile'), 'down');
    // Opponent tiles fall up
    this.fallTilesTowards(document.querySelectorAll('#opponent-grid .tile'), 'up');
  }

  fallTilesTowards(tiles, direction) {
    tiles.forEach(tile => {
      const cell = tile.parentElement;
      const currentRow = parseInt(cell.dataset.row);
      const newRow = direction === 'down' ? Math.min(2, currentRow + 1) : Math.max(0, currentRow - 1);
      
      if (newRow !== currentRow) {
        const grid = cell.closest('.grid');
        const newCell = grid.querySelector(`.grid-cell[data-row="${newRow}"][data-col="${cell.dataset.col}"]`);
        if (newCell && !newCell.hasChildNodes()) {
          newCell.appendChild(tile);
        }
      }
    });
  }

  findAttackTarget() {
    const attackerTeam = this.currentAttacker.closest('#player1-grid, #player2-grid') ? 
                       'player' : 'opponent';
    const targetGrid = attackerTeam === 'player' ? 
                       '#opponent-grid' : '#player1-grid, #player2-grid';
    
    const potentialTargets = [...document.querySelectorAll(`${targetGrid} .tile`)];
    return potentialTargets.length > 0 ? 
           potentialTargets[Math.floor(Math.random() * potentialTargets.length)] : null;
  }

  checkCombatConclusion() {
    const playerTiles = document.querySelectorAll('#player1-grid .tile, #player2-grid .tile').length;
    const opponentTiles = document.querySelectorAll('#opponent-grid .tile').length;
    
    if (playerTiles === 0 || opponentTiles === 0) {
      this.combatActive = false;
      document.getElementById('advance-combat').click();
    }
  }
}