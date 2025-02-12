export class GameState {
  constructor(playerCount) {
    this.playerCount = playerCount;
    this.currentPlayer = 1;
    this.level = 1;
    this.tier = 1;
    this.phase = 'preparation';
    
    // Initialize tachyons based on player count
    this.maxTachyons = playerCount === 1 ? 6 : 3;
    this.currentTachyons = this.maxTachyons;
  }

  // Returns true if player can afford cost, false otherwise
  canSpendTachyons(amount) {
    return this.currentTachyons >= amount;
  }

  spendTachyons(amount) {
    if (this.canSpendTachyons(amount)) {
      this.currentTachyons -= amount;
      return true;
    }
    return false;
  }

  advanceLevel() {
    this.level++;
    if (this.level % 3 === 1) {
      this.tier++;
      this.maxTachyons += (this.playerCount === 1 ? 2 : 1);
    }
    this.currentTachyons = this.maxTachyons;
  }

  switchPlayer() {
    if (this.playerCount === 2) {
      this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    }
  }
}