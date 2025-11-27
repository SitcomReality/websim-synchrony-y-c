export const tier1Tiles = [
  {
    id: 10001,
    name: "Timeline Anchor",
    force: "Matter",
    state: "Stable",
    attack: 2,
    health: 3,
    cost: 3,
    tier: 1
  },
  {
    id: 10002,
    name: "Quantum Echo",
    force: "Aether",
    state: "Chaotic",
    attack: 4,
    health: 1,
    cost: 3,
    tier: 1
  },
  {
    id: 10003,
    name: "Temporal Spark",
    force: "Energy",
    state: "Stable",
    attack: 1,
    health: 4,
    cost: 3,
    tier: 1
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
    deathEffect: {
      type: 'buffMatterAttack',
      amount: 2
    }
  }
];