import { GameState } from './state.js';
import { TileManager } from './tileManager.js';
import { GridManager } from './gridManager.js';
import { ShopManager } from './shopManager.js';
import { DragDropManager } from './dragDrop.js';

let gameState;
let tileManager;
let gridManager;
let shopManager;
let dragDropManager;

window.startGame = (playerCount) => {
  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';
  document.body.dataset.players = playerCount;
  
  if (playerCount === 2) {
    document.getElementById('player2-section').style.display = 'block';
    document.getElementById('player2-inventory').style.display = 'grid';
    document.getElementById('player2-tachyons').style.display = 'block';
    document.getElementById('end-phase').textContent = 'End Turn';
  }

  initGame(playerCount);
};

function initGame(playerCount) {
  gameState = new GameState(playerCount);
  tileManager = new TileManager();
  gridManager = new GridManager(playerCount);
  shopManager = new ShopManager(tileManager, gameState);
  dragDropManager = new DragDropManager(gridManager, shopManager, gameState);

  setupEventListeners();
  updateDisplay();
}

function setupEventListeners() {
  document.getElementById('end-phase').addEventListener('click', () => {
    if (gameState.phase === 'preparation') {
      startCollisionPhase();
    }
  });

  document.getElementById('refresh-shop').addEventListener('click', () => {
    shopManager.refreshShop();
    updateDisplay();
  });
}

function startCollisionPhase() {
  gameState.phase = 'collision';
  document.getElementById('shop').style.display = 'none';
  document.getElementById('opponent-grid').style.display = 'grid';
  
  setTimeout(() => {
    endCollisionPhase();
  }, 2000);
}

function endCollisionPhase() {
  gameState.advanceLevel();
  gameState.phase = 'preparation';
  document.getElementById('shop').style.display = 'block';
  document.getElementById('opponent-grid').style.display = 'none';
  shopManager.refreshShop();
  updateDisplay();
}

function updateDisplay() {
  document.getElementById('level').textContent = gameState.level;
  document.getElementById('tier').textContent = gameState.tier;
  document.getElementById(`player${gameState.currentPlayer}-current-tachyons`).textContent = gameState.currentTachyons;
  document.getElementById(`player${gameState.currentPlayer}-max-tachyons`).textContent = gameState.maxTachyons;
}