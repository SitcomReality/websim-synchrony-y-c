export class GridManager {
  constructor(playerCount) {
    this.playerCount = playerCount;
    this.initializeGrids();
  }

  initializeGrids() {
    this.grids = {
      player1: this.createGrid('player1-grid'),
      opponent: this.createGrid('opponent-grid')
    };

    if (this.playerCount === 2) {
      this.grids.player2 = this.createGrid('player2-grid');
    }
  }

  createGrid(id) {
    const grid = document.getElementById(id);
    grid.innerHTML = '';
    
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 12; col++) {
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
}