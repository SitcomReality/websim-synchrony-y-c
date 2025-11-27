export class DragDropManager {
  constructor(gridManager, shopManager, gameState) {
    this.gridManager = gridManager;
    this.shopManager = shopManager;
    this.gameState = gameState;
    this.setupDragAndDrop();
  }

  setupDragAndDrop() {
    document.addEventListener('dragstart', (e) => {
      if (this.gameState.phase === 'collision') {
        e.preventDefault();
        return;
      }

      const tile = e.target.closest('.tile');
      if (tile) {
        // Check if player can afford tile if dragging from shop
        if (tile.closest('#shop-tiles') && !this.gameState.canAffordTile(tile)) {
          e.preventDefault();
          return;
        }
        
        tile.classList.add('dragging');
        e.dataTransfer.setData('text/plain', tile.id);
      }
    });

    document.addEventListener('dragend', (e) => {
      if (e.target.classList.contains('tile')) {
        e.target.classList.remove('dragging');
      }
    });

    document.addEventListener('dragover', (e) => {
      e.preventDefault();
      const cell = e.target.closest('.grid-cell');
      if (!cell) return;

      // Remove any existing highlight classes
      cell.classList.remove('valid-drop', 'invalid-drop');

      // Add appropriate highlight class based on validation
      const isValidTarget = this.isValidDropTarget(cell);
      const hasExistingTile = cell.querySelector('.tile');
      
      if (isValidTarget && !hasExistingTile) {
        cell.classList.add('valid-drop');
      } else {
        cell.classList.add('invalid-drop');
      }
    });

    document.addEventListener('dragleave', (e) => {
      const cell = e.target.closest('.grid-cell');
      if (cell) {
        cell.classList.remove('valid-drop', 'invalid-drop');
      }
    });

    document.addEventListener('drop', (e) => {
      e.preventDefault();
      const target = e.target.closest('.grid-cell');
      if (!target) return;
      
      target.classList.remove('valid-drop', 'invalid-drop');
      const tileId = e.dataTransfer.getData('text/plain');
      const tile = document.getElementById(tileId);
      
      // Check for both valid target and no existing tile
      if (this.isValidDropTarget(target) && !target.querySelector('.tile')) {
        // Check if tile is from shop and deduct cost
        if (tile.closest('#shop-tiles')) {
          const cost = parseInt(tile.dataset.cost) || 1;
          if (this.gameState.spendTachyons(cost)) {
            target.appendChild(tile);
            // Dispatch custom event to trigger UI update
            const updateEvent = new CustomEvent('tachyonsUpdated', {
              detail: { player: this.gameState.currentPlayer }
            });
            document.dispatchEvent(updateEvent);
          }
        } else {
          target.appendChild(tile);
        }
      }
    });
  }

  isValidDropTarget(target) {
    // Prevent drops during collision phase
    if (this.gameState.phase === 'collision') return false;

    // Check if target already has a tile
    if (target.querySelector('.tile')) return false;

    // Get source and target info
    const draggingTile = document.querySelector('.tile.dragging');
    if (!draggingTile) return false;

    const sourceParent = draggingTile.parentElement;
    const sourceType = this.getElementType(sourceParent);
    const targetType = this.getElementType(target);

    // Check if player can afford tile if dragging from shop
    if (sourceType === 'shop') {
      if (!this.gameState.canAffordTile(draggingTile)) {
        return false;
      }
    }

    // In 2 player mode, check player permissions
    if (this.gameState.playerCount === 2) {
      // Determine which player owns the source/target
      const sourcePlayer = this.getOwningPlayer(sourceParent);
      const targetPlayer = this.getOwningPlayer(target);

      if (sourceType === 'shop') {
        // Can drop shop tiles into:
        // - Your own grid (if it's your turn)
        // - Your own inventory
        // - Your teammate's inventory
        if (targetType === 'grid') {
          // Only allow dropping onto your own grid during your turn
          return targetPlayer === this.gameState.currentPlayer;
        }
        // Allow dropping into either player's inventory
        return targetType === 'inventory';
      }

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
    } else {
      // Single player mode - simpler rules
      if (sourceType === 'shop') {
        // Can drop shop tiles into inventory or grid
        return targetType === 'inventory' || targetType === 'grid';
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
    if (element.closest('#player1-grid, #player1-inventory, #player1-inventory-right')) return 1;
    if (element.closest('#player2-grid, #player2-inventory')) return 2;
    return null;
  }
}