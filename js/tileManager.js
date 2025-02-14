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

  createTileElement(id, { name, force, state, attack, health, cost, spriteX, spriteY }) {
    const tile = document.createElement('div');
    tile.id = id;
    tile.className = 'tile';
    tile.dataset.force = force;
    tile.dataset.state = state;
    tile.dataset.cost = cost || 1; // Default cost is 1
    tile.setAttribute('draggable', 'true');
    
    // Create sprite element
    const sprite = document.createElement('div');
    sprite.className = 'sprite';
    sprite.style.backgroundPosition = `-${spriteX}px -${spriteY}px`;
    
    // Create compact info layout
    const compactInfo = document.createElement('div');
    compactInfo.className = 'compact-info';
    compactInfo.innerHTML = `
      <span class="name">${name}</span>
      <div class="stats">
        <span class="attack">⚔️${attack}</span>
        <span class="health">❤️${health}</span>
      </div>
    `;

    // Create detailed info for hover
    const detailedInfo = document.createElement('div');
    detailedInfo.className = 'detailed-info';
    detailedInfo.innerHTML = `
      <div class="force-state">
        <span class="force">${this.getForceIcon(force)}</span>
        <span class="state">${this.getStateIcon(state)}</span>
      </div>
      <div class="cost">${cost || 1}⚡</div>
      <div class="name">${name}</div>
      <div class="stats">
        <span class="attack">Attack: ${attack}</span>
        <span class="health">Health: ${health}</span>
      </div>
      <div class="description">
        ${this.getDescription(force, state)}
      </div>
    `;

    tile.appendChild(sprite);
    tile.appendChild(compactInfo);
    tile.appendChild(detailedInfo);

    return tile;
  }

  getForceIcon(force) {
    const icons = {
      'Matter': '🌍',
      'Energy': '⚡',
      'Aether': '✨'
    };
    return icons[force] || force;
  }

  getStateIcon(state) {
    const icons = {
      'Stable': '🔒',
      'Chaotic': '🌀'
    };
    return icons[state] || state;
  }

  getDescription(force, state) {
    return `A ${state.toLowerCase()} ${force.toLowerCase()} entity from a parallel timeline.`;
  }

  getAvailableTiers(currentTier) {
    return this.allTiles.filter(tile => tile.tier <= currentTier);
  }
}