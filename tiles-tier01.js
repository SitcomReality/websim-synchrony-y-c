export const tier1Tiles = [
  {
    id: 10001,
    name: "Timeline Anchor",
    faction: "Green", 
    state: "Stable",
    attack: 2,
    health: 3,
    cost: 3,
    tier: 1,
    spriteX: 0, 
    spriteY: 0
  },
  {
    id: 10002,
    name: "Quantum Echo",
    faction: "Purple",
    state: "Chaotic",
    attack: 4,
    health: 1,
    cost: 3,
    tier: 1,
    spriteX: 0, 
    spriteY: 128
  },
  {
    id: 10003,
    name: "Temporal Spark",
    faction: "Orange",
    state: "Stable",
    attack: 1,
    health: 4,
    cost: 3,
    tier: 1,
    spriteX: 0, 
    spriteY: 256
  },
  {
    id: 10004,
    name: "Matter Catalyst",
    faction: "Blue",
    state: "Chaotic",
    attack: 2,
    health: 2,
    cost: 3,
    tier: 1,
    spriteX: 0, 
    spriteY: 320,
    deathEffect: {
      type: 'buffMatterAttack',
      amount: 2
    }
  }
];