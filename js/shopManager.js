export class ShopManager {
  constructor(tileManager, gameState) {
    this.tileManager = tileManager;
    this.gameState = gameState;
    this.refreshShop();
  }

  refreshShop() {
    if (this.gameState.spendTachyons(1)) {
      const shopTiles = document.getElementById('shop-tiles');
      shopTiles.innerHTML = '';
      
      const forces = ['Matter', 'Energy', 'Aether'];
      const states = ['Stable', 'Chaotic'];
      
      const tileCount = this.gameState.playerCount === 1 ? 
        8 + (2 * this.gameState.tier) : 
        4 + this.gameState.tier;

      for (let i = 0; i < tileCount; i++) {
        const force = forces[Math.floor(Math.random() * forces.length)];
        const state = states[Math.floor(Math.random() * states.length)];
        const tile = this.tileManager.createTile(force, state);
        shopTiles.appendChild(tile.createElement());
      }
    }
  }
}