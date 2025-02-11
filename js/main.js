import { GameState } from './state.js';
import { TileManager } from './tileManager.js';
import { GridManager } from './gridManager.js';
import { ShopManager } from './shopManager.js';
import { DragDropManager } from './dragDrop.js';
import { OpponentManager } from './opponentManager.js';

let gameState;
let tileManager;
let gridManager;
let shopManager;
let dragDropManager;
let opponentManager;

window.startGame = (playerCount) => {
  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';
  document.body.dataset.players = playerCount;
  
  if (playerCount === 2) {
    document.getElementById('player2-section').style.display = 'block';
    document.getElementById('player2-inventory').style.display = 'grid';
    document.getElementById('player2-tachyons').style.display = 'block';
    document.body.classList.add('current-player-1');
    document.getElementById('end-turn').style.display = 'inline-block';  
    document.getElementById('end-phase').style.display = 'none';  
  }

  initGame(playerCount);
};

function initGame(playerCount) {
  gameState = new GameState(playerCount);
  tileManager = new TileManager();
  gridManager = new GridManager(playerCount);
  shopManager = new ShopManager(tileManager, gameState);
  dragDropManager = new DragDropManager(gridManager, shopManager, gameState);
  opponentManager = new OpponentManager(tileManager, gameState);

  setupEventListeners();
  updateDisplay();
}

function setupEventListeners() {
  document.getElementById('end-phase').addEventListener('click', () => {
    if (gameState.phase === 'preparation') {
      startCollisionPhase();
    }
  });

  document.getElementById('end-turn').addEventListener('click', () => {
    if (gameState.playerCount === 2) {
      switchActivePlayer();
    }
  });

  document.getElementById('refresh-shop').addEventListener('click', () => {
    shopManager.refreshShop();
    updateDisplay();
  });
}

function switchActivePlayer() {
  gameState.switchPlayer();
  document.body.classList.toggle('current-player-1');
  document.body.classList.toggle('current-player-2');
  
  // Update active section highlighting
  document.querySelector('.player-section.active').classList.remove('active');
  document.getElementById(`player${gameState.currentPlayer}-section`).classList.add('active');
  
  // Toggle end buttons visibility based on current player
  if (gameState.currentPlayer === 1) {
    document.getElementById('end-turn').style.display = 'inline-block';
    document.getElementById('end-phase').style.display = 'none';
  } else {
    document.getElementById('end-turn').style.display = 'none';
    document.getElementById('end-phase').style.display = 'inline-block';
  }
  
  updateDisplay();
}

function startCollisionPhase() {
  gameState.phase = 'collision';
  document.getElementById('shop').style.display = 'none';
  document.getElementById('opponent-grid').style.display = 'grid';

  // Clear opponent grid
  gridManager.grids.opponent.innerHTML = '';

  // Load opponent tiles
  opponentManager.loadOpponent(gameState.level);
  
  // Hide controls during collision
  document.getElementById('end-phase').style.display = 'none';
  document.getElementById('end-turn').style.display = 'none';
  
  setTimeout(() => {
    endCollisionPhase();
  }, 2000);
}

function endCollisionPhase() {
  gameState.advanceLevel();
  gameState.phase = 'preparation';
  document.getElementById('shop').style.display = 'block';
  document.getElementById('opponent-grid').style.display = 'none';
  
  // Restore appropriate control button
  if (gameState.playerCount === 1) {
    document.getElementById('end-phase').style.display = 'inline-block';
  } else {
    document.body.classList.remove('current-player-2');
    document.body.classList.add('current-player-1');
    document.getElementById('end-turn').style.display = 'inline-block';
    
    document.querySelector('.player-section.active').classList.remove('active');
    document.getElementById('player1-section').classList.add('active');
  }
  
  shopManager.refreshShop();
  updateDisplay();
}

function updateDisplay() {
  document.getElementById('level').textContent = gameState.level;
  document.getElementById('tier').textContent = gameState.tier;
  document.getElementById(`player${gameState.currentPlayer}-current-tachyons`).textContent = gameState.currentTachyons;
  document.getElementById(`player${gameState.currentPlayer}-max-tachyons`).textContent = gameState.maxTachyons;
}