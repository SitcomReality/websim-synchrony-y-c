import { tier1Tiles } from '../tiles-tier01.js';
import { tier2Tiles } from '../tiles-tier02.js';
import { tier3Tiles } from '../tiles-tier03.js';
import { tier4Tiles } from '../tiles-tier04.js';

export class TileManager {
  constructor() {
    this.tileCounter = 0;
    this.allTiles = [
      ...tier1Tiles,
      ...tier2Tiles,
      ...tier3Tiles,
      ...tier4Tiles
    ];
  }

  createTile(template) {
    const id = `tile-${this.tileCounter++}`;
    return {
      id,
      ...template,
      createElement: () => this.createTileElement(id, template)
    };
  }

  createTileElement(id, { name, force, state, attack, health, cost }) {
    const tile = document.createElement('div');
    tile.id = id;
    tile.className = 'tile';
    tile.dataset.force = force;
    tile.dataset.state = state;
    tile.dataset.cost = cost || 1; // Default cost is 1
    tile.setAttribute('draggable', 'true');
    
    tile.innerHTML = `
      <div class="force-icon"></div>
      <div class="card-header">
        <div class="force">${force}</div>
        <div class="state">${state}</div>
      </div>
      <div class="name">${name}</div>
      <div class="visual-container"></div>
      <div class="stats">
        <div class="stat-box attack-stat" title="Attack">
            <span class="stat-icon">⚔</span>
            <span class="stat-value">${attack}</span>
        </div>
        <div class="stat-box health-stat" title="Health">
            <span class="stat-icon">♥</span>
            <span class="stat-value">${health}</span>
        </div>
      </div>
      <div class="cost-badge">${cost || 1}</div>
    `;

    return tile;
  }

  getAvailableTiers(currentTier) {
    return this.allTiles.filter(tile => tile.tier <= currentTier);
  }
}