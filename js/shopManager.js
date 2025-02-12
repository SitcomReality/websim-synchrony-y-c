export class ShopManager {
  constructor(tileManager, gameState) {
    this.tileManager = tileManager;
    this.gameState = gameState;
    this.refreshShop();
  }

  refreshShop() {
    if (this.gameState.spendTachyons(1)) {
      this.populateShop();
    }
  }

  refreshShopForFree() {
    this.populateShop();
  }

  populateShop() {
    const shopTiles = document.getElementById('shop-tiles');
    shopTiles.innerHTML = '';

    const availableTiles = this.tileManager
      .getAvailableTiers(this.gameState.tier)
      .map(t => ({ ...t })); // Create copies to avoid modifying originals

    const tileCount = this.gameState.playerCount === 1
      ? 8 + (2 * this.gameState.tier)
      : 4 + this.gameState.tier;

    for (let i = 0; i < tileCount; i++) {
      const randomTile = availableTiles[Math.floor(Math.random() * availableTiles.length)];
      const tile = this.tileManager.createTile(randomTile);
      shopTiles.appendChild(tile.createElement());
    }
  }
}