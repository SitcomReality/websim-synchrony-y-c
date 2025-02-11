import { GameState } from './state.js';
import { TileManager } from './tileManager.js';
import { GridManager } from './gridManager.js';
import { ShopManager } from './shopManager.js';
import { DragDropManager } from './dragDrop.js';

class Game {
  constructor() {
    this.gameState = null;
    this.tileManager = null;
    this.gridManager = null;
    this.shopManager = null;
    this.dragDropManager = null;
  }

  start(playerCount) {
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';
    document.body.dataset.players = playerCount;
    
    if (playerCount === 2) {
      document.getElementById('player2-section').style.display = 'block';
      document.getElementById('player2-inventory').style.display = 'grid';
      document.getElementById('player2-tachyons').style.display = 'block';
      document.body.classList.add('current-player-1');
    }

    this.initGame(playerCount);
  }

  initGame(playerCount) {
    this.gameState = new GameState(playerCount);
    this.tileManager = new TileManager();
    this.gridManager = new GridManager(playerCount);
    this.shopManager = new ShopManager(this.tileManager, this.gameState);
    this.dragDropManager = new DragDropManager(this.gridManager, this.shopManager, this.gameState);

    this.setupEventListeners();
    this.updateDisplay();
  }

  setupEventListeners() {
    document.getElementById('end-phase').addEventListener('click', () => {
      if (this.gameState.phase === 'preparation') {
        this.startCollisionPhase();
      }
    });

    document.getElementById('end-turn').addEventListener('click', () => {
      if (this.gameState.playerCount === 2) {
        this.switchActivePlayer();
      }
    });

    document.getElementById('refresh-shop').addEventListener('click', () => {
      this.shopManager.refreshShop();
      this.updateDisplay();
    });
  }

  switchActivePlayer() {
    this.gameState.switchPlayer();
    document.body.classList.toggle('current-player-1');
    document.body.classList.toggle('current-player-2');
    
    // Update active section highlighting
    document.querySelector('.player-section.active').classList.remove('active');
    document.getElementById(`player${this.gameState.currentPlayer}-section`).classList.add('active');
    
    // Toggle end buttons visibility based on current player
    if (this.gameState.currentPlayer === 1) {
      document.getElementById('end-turn').style.display = 'inline-block';
      document.getElementById('end-phase').style.display = 'none';
    } else {
      document.getElementById('end-turn').style.display = 'none';
      document.getElementById('end-phase').style.display = 'inline-block';
    }
    
    this.updateDisplay();
  }

  startCollisionPhase() {
    this.gameState.phase = 'collision';
    document.getElementById('shop').style.display = 'none';
    document.getElementById('opponent-grid').style.display = 'grid';
    
    // Hide controls during collision
    document.getElementById('end-phase').style.display = 'none';
    document.getElementById('end-turn').style.display = 'none';
    
    setTimeout(() => {
      this.endCollisionPhase();
    }, 2000);
  }

  endCollisionPhase() {
    this.gameState.advanceLevel();
    this.gameState.phase = 'preparation';
    document.getElementById('shop').style.display = 'block';
    document.getElementById('opponent-grid').style.display = 'none';
    
    // Restore appropriate control button
    if (this.gameState.playerCount === 1) {
      document.getElementById('end-phase').style.display = 'inline-block';
    } else {
      document.body.classList.remove('current-player-2');
      document.body.classList.add('current-player-1');
      document.getElementById('end-turn').style.display = 'inline-block';
      
      document.querySelector('.player-section.active').classList.remove('active');
      document.getElementById('player1-section').classList.add('active');
    }
    
    this.shopManager.refreshShop();
    this.updateDisplay();
  }

  updateDisplay() {
    document.getElementById('level').textContent = this.gameState.level;
    document.getElementById('tier').textContent = this.gameState.tier;
    document.getElementById(`player${this.gameState.currentPlayer}-current-tachyons`).textContent = this.gameState.currentTachyons;
    document.getElementById(`player${this.gameState.currentPlayer}-max-tachyons`).textContent = this.gameState.maxTachyons;
  }
}

// Create game instance and expose startGame to window
const game = new Game();
window.startGame = (playerCount) => game.start(playerCount);