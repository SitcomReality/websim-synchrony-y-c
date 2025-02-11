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

  advanceLevel() {
    this.level++;
    if (this.level % 3 === 1) {
      this.tier++;
      this.maxTachyons += (this.playerCount === 1 ? 2 : 1);
    }
    this.currentTachyons = this.maxTachyons;
  }

  spendTachyons(amount) {
    if (this.currentTachyons >= amount) {
      this.currentTachyons -= amount;
      return true;
    }
    return false;
  }

  switchPlayer() {
    if (this.playerCount === 2) {
      this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    }
  }
}