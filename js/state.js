export class GameState {
  constructor(playerCount) {
    this.playerCount = playerCount;
    this.currentPlayer = 1;
    this.level = 1;
    this.tier = 1;
    this.phase = 'preparation';
    
    // Initialize tachyons based on player count
    this.maxTachyons = playerCount === 1 ? 20 : 10;
    
    // Each player now has their own tachyon count
    this.player1Tachyons = this.maxTachyons;
    if (playerCount === 2) {
      this.player2Tachyons = this.maxTachyons;
    }
  }

  advanceLevel() {
    this.level++;
    if (this.level % 3 === 1) {
      this.tier++;
      this.maxTachyons += (this.playerCount === 1 ? 4 : 2);
    }
    // Reset both players' tachyons to at least maxTachyons
    this.player1Tachyons = Math.max(this.player1Tachyons, this.maxTachyons);
    if (this.playerCount === 2) {
      this.player2Tachyons = Math.max(this.player2Tachyons, this.maxTachyons);
    }
  }

  get currentTachyons() {
    return this.currentPlayer === 1 ? this.player1Tachyons : this.player2Tachyons;
  }

  set currentTachyons(value) {
    if (this.currentPlayer === 1) {
      this.player1Tachyons = value;
    } else {
      this.player2Tachyons = value;
    }
  }

  spendTachyons(amount) {
    if (amount <= this.currentTachyons) {
      this.currentTachyons -= amount;
      return true;
    }
    return false;
  }

  canAffordTile(tile) {
    const cost = tile.dataset.cost ? parseInt(tile.dataset.cost) : 1;
    return this.currentTachyons >= cost;
  }

  switchPlayer() {
    if (this.playerCount === 2) {
      this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
      // Ensure the new current player has at least maxTachyons
      this.currentTachyons = Math.max(this.currentTachyons, this.maxTachyons);
    }
  }
}