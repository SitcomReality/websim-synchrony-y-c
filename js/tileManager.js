export class TileManager {
  constructor() {
    this.tileCounter = 0;
  }

  createTile(force, state) {
    const id = `tile-${this.tileCounter++}`;
    return {
      id,
      force,
      state,
      attack: Math.floor(Math.random() * 5) + 1,
      health: Math.floor(Math.random() * 5) + 1,
      cost: 3,
      createElement: () => this.createTileElement(id, force, state)
    };
  }

  createTileElement(id, force, state) {
    const tile = document.createElement('div');
    tile.id = id;
    tile.className = 'tile';
    tile.dataset.force = force;
    tile.dataset.state = state;
    tile.setAttribute('draggable', 'true');
    
    tile.innerHTML = `
      <div class="force">${force}</div>
      <div class="state">${state}</div>
      <div class="stats">
        <span class="attack">A:${Math.floor(Math.random() * 5) + 1}</span>
        <span class="health">H:${Math.floor(Math.random() * 5) + 1}</span>
      </div>
    `;

    return tile;
  }
}