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

  // Reset core UI to preparation state for any new game
  document.body.dataset.phase = 'preparation';
  document.getElementById('shop').style.display = 'block';
  document.getElementById('opponent-grid').style.display = 'none';
  document.getElementById('end-phase').style.display = 'inline-block';
  document.getElementById('advance-combat').style.display = 'none';

  // Reset player sections and inventories visibility
  document.getElementById('player2-section').style.display = 'none';
  document.getElementById('player2-inventory').style.display = 'none';
  document.getElementById('player2-tachyons').style.display = 'none';
  document.getElementById('pass-to-player1').style.display = 'none';
  document.getElementById('pass-to-player2').style.display = 'none';
  document.getElementById('pass-to-player1').disabled = false;
  document.getElementById('pass-to-player2').disabled = false;
  document.body.classList.remove('current-player-1', 'current-player-2');
  document.querySelectorAll('.player-section').forEach(section => section.classList.remove('active'));

  if (playerCount === 2) {
    document.getElementById('player2-section').style.display = 'block';
    document.getElementById('player2-inventory').style.display = 'grid';
    document.getElementById('player2-tachyons').style.display = 'block';
    document.body.classList.add('current-player-1');
    document.querySelector('#player1-section').classList.add('active');
    
    // Show player control buttons
    document.getElementById('pass-to-player1').style.display = 'inline-block';
    document.getElementById('pass-to-player2').style.display = 'inline-block';
    
    // Initially disable Player 1's button since they start
    document.getElementById('pass-to-player1').disabled = true;
  } else {
    // In 1 player mode, ensure player1-section is active
    document.querySelector('#player1-section').classList.add('active');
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

  document.getElementById('pass-to-player1').addEventListener('click', () => {
    if (gameState.playerCount === 2 && gameState.currentPlayer === 2) {
      switchToPlayer(1);
    }
  });

  document.getElementById('pass-to-player2').addEventListener('click', () => {
    if (gameState.playerCount === 2 && gameState.currentPlayer === 1) {
      switchToPlayer(2);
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

  document.addEventListener('tachyonsUpdated', (e) => {
    updateDisplay();
  });
}

function switchToPlayer(playerNumber) {
  gameState.currentPlayer = playerNumber;
  document.body.classList.remove('current-player-1', 'current-player-2');
  document.body.classList.add(`current-player-${playerNumber}`);
  
  // Update active section highlighting
  document.querySelectorAll('.player-section').forEach(section => section.classList.remove('active'));
  document.getElementById(`player${playerNumber}-section`).classList.add('active');
  
  // Update button states
  document.getElementById('pass-to-player1').disabled = (playerNumber === 1);
  document.getElementById('pass-to-player2').disabled = (playerNumber === 2);
  
  updateDisplay();
}

function startCollisionPhase() {
  gameState.phase = 'collision';
  document.body.dataset.phase = 'collision';
  document.getElementById('shop').style.display = 'none';
  document.getElementById('opponent-grid').style.display = 'grid';
  document.getElementById('end-phase').style.display = 'none';
  document.getElementById('pass-to-player1').style.display = 'none';
  document.getElementById('pass-to-player2').style.display = 'none';
  document.getElementById('advance-combat').style.display = 'inline-block';
  
  gridManager.createGrid('opponent-grid', 12);
  opponentManager.gridManager = gridManager;
  opponentManager.loadOpponent(gameState.level);
  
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
  document.getElementById('end-phase').style.display = 'inline-block';
  
  // Reset to player 1's turn in 2 player mode
  if (gameState.playerCount === 2) {
    switchToPlayer(1);
    document.getElementById('pass-to-player1').style.display = 'inline-block';
    document.getElementById('pass-to-player2').style.display = 'inline-block';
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