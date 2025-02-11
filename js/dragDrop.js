export class DragDropManager {
  constructor(gridManager, shopManager, gameState) {
    this.gridManager = gridManager;
    this.shopManager = shopManager;
    this.gameState = gameState;
    this.setupDragAndDrop();
  }

  setupDragAndDrop() {
    document.addEventListener('dragstart', (e) => {
      // Prevent dragging during collision phase
      if (this.gameState.phase === 'collision') {
        e.preventDefault();
        return;
      }

      if (e.target.classList.contains('tile')) {
        e.target.classList.add('dragging');
        e.dataTransfer.setData('text/plain', e.target.id);
      }
    });

    document.addEventListener('dragend', (e) => {
      if (e.target.classList.contains('tile')) {
        e.target.classList.remove('dragging');
      }
    });

    document.addEventListener('dragover', (e) => {
      e.preventDefault();
      const target = e.target.closest('.grid-cell, .inventory');
      if (!target) return;

      // Check if this is a valid drop target based on game state
      const isValidTarget = this.isValidDropTarget(target);
      
      target.classList.add(isValidTarget ? 'valid-drop' : 'invalid-drop');
    });

    document.addEventListener('dragleave', (e) => {
      const target = e.target.closest('.grid-cell, .inventory');
      if (target) {
        target.classList.remove('valid-drop', 'invalid-drop');
      }
    });

    document.addEventListener('drop', (e) => {
      e.preventDefault();
      const target = e.target.closest('.grid-cell, .inventory');
      if (!target) return;
      
      target.classList.remove('valid-drop', 'invalid-drop');
      const tileId = e.dataTransfer.getData('text/plain');
      const tile = document.getElementById(tileId);
      
      if (this.isValidDropTarget(target) && this.gridManager.isValidPlacement(target)) {
        target.appendChild(tile);
      }
    });
  }

  isValidDropTarget(target) {
    // Prevent drops during collision phase
    if (this.gameState.phase === 'collision') return false;

    // Get source and target info
    const draggingTile = document.querySelector('.tile.dragging');
    if (!draggingTile) return false;

    const sourceParent = draggingTile.parentElement;
    const sourceType = this.getElementType(sourceParent);
    const targetType = this.getElementType(target);

    // In 2 player mode, check player permissions
    if (this.gameState.playerCount === 2) {
      // Determine which player owns the source/target
      const sourcePlayer = this.getOwningPlayer(sourceParent);
      const targetPlayer = this.getOwningPlayer(target);

      // Rules for dragging FROM inventories
      if (sourceType === 'inventory') {
        // Can only drag from your own inventory
        if (sourcePlayer !== this.gameState.currentPlayer) return false;
      }

      // Rules for dragging TO grids
      if (targetType === 'grid') {
        // Can only place on your own grid
        if (targetPlayer !== this.gameState.currentPlayer) return false;
      }
    }

    // Always allow drops into any inventory
    if (targetType === 'inventory') return true;

    // Allow drops from shop to grid
    if (sourceType === 'shop' && targetType === 'grid') return true;

    // Allow drops from inventory to grid
    if (sourceType === 'inventory' && targetType === 'grid') return true;

    // Allow moves within the same grid
    if (sourceType === 'grid' && targetType === 'grid' && 
        sourceParent.closest('.grid').id === target.closest('.grid').id) return true;

    return false;
  }

  getElementType(element) {
    if (!element) return null;
    if (element.closest('.shop')) return 'shop';
    if (element.closest('.inventory')) return 'inventory';
    if (element.closest('.grid')) return 'grid';
    return null;
  }

  getOwningPlayer(element) {
    if (!element) return null;
    if (element.closest('#player1-grid, #player1-inventory')) return 1;
    if (element.closest('#player2-grid, #player2-inventory')) return 2;
    return null;
  }
}