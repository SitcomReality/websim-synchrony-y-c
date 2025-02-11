export class GridManager {
  constructor(playerCount) {
    this.playerCount = playerCount;
    this.initializeGrids();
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