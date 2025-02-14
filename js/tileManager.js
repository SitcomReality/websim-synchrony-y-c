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

  createTileElement(id, { name, faction, state, attack, health, cost, spriteX, spriteY, deathEffect }) {
    const tile = document.createElement('div');
    tile.id = id;
    tile.className = 'tile';
    tile.dataset.faction = faction;
    tile.dataset.state = state;
    tile.dataset.cost = cost || 1;
    tile.setAttribute('draggable', 'true');
    
    // Create sprite div with background positioning
    const sprite = document.createElement('div');
    sprite.className = 'sprite';
    sprite.style.backgroundPosition = `-${spriteX}px -${spriteY}px`;
    
    // Basic info and stats
    tile.innerHTML = `
      ${sprite.outerHTML}
      <div class="stats">
        <span class="attack">A:${attack}</span>
        <span class="health">H:${health}</span>
      </div>
      <div class="cost">${cost || 1}⚡</div>
      <div class="tile-hover-details">
        <div class="hover-sprite" style="background-position: -${spriteX * 2}px -${spriteY * 2}px"></div>
        <div class="name">${name}</div>
        <div class="state">${state}</div>
        ${deathEffect ? `<div class="effects">Death: ${this.getEffectDescription(deathEffect)}</div>` : ''}
      </div>
    `;

    return tile;
  }

  getEffectDescription(effect) {
    switch(effect.type) {
      case 'buffMatterAttack':
        return `Give +${effect.amount} attack to friendly Matter units`;
      default:
        return '';
    }
  }

  getAvailableTiers(currentTier) {
    return this.allTiles.filter(tile => tile.tier <= currentTier);
  }
}