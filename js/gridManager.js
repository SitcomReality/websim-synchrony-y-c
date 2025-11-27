export class GridManager {
  constructor(playerCount) {
    this.playerCount = playerCount;
    this.initializeGrids();
    this.initializeInventories();
  }

  initializeGrids() {
    const columns = this.playerCount === 1 ? 12 : 6;
    
    this.grids = {
      player1: this.createGrid('player1-grid', columns),
      opponent: this.createGrid('opponent-grid', 12)
    };

    if (this.playerCount === 2) {
      this.grids.player2 = this.createGrid('player2-grid', columns);
    }
  }

  initializeInventories() {
    const inventory1 = document.getElementById('player1-inventory');
    // In 1-player mode, each side of the grid is a single column of 3 cells
    const columns = this.playerCount === 1 ? 1 : 1;
    this.createInventoryCells(inventory1, columns, 3);

    if (this.playerCount === 1) {
      const inventoryRight = document.getElementById('player1-inventory-right');
      this.createInventoryCells(inventoryRight, 1, 3);
    }

    if (this.playerCount === 2) {
      const inventory2 = document.getElementById('player2-inventory');
      this.createInventoryCells(inventory2, 1, 3);
    }
  }

  createInventoryCells(inventory, columns, rows) {
    inventory.style.gridTemplateColumns = `repeat(${columns}, var(--grid-cell-size))`;
    inventory.innerHTML = '';
    
    for (let i = 0; i < columns * rows; i++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell';
      inventory.appendChild(cell);
    }
  }

  createGrid(id, columns) {
    const grid = document.getElementById(id);
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${columns}, var(--grid-cell-size))`;
    
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < columns; col++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.dataset.row = row;
        cell.dataset.col = col;
        grid.appendChild(cell);
      }
    }

    return grid;
  }

  isValidPlacement(cell) {
    return !cell.hasChildNodes();
  }

  getCell(gridId, row, col) {
    const grid = document.getElementById(gridId);
    if(grid) {
      return grid.querySelector(`.grid-cell[data-row="${row}"][data-col="${col}"]`);
    }
    return null;
  }
}