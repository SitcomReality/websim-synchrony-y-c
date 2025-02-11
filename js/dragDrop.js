export class DragDropManager {
  constructor(gridManager, shopManager, gameState) {
    this.gridManager = gridManager;
    this.shopManager = shopManager;
    this.gameState = gameState;
    this.setupDragAndDrop();
  }

  setupDragAndDrop() {
    document.addEventListener('dragstart', (e) => {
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
      if (target) {
        target.classList.add(this.gridManager.isValidPlacement(target) ? 'valid-drop' : 'invalid-drop');
      }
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
      if (target) {
        target.classList.remove('valid-drop', 'invalid-drop');
        const tileId = e.dataTransfer.getData('text/plain');
        const tile = document.getElementById(tileId);
        
        if (this.gridManager.isValidPlacement(target)) {
          target.appendChild(tile);
        }
      }
    });
  }
}