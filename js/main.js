import { GameState } from './state.js';
import { TileManager } from './tileManager.js';
import { GridManager } from './gridManager.js';
import { ShopManager } from './shopManager.js';
import { DragDropManager } from './dragDrop.js';
import { OpponentManager } from './opponentManager.js';
import { CombatManager } from './combatManager.js';

let gameState;
let tileManager;
let gridManager;
let shopManager;
let dragDropManager;
let opponentManager;
let combatManager;

window.startGame = (playerCount) => {
  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';
  document.body.dataset.players = playerCount;
  
  if (playerCount === 2) {
    document.getElementById('player2-section').style.display = 'block';
    document.getElementById('player2-inventory').style.display = 'grid';
    document.getElementById('player2-tachyons').style.display = 'block';
    document.body.classList.add('current-player-1');
    document.querySelector('#player1-section').classList.add('active');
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
  opponentManager = new OpponentManager(tileManager, gameState, gridManager);
  combatManager = new CombatManager(gridManager, gameState, tileManager, opponentManager, endCollisionPhase); 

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

  document.getElementById('advance-combat').addEventListener('click', () => {
    if (gameState.phase === 'collision') {
      combatManager.nextCombatTurn();
    }
  });

  document.getElementById('refresh-shop').addEventListener('click', () => {
    shopManager.refreshShop();
    updateDisplay();
  });

  // Add new listener for tachyon updates
  document.addEventListener('tachyonsUpdated', (e) => {
    updateDisplay();
  });
}

function switchActivePlayer() {
  gameState.switchPlayer();
  document.body.classList.remove('current-player-1', 'current-player-2');
  document.body.classList.add(`current-player-${gameState.currentPlayer}`);
  
  // Update active section highlighting
  document.querySelectorAll('.player-section').forEach(section => section.classList.remove('active'));
  document.getElementById(`player${gameState.currentPlayer}-section`).classList.add('active');
  
  // Toggle buttons based on current player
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
  document.body.dataset.phase = 'collision';
  document.getElementById('shop').style.display = 'none';
  document.getElementById('opponent-grid').style.display = 'grid';
  gridManager.createGrid('opponent-grid', 12);
  opponentManager.gridManager = gridManager;
  opponentManager.loadOpponent(gameState.level);
  document.getElementById('end-phase').style.display = 'none';
  document.getElementById('end-turn').style.display = 'none';
  document.getElementById('advance-combat').style.display = 'inline-block';
  
  // In 2 player mode, make both player sections active during collision
  if (gameState.playerCount === 2) {
    document.querySelectorAll('.player-section').forEach(section => section.classList.add('active'));
  }
  
  combatManager.startCollisionPhase();
}

function endCollisionPhase() {
  gameState.advanceLevel();
  gameState.phase = 'preparation';
  document.body.dataset.phase = 'preparation';
  document.getElementById('shop').style.display = 'block';
  document.getElementById('opponent-grid').style.display = 'none';
  document.getElementById('advance-combat').style.display = 'none';
  
  // Reset to player 1's turn in 2 player mode
  if (gameState.playerCount === 2) {
    gameState.currentPlayer = 1;
    document.body.classList.remove('current-player-2');
    document.body.classList.add('current-player-1');
    document.querySelectorAll('.player-section').forEach(section => section.classList.remove('active'));
    document.getElementById('player1-section').classList.add('active');
    document.getElementById('end-turn').style.display = 'inline-block';
  } else {
    document.getElementById('end-phase').style.display = 'inline-block';
  }
  
  shopManager.refreshShopForFree();
  updateDisplay();
}

function updateDisplay() {
  document.getElementById('level').textContent = gameState.level;
  document.getElementById('tier').textContent = gameState.tier;
  
  // Update tachyon displays for both players
  document.getElementById('player1-current-tachyons').textContent = gameState.player1Tachyons;
  document.getElementById('player1-max-tachyons').textContent = gameState.maxTachyons;
  
  if (gameState.playerCount === 2) {
    document.getElementById('player2-current-tachyons').textContent = gameState.player2Tachyons;
    document.getElementById('player2-max-tachyons').textContent = gameState.maxTachyons;
  }
}