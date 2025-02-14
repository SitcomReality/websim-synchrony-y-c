export const tier1Tiles = [
  {
    id: 10001,
    name: "Timeline Anchor",
    force: "Matter",
    state: "Stable",
    attack: 2,
    health: 3,
    cost: 3,
    tier: 1,
    spriteX: 0,
    spriteY: 320  // Blue themed sprite
  },
  {
    id: 10002,
    name: "Quantum Echo",
    force: "Aether",
    state: "Chaotic",
    attack: 4,
    health: 1,
    cost: 3,
    tier: 1,
    spriteX: 64,
    spriteY: 0  // Green themed sprite
  },
  {
    id: 10003,
    name: "Temporal Spark",
    force: "Energy",
    state: "Stable",
    attack: 1,
    health: 4,
    cost: 3,
    tier: 1,
    spriteX: 128,
    spriteY: 128  // Purple themed sprite
  },
  {
    id: 10004,
    name: "Matter Catalyst",
    force: "Matter",
    state: "Chaotic",
    attack: 2,
    health: 2,
    cost: 3,
    tier: 1,
    spriteX: 0,
    spriteY: 256,  // Orange themed sprite
    deathEffect: {
      type: 'buffMatterAttack',
      amount: 2
    }
  }
];