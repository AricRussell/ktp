// Cards
export const ALL_CARDS = {
  // STRIKE cards
  strike: {
    id: 'strike', name: 'Strike', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal 6 damage.',
    upgradedId: 'strike+',
    effect: (state, targets) => applyDamage(state, 'player', targets[0], 6)
  },
  'strike+': {
    id: 'strike+', name: 'Strike+', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal 9 damage.',
    isUpgraded: true,
    effect: (state, targets) => applyDamage(state, 'player', targets[0], 9)
  },
  heavy_strike: {
    id: 'heavy_strike', name: 'Heavy Strike', cost: 2, type: 'attack',
    needsTarget: true,
    description: 'Deal 14 damage.',
    upgradedId: 'heavy_strike+',
    effect: (state, targets) => applyDamage(state, 'player', targets[0], 14)
  },
  'heavy_strike+': {
    id: 'heavy_strike+', name: 'Heavy Strike+', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal 14 damage.',
    isUpgraded: true,
    effect: (state, targets) => applyDamage(state, 'player', targets[0], 14)
  },
  twin_strike: {
    id: 'twin_strike', name: 'Twin Strike', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal 5 damage twice.',
    upgradedId: 'twin_strike+',
    effect: (state, targets) => {
      let s = applyDamage(state, 'player', targets[0], 5);
      return applyDamage(s, 'player', targets[0], 5);
    }
  },
  'twin_strike+': {
    id: 'twin_strike+', name: 'Twin Strike+', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal 7 damage twice.',
    isUpgraded: true,
    effect: (state, targets) => {
      let s = applyDamage(state, 'player', targets[0], 7);
      return applyDamage(s, 'player', targets[0], 7);
    }
  },
  cleave: {
    id: 'cleave', name: 'Cleave', cost: 1, type: 'attack',
    description: 'Deal 8 damage to ALL enemies.',
    upgradedId: 'cleave+',
    targetAll: true,
    effect: (state, targets) => {
      let s = state;
      targets.forEach(t => { s = applyDamage(s, 'player', t, 8); });
      return s;
    }
  },
  'cleave+': {
    id: 'cleave+', name: 'Cleave+', cost: 1, type: 'attack',
    description: 'Deal 11 damage to ALL enemies.',
    isUpgraded: true,
    targetAll: true,
    effect: (state, targets) => {
      let s = state;
      targets.forEach(t => { s = applyDamage(s, 'player', t, 11); });
      return s;
    }
  },
  whirlwind: {
    id: 'whirlwind', name: 'Whirlwind', cost: 'X', type: 'attack',
    description: 'Deal 5 damage to all enemies X times.',
    upgradedId: 'whirlwind+',
    targetAll: true,
    effect: (state, targets, xValue = 0) => {
      let s = { ...state, player: { ...state.player, energy: 0 } };
      for (let i = 0; i < xValue; i++) {
        targets.forEach(t => { s = applyDamage(s, 'player', t, 5); });
      }
      return s;
    }
  },
  'whirlwind+': {
    id: 'whirlwind+', name: 'Whirlwind+', cost: 'X', type: 'attack',
    description: 'Deal 8 damage to all enemies X times.',
    isUpgraded: true,
    targetAll: true,
    effect: (state, targets, xValue = 0) => {
      let s = { ...state, player: { ...state.player, energy: 0 } };
      for (let i = 0; i < xValue; i++) {
        targets.forEach(t => { s = applyDamage(s, 'player', t, 8); });
      }
      return s;
    }
  },
  // DEFENSE cards
  defend: {
    id: 'defend', name: 'Defend', cost: 1, type: 'skill',
    description: 'Gain 5 Block.',
    upgradedId: 'defend+',
    effect: (state) => gainBlock(state, 'player', 5)
  },
  'defend+': {
    id: 'defend+', name: 'Defend+', cost: 1, type: 'skill',
    description: 'Gain 8 Block.',
    isUpgraded: true,
    effect: (state) => gainBlock(state, 'player', 8)
  },
  iron_wave: {
    id: 'iron_wave', name: 'Iron Wave', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Gain 5 Block. Deal 5 damage.',
    upgradedId: 'iron_wave+',
    effect: (state, targets) => {
      let s = gainBlock(state, 'player', 5);
      return applyDamage(s, 'player', targets[0], 5);
    }
  },
  'iron_wave+': {
    id: 'iron_wave+', name: 'Iron Wave+', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Gain 7 Block. Deal 7 damage.',
    isUpgraded: true,
    effect: (state, targets) => {
      let s = gainBlock(state, 'player', 7);
      return applyDamage(s, 'player', targets[0], 7);
    }
  },
  shrug_it_off: {
    id: 'shrug_it_off', name: 'Shrug It Off', cost: 1, type: 'skill',
    description: 'Gain 8 Block. Draw 1 card.',
    upgradedId: 'shrug_it_off+',
    effect: (state) => {
      let s = gainBlock(state, 'player', 8);
      return drawCards(s, 1);
    }
  },
  'shrug_it_off+': {
    id: 'shrug_it_off+', name: 'Shrug It Off+', cost: 1, type: 'skill',
    description: 'Gain 11 Block. Draw 1 card.',
    isUpgraded: true,
    effect: (state) => {
      let s = gainBlock(state, 'player', 11);
      return drawCards(s, 1);
    }
  },
  body_slam: {
    id: 'body_slam', name: 'Body Slam', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal damage equal to your Block.',
    upgradedId: 'body_slam+',
    effect: (state, targets) => applyDamage(state, 'player', targets[0], state.player.block)
  },
  'body_slam+': {
    id: 'body_slam+', name: 'Body Slam+', cost: 0, type: 'attack',
    needsTarget: true,
    description: 'Deal damage equal to your Block.',
    isUpgraded: true,
    effect: (state, targets) => applyDamage(state, 'player', targets[0], state.player.block)
  },
  entrench: {
    id: 'entrench', name: 'Entrench', cost: 2, type: 'skill',
    description: 'Double your Block.',
    upgradedId: 'entrench+',
    effect: (state) => ({ ...state, player: { ...state.player, block: state.player.block * 2 } })
  },
  'entrench+': {
    id: 'entrench+', name: 'Entrench+', cost: 1, type: 'skill',
    description: 'Double your Block.',
    isUpgraded: true,
    effect: (state) => ({ ...state, player: { ...state.player, block: state.player.block * 2 } })
  },
  // POWER cards
  inflame: {
    id: 'inflame', name: 'Inflame', cost: 1, type: 'power',
    description: 'Gain 2 Strength.',
    upgradedId: 'inflame+',
    effect: (state) => applyStatus(state, 'player', 'strength', 2)
  },
  'inflame+': {
    id: 'inflame+', name: 'Inflame+', cost: 1, type: 'power',
    description: 'Gain 3 Strength.',
    isUpgraded: true,
    effect: (state) => applyStatus(state, 'player', 'strength', 3)
  },
  metallicize: {
    id: 'metallicize', name: 'Metallicize', cost: 1, type: 'power',
    description: 'At end of turn, gain 3 Block.',
    upgradedId: 'metallicize+',
    effect: (state) => applyStatus(state, 'player', 'metallicize', 3)
  },
  'metallicize+': {
    id: 'metallicize+', name: 'Metallicize+', cost: 1, type: 'power',
    description: 'At end of turn, gain 5 Block.',
    isUpgraded: true,
    effect: (state) => applyStatus(state, 'player', 'metallicize', 5)
  },
  berserk: {
    id: 'berserk', name: 'Berserk', cost: 0, type: 'power',
    description: 'Gain 1 Vulnerable. At start of each turn, gain 2 Energy.',
    upgradedId: 'berserk+',
    effect: (state) => {
      let s = applyStatus(state, 'player', 'vulnerable', 1);
      return applyStatus(s, 'player', 'berserk', 2);
    }
  },
  'berserk+': {
    id: 'berserk+', name: 'Berserk+', cost: 0, type: 'power',
    description: 'At start of each turn, gain 2 Energy.',
    isUpgraded: true,
    effect: (state) => applyStatus(state, 'player', 'berserk', 2)
  },
  // STATUS/UTILITY
  bash: {
    id: 'bash', name: 'Bash', cost: 2, type: 'attack',
    needsTarget: true,
    description: 'Deal 10 damage. Apply 2 Vulnerable.',
    upgradedId: 'bash+',
    effect: (state, targets) => {
      let s = applyDamage(state, 'player', targets[0], 10);
      return applyEnemyStatus(s, targets[0], 'vulnerable', 2);
    }
  },
  'bash+': {
    id: 'bash+', name: 'Bash+', cost: 2, type: 'attack',
    needsTarget: true,
    description: 'Deal 15 damage. Apply 3 Vulnerable.',
    isUpgraded: true,
    effect: (state, targets) => {
      let s = applyDamage(state, 'player', targets[0], 15);
      return applyEnemyStatus(s, targets[0], 'vulnerable', 3);
    }
  },
  pommel_strike: {
    id: 'pommel_strike', name: 'Pommel Strike', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal 9 damage. Draw 1 card.',
    upgradedId: 'pommel_strike+',
    effect: (state, targets) => {
      let s = applyDamage(state, 'player', targets[0], 9);
      return drawCards(s, 1);
    }
  },
  'pommel_strike+': {
    id: 'pommel_strike+', name: 'Pommel Strike+', cost: 1, type: 'attack',
    needsTarget: true,
    description: 'Deal 10 damage. Draw 2 cards.',
    isUpgraded: true,
    effect: (state, targets) => {
      let s = applyDamage(state, 'player', targets[0], 10);
      return drawCards(s, 2);
    }
  },
  sword_boomerang: {
    id: 'sword_boomerang', name: 'Sword Boomerang', cost: 1, type: 'attack',
    targetAll: true,
    description: 'Deal 3 damage to a random enemy 3 times.',
    upgradedId: 'sword_boomerang+',
    effect: (state, targets) => {
      let s = state;
      for (let i = 0; i < 3; i++) {
        s = applyDamage(s, 'player', targets[Math.floor(Math.random() * targets.length)], 3);
      }
      return s;
    }
  },
  'sword_boomerang+': {
    id: 'sword_boomerang+', name: 'Sword Boomerang+', cost: 1, type: 'attack',
    targetAll: true,
    description: 'Deal 3 damage to a random enemy 4 times.',
    isUpgraded: true,
    effect: (state, targets) => {
      let s = state;
      for (let i = 0; i < 4; i++) {
        s = applyDamage(s, 'player', targets[Math.floor(Math.random() * targets.length)], 3);
      }
      return s;
    }
  },
  battle_trance: {
    id: 'battle_trance', name: 'Battle Trance', cost: 0, type: 'skill',
    description: 'Draw 3 cards. Cannot draw additional cards this turn.',
    upgradedId: 'battle_trance+',
    effect: (state) => {
      let s = drawCards(state, 3);
      return { ...s, noMoreDraw: true };
    }
  },
  'battle_trance+': {
    id: 'battle_trance+', name: 'Battle Trance+', cost: 0, type: 'skill',
    description: 'Draw 4 cards. Cannot draw additional cards this turn.',
    isUpgraded: true,
    effect: (state) => {
      let s = drawCards(state, 4);
      return { ...s, noMoreDraw: true };
    }
  },
  bloodletting: {
    id: 'bloodletting', name: 'Bloodletting', cost: 0, type: 'skill',
    description: 'Lose 3 HP. Gain 2 Energy.',
    upgradedId: 'bloodletting+',
    effect: (state) => ({
      ...state,
      player: { ...state.player, hp: state.player.hp - 3, energy: state.player.energy + 2 }
    })
  },
  'bloodletting+': {
    id: 'bloodletting+', name: 'Bloodletting+', cost: 0, type: 'skill',
    description: 'Lose 2 HP. Gain 3 Energy.',
    isUpgraded: true,
    effect: (state) => ({
      ...state,
      player: { ...state.player, hp: state.player.hp - 2, energy: state.player.energy + 3 }
    })
  },
  // Curses
  wound: {
    id: 'wound', name: 'Wound', cost: 'U', type: 'curse',
    description: 'Unplayable. Ethereal.',
    unplayable: true,
    effect: (state) => state
  },
  bond: {
    id: 'bond', name: 'Bond', cost: 'U', type: 'curse',
    description: 'Unplayable. Removed when your companion is dismissed.',
    unplayable: true,
    effect: (state) => state
  },
};

// Helper functions used by card effects
export function applyDamage(state, attackerSide, targetId, baseDamage) {
  const attacker = attackerSide === 'player' ? state.player : state.enemies.find(e => e.id === attackerSide);

  let damage = baseDamage;

  // Strength bonus
  if (attackerSide === 'player') {
    damage += (state.player.statuses?.strength || 0);
    if (state.player.statuses?.weak > 0) damage = Math.floor(damage * 0.75);
  } else {
    const enemyAttacker = state.enemies.find(e => e.id === attackerSide);
    if (enemyAttacker) {
      damage += (enemyAttacker.statuses?.strength || 0);
      damage += (enemyAttacker.statuses?.ritual_strength || 0);
      if (enemyAttacker.statuses?.weak > 0) damage = Math.floor(damage * 0.75);
    }
  }

  // Apply to enemy
  if (targetId !== 'player') {
    const enemyIdx = state.enemies.findIndex(e => e.id === targetId);
    if (enemyIdx === -1) return state;
    const enemy = state.enemies[enemyIdx];

    // Vulnerable bonus
    if (enemy.statuses?.vulnerable > 0) damage = Math.floor(damage * 1.5);

    const blocked = Math.min(enemy.block, damage);
    const hpDmg = damage - blocked;
    const newEnemy = {
      ...enemy,
      block: enemy.block - blocked,
      hp: enemy.hp - hpDmg
    };
    const newEnemies = [...state.enemies];
    newEnemies[enemyIdx] = newEnemy;
    return { ...state, enemies: newEnemies };
  } else {
    // Damage to player
    const playerEnemy = state.enemies.find(e => e.id === attackerSide);
    // Vulnerable on player
    if (state.player.statuses?.vulnerable > 0) damage = Math.floor(damage * 1.5);
    const blocked = Math.min(state.player.block, damage);
    const hpDmg = damage - blocked;
    return {
      ...state,
      player: {
        ...state.player,
        block: state.player.block - blocked,
        hp: state.player.hp - hpDmg
      }
    };
  }
}

export function gainBlock(state, target, amount) {
  if (target === 'player') {
    const dex = state.player.statuses?.dexterity || 0;
    return { ...state, player: { ...state.player, block: state.player.block + amount + dex } };
  }
  return state;
}

export function applyStatus(state, target, status, amount) {
  if (target === 'player') {
    const current = state.player.statuses?.[status] || 0;
    return {
      ...state,
      player: {
        ...state.player,
        statuses: { ...state.player.statuses, [status]: current + amount }
      }
    };
  }
  return state;
}

export function applyEnemyStatus(state, enemyId, status, amount) {
  const idx = state.enemies.findIndex(e => e.id === enemyId);
  if (idx === -1) return state;
  const enemy = state.enemies[idx];
  const current = enemy.statuses?.[status] || 0;
  const newEnemy = { ...enemy, statuses: { ...enemy.statuses, [status]: current + amount } };
  const newEnemies = [...state.enemies];
  newEnemies[idx] = newEnemy;
  return { ...state, enemies: newEnemies };
}

export function drawCards(state, count) {
  if (state.noMoreDraw) return state;
  let deck = [...state.drawPile];
  let discard = [...state.discardPile];
  let hand = [...state.hand];

  for (let i = 0; i < count; i++) {
    if (deck.length === 0) {
      if (discard.length === 0) break;
      deck = shuffle([...discard]);
      discard = [];
    }
    hand.push(deck.pop());
  }
  return { ...state, drawPile: deck, discardPile: discard, hand };
}

export function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Starting deck
export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'defend', 'defend', 'defend', 'defend',
  'bash'
];

// Enemies
export const ENEMY_TYPES = {
  cultist: {
    id: 'cultist', name: 'Cultist', maxHp: 48,
    intents: ['ritual', 'attack_13', 'attack_13', 'attack_13'],
    actions: {
      ritual: (state, enemyId) => applyEnemyStatus(state, enemyId, 'ritual_strength', 3),
      attack_13: (state, enemyId) => applyDamage(state, enemyId, 'player', 13),
    }
  },
  jaw_worm: {
    id: 'jaw_worm', name: 'Jaw Worm', maxHp: 42,
    intents: ['chomp', 'thrash', 'thrash', 'bellow'],
    actions: {
      chomp: (state, enemyId) => applyDamage(state, enemyId, 'player', 11),
      thrash: (state, enemyId) => {
        let s = applyDamage(state, enemyId, 'player', 7);
        return gainEnemyBlock(s, enemyId, 5);
      },
      bellow: (state, enemyId) => {
        let s = applyEnemyStrength(state, enemyId, 3);
        return gainEnemyBlock(s, enemyId, 6);
      }
    }
  },
  louse_red: {
    id: 'louse_red', name: 'Red Louse', maxHp: 12,
    intents: ['bite', 'bite', 'bite', 'grow'],
    actions: {
      bite: (state, enemyId) => applyDamage(state, enemyId, 'player', 5),
      grow: (state, enemyId) => applyEnemyStrength(state, enemyId, 3),
    }
  },
  louse_green: {
    id: 'louse_green', name: 'Green Louse', maxHp: 11,
    intents: ['bite', 'bite', 'spit_web', 'bite'],
    actions: {
      bite: (state, enemyId) => applyDamage(state, enemyId, 'player', 5),
      spit_web: (state, enemyId) => applyStatus(state, 'player', 'weak', 2),
    }
  },
  acid_slime_m: {
    id: 'acid_slime_m', name: 'Acid Slime (M)', maxHp: 65,
    intents: ['corrosive_spit', 'tackle', 'lick', 'tackle'],
    actions: {
      corrosive_spit: (state, enemyId) => {
        let s = applyDamage(state, enemyId, 'player', 7);
        return addCardToDiscard(s, 'wound');
      },
      tackle: (state, enemyId) => applyDamage(state, enemyId, 'player', 10),
      lick: (state, enemyId) => applyStatus(state, 'player', 'weak', 1),
    }
  },
  gremlin_nob: {
    id: 'gremlin_nob', name: 'Gremlin Nob', maxHp: 82,
    intents: ['nob_bellow', 'skull_bash', 'rush'],
    boss: true,
    actions: {
      nob_bellow: (state, enemyId) => applyEnemyStrength(state, enemyId, 3),
      skull_bash: (state, enemyId) => {
        let s = applyDamage(state, enemyId, 'player', 6);
        return applyStatus(s, 'player', 'vulnerable', 2);
      },
      rush: (state, enemyId) => applyDamage(state, enemyId, 'player', 14),
    }
  },
  lagavulin: {
    id: 'lagavulin', name: 'Lagavulin', maxHp: 112,
    intents: ['sleep', 'sleep', 'sleep', 'attack_18', 'siphon_soul'],
    boss: true,
    actions: {
      sleep: (state, enemyId) => gainEnemyBlock(state, enemyId, 8),
      attack_18: (state, enemyId) => applyDamage(state, enemyId, 'player', 18),
      siphon_soul: (state, enemyId) => {
        let s = applyStatus(state, 'player', 'strength', -1);
        return applyStatus(s, 'player', 'dexterity', -1);
      }
    }
  },
  the_guardian: {
    id: 'the_guardian', name: 'The Guardian', maxHp: 240,
    intents: ['charging_up', 'fierce_bash', 'vent_steam', 'whirlwind', 'defensive_mode'],
    boss: true,
    actions: {
      charging_up: (state, enemyId) => gainEnemyBlock(state, enemyId, 9),
      fierce_bash: (state, enemyId) => applyDamage(state, enemyId, 'player', 36),
      vent_steam: (state, enemyId) => {
        let s = applyStatus(state, 'player', 'vulnerable', 2);
        return applyStatus(s, 'player', 'weak', 2);
      },
      whirlwind: (state, enemyId) => {
        let s = state;
        for (let i = 0; i < 4; i++) s = applyDamage(s, enemyId, 'player', 5);
        return s;
      },
      defensive_mode: (state, enemyId) => gainEnemyBlock(state, enemyId, 30),
    }
  }
};

function gainEnemyBlock(state, enemyId, amount) {
  const idx = state.enemies.findIndex(e => e.id === enemyId);
  if (idx === -1) return state;
  const newEnemies = [...state.enemies];
  newEnemies[idx] = { ...newEnemies[idx], block: newEnemies[idx].block + amount };
  return { ...state, enemies: newEnemies };
}

function applyEnemyStrength(state, enemyId, amount) {
  const idx = state.enemies.findIndex(e => e.id === enemyId);
  if (idx === -1) return state;
  const current = state.enemies[idx].statuses?.strength || 0;
  const updated = [...state.enemies];
  updated[idx] = { ...updated[idx], statuses: { ...updated[idx].statuses, strength: current + amount } };
  return { ...state, enemies: updated };
}

function addCardToDiscard(state, cardId) {
  return { ...state, discardPile: [...state.discardPile, cardId] };
}

// Map nodes
export const NODE_TYPES = {
  MONSTER: 'monster',
  ELITE: 'elite',
  BOSS: 'boss',
  REST: 'rest',
  SHOP: 'shop',
  TREASURE: 'treasure',
  EVENT: 'event',
};

// Reward cards pool
export const REWARD_CARD_POOL = [
  'heavy_strike', 'twin_strike', 'cleave', 'whirlwind',
  'iron_wave', 'shrug_it_off', 'body_slam', 'entrench',
  'inflame', 'metallicize', 'berserk',
  'bash', 'pommel_strike', 'sword_boomerang', 'battle_trance', 'bloodletting'
];

// Relics
export const RELICS = {
  burning_blood: {
    id: 'burning_blood', name: 'Burning Blood',
    description: 'At end of combat, heal 6 HP.',
    trigger: 'combat_end',
    effect: (state) => ({ ...state, player: { ...state.player, hp: Math.min(state.player.maxHp, state.player.hp + 6) } })
  },
  vajra: {
    id: 'vajra', name: 'Vajra',
    description: 'At the start of each combat, gain 1 Strength.',
    trigger: 'combat_start',
    effect: (state) => applyStatus(state, 'player', 'strength', 1)
  },
  anchor: {
    id: 'anchor', name: 'Anchor',
    description: 'At the start of each combat, gain 10 Block.',
    trigger: 'combat_start',
    effect: (state) => gainBlock(state, 'player', 10)
  },
  bag_of_prep: {
    id: 'bag_of_prep', name: 'Bag of Preparation',
    description: 'At the start of each combat, draw 2 additional cards.',
    trigger: 'combat_start',
    effect: (state) => drawCards(state, 2)
  },
};

export const TAME_THRESHOLD = 0.25; // enemy must be at ≤25% HP to tame
export const MAX_COMPANIONS = 3;

// What each tamed companion does at the start of the player's turn
export const COMPANION_TYPES = {
  cultist: {
    name: 'Cultist', emoji: '🧙', maxHp: 20,
    actionLabel: '+1 Strength',
    action: (state) => applyStatus(state, 'player', 'strength', 1),
    upgradedActionLabel: '+2 Strength',
    upgradedAction: (state) => applyStatus(state, 'player', 'strength', 2),
  },
  jaw_worm: {
    name: 'Jaw Worm', emoji: '🪱', maxHp: 18,
    actionLabel: 'Deal 6 dmg',
    action: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyDamage(state, 'companion', t.id, 6);
    },
    upgradedActionLabel: 'Deal 10 dmg',
    upgradedAction: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyDamage(state, 'companion', t.id, 10);
    },
  },
  louse_red: {
    name: 'Red Louse', emoji: '🐛', maxHp: 8,
    actionLabel: 'Deal 5 dmg',
    action: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyDamage(state, 'companion', t.id, 5);
    },
    upgradedActionLabel: 'Deal 8 dmg',
    upgradedAction: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyDamage(state, 'companion', t.id, 8);
    },
  },
  louse_green: {
    name: 'Green Louse', emoji: '🐛', maxHp: 8,
    actionLabel: 'Apply 1 Weak',
    action: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyEnemyStatus(state, t.id, 'weak', 1);
    },
    upgradedActionLabel: 'Apply 2 Weak',
    upgradedAction: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyEnemyStatus(state, t.id, 'weak', 2);
    },
  },
  acid_slime_m: {
    name: 'Acid Slime', emoji: '🟢', maxHp: 30,
    actionLabel: 'Deal 4 dmg + 1 Weak',
    action: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      let s = applyDamage(state, 'companion', t.id, 4);
      return applyEnemyStatus(s, t.id, 'weak', 1);
    },
    upgradedActionLabel: 'Deal 7 dmg + 2 Weak',
    upgradedAction: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      let s = applyDamage(state, 'companion', t.id, 7);
      return applyEnemyStatus(s, t.id, 'weak', 2);
    },
  },
  gremlin_nob: {
    name: 'Gremlin Nob', emoji: '👺', maxHp: 35,
    actionLabel: 'Deal 10 dmg',
    action: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyDamage(state, 'companion', t.id, 10);
    },
    upgradedActionLabel: 'Deal 16 dmg',
    upgradedAction: (state) => {
      const alive = state.enemies.filter(e => e.hp > 0);
      if (!alive.length) return state;
      const t = alive[Math.floor(Math.random() * alive.length)];
      return applyDamage(state, 'companion', t.id, 16);
    },
  },
  lagavulin: {
    name: 'Lagavulin', emoji: '🗿', maxHp: 45,
    actionLabel: 'Grant 6 Block',
    action: (state) => gainBlock(state, 'player', 6),
    upgradedActionLabel: 'Grant 10 Block',
    upgradedAction: (state) => gainBlock(state, 'player', 10),
  },
};

// Pre-generate the enemy group for a node so it can be previewed on the map
// and used consistently when combat actually starts.
function previewEnemies(type) {
  const GROUPS = {
    [NODE_TYPES.MONSTER]: [
      [{ id: 'cultist',     name: 'Cultist',     hp: 48 }],
      [{ id: 'jaw_worm',    name: 'Jaw Worm',    hp: 42 }],
      [{ id: 'louse_red',   name: 'Red Louse',   hp: 12 },
       { id: 'louse_green', name: 'Green Louse', hp: 11 }],
      [{ id: 'louse_red',   name: 'Red Louse',   hp: 12 },
       { id: 'louse_red',   name: 'Red Louse',   hp: 12 }],
      [{ id: 'acid_slime_m', name: 'Acid Slime', hp: 65 }],
    ],
    [NODE_TYPES.ELITE]: [
      [{ id: 'gremlin_nob', name: 'Gremlin Nob', hp: 82  }],
      [{ id: 'lagavulin',   name: 'Lagavulin',   hp: 112 }],
    ],
    [NODE_TYPES.BOSS]: [
      [{ id: 'the_guardian', name: 'The Guardian', hp: 240 }],
    ],
  };
  const pool = GROUPS[type];
  if (!pool) return [];
  return pool[Math.floor(Math.random() * pool.length)];
}

// Map uses 7 columns (positions 0–6) spread across the width
export function generateMap() {
  const TOTAL_FLOORS = 15;
  const floors = [];

  for (let f = 0; f < TOTAL_FLOORS; f++) {
    const floorType = getFloorNodeType(f, TOTAL_FLOORS);

    let positions;
    if (f === 0) {
      // Three spread-out starting paths
      positions = [1, 3, 5];
    } else if (f === TOTAL_FLOORS - 1) {
      // Single boss node
      positions = [3];
    } else {
      const count = f <= 1 || f >= 13 ? 2 : 2 + Math.floor(Math.random() * 3); // 2–4
      positions = spreadPositions(count);
    }

    const row = positions.map(pos => {
      const type = pickNodeType(floorType, f);  // _floor unused but kept for signature clarity
      // Pre-generate encounter so the player can see it before committing
      const enemies = previewEnemies(type);
      return { id: `${f}-${pos}`, floor: f, pos, type, connections: [], enemies };
    });

    // If a floor has multiple nodes and they all rolled the same non-locked type,
    // re-roll one of them to guarantee at least some variety.
    if (floorType === NODE_TYPES.MONSTER && row.length >= 2) {
      const types = row.map(n => n.type);
      if (types.every(t => t === types[0])) {
        const idx = Math.floor(Math.random() * row.length);
        const reroll = pickNodeType(floorType, f, row[idx].type);
        row[idx] = { ...row[idx], type: reroll, enemies: previewEnemies(reroll) };
      }
    }

    floors.push(row);
  }

  // Connect each floor to the next, ensuring all nodes are reachable
  for (let f = 0; f < TOTAL_FLOORS - 1; f++) {
    connectFloors(floors[f], floors[f + 1]);
  }

  return floors;
}

// Weighted random type for a single node on a regular (non-locked) floor.
// `exclude` lets the variety-guarantee re-roll pick something different.
function pickNodeType(floorType, _floor, exclude = null) {
  // Locked floors: every node is the same type
  if (floorType !== NODE_TYPES.MONSTER) return floorType;

  // Regular floors: independent weighted draw per node
  const pool = [
    { type: NODE_TYPES.MONSTER, w: 50 },
    { type: NODE_TYPES.EVENT,   w: 25 },
    { type: NODE_TYPES.SHOP,    w: 15 },
    { type: NODE_TYPES.REST,    w: 10 },
  ].filter(e => e.type !== exclude);

  const total = pool.reduce((s, e) => s + e.w, 0);
  let r = Math.random() * total;
  for (const entry of pool) {
    r -= entry.w;
    if (r <= 0) return entry.type;
  }
  return pool[pool.length - 1].type;
}

function getFloorNodeType(floor, totalFloors) {
  if (floor === totalFloors - 1) return NODE_TYPES.BOSS;
  if (floor === 7)               return NODE_TYPES.TREASURE;
  if (floor === 3 || floor === 11) return NODE_TYPES.REST;
  if (floor === 6 || floor === 13) return NODE_TYPES.ELITE;
  return NODE_TYPES.MONSTER;
}

function spreadPositions(count) {
  // Evenly space `count` positions across columns 0–6 with slight jitter
  if (count === 1) return [3];
  const result = new Set();
  for (let i = 0; i < count; i++) {
    const base = Math.round(i * 6 / (count - 1));
    const jitter = Math.floor(Math.random() * 3) - 1; // -1, 0, +1
    const pos = Math.max(0, Math.min(6, base + jitter));
    result.add(pos);
  }
  // Fill back to count if jitter caused collisions
  for (let p = 0; p <= 6 && result.size < count; p++) result.add(p);
  return [...result].sort((a, b) => a - b);
}

function connectFloors(curr, next) {
  // Sort both floors by position so proportional mapping is non-crossing
  const c = [...curr].sort((a, b) => a.pos - b.pos);
  const n = [...next].sort((a, b) => a.pos - b.pos);

  for (let i = 0; i < c.length; i++) {
    // Proportional mapping: curr[0]→left side of next, curr[last]→right side
    // This guarantees primary connections never cross
    const t = c.length === 1 ? 0.5 : i / (c.length - 1);
    const targetIdx = Math.min(Math.round(t * (n.length - 1)), n.length - 1);

    c[i].connections.push(n[targetIdx].id);

    // Optional second connection to an adjacent next-node (~40% chance)
    if (Math.random() < 0.4 && n.length > 1) {
      const adjIdx = targetIdx + (Math.random() < 0.5 ? -1 : 1);
      if (adjIdx >= 0 && adjIdx < n.length && !c[i].connections.includes(n[adjIdx].id)) {
        c[i].connections.push(n[adjIdx].id);
      }
    }
  }

  // Guarantee every next-floor node has at least one parent (no orphans)
  for (const nextNode of n) {
    if (!c.some(node => node.connections.includes(nextNode.id))) {
      const closest = c.reduce((best, node) =>
        Math.abs(node.pos - nextNode.pos) < Math.abs(best.pos - nextNode.pos) ? node : best, c[0]);
      if (!closest.connections.includes(nextNode.id))
        closest.connections.push(nextNode.id);
    }
  }
}

export function getEnemiesForNode(nodeType, floor) {
  const isBoss = nodeType === NODE_TYPES.BOSS;
  const isElite = nodeType === NODE_TYPES.ELITE;

  if (isBoss) {
    const bosses = ['the_guardian'];
    return [createEnemy(bosses[0])];
  }

  if (isElite) {
    const elites = ['gremlin_nob', 'lagavulin'];
    return [createEnemy(elites[Math.floor(Math.random() * elites.length)])];
  }

  // Normal enemies
  const normalGroups = [
    ['cultist'],
    ['jaw_worm'],
    ['louse_red', 'louse_green'],
    ['louse_red', 'louse_red'],
    ['acid_slime_m'],
  ];
  const group = normalGroups[Math.floor(Math.random() * normalGroups.length)];
  return group.map(id => createEnemy(id));
}

export function createEnemy(typeId) {
  const template = ENEMY_TYPES[typeId];
  if (!template) return null;
  return {
    ...template,
    instanceId: `${typeId}_${Math.random().toString(36).substr(2, 6)}`,
    hp: template.maxHp,
    block: 0,
    statuses: {},
    intentIndex: 0,
    currentIntent: template.intents[0],
  };
}

export const SHOP_CARDS = () => {
  const pool = [...REWARD_CARD_POOL];
  const picked = [];
  for (let i = 0; i < 5; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push({ cardId: pool.splice(idx, 1)[0], cost: Math.floor(Math.random() * 50) + 50 });
  }
  return picked;
};

export const EVENTS = [
  {
    id: 'ancient_writing',
    title: 'Ancient Writing',
    description: 'You find strange runes carved into the wall. What do they mean?',
    options: [
      { text: 'Study the runes (Gain 1 relic card reward)', effect: (state) => ({ ...state, pendingReward: { type: 'relic' } }) },
      { text: 'Ignore it', effect: (state) => state }
    ]
  },
  {
    id: 'golden_idol',
    title: 'Golden Idol',
    description: 'A golden idol sits on a pedestal. Take it?',
    options: [
      { text: 'Take the idol (Gain 250 gold, gain Curse)', effect: (state) => {
        let s = { ...state, gold: state.gold + 250 };
        return addCardToDiscard(s, 'wound');
      }},
      { text: 'Leave it', effect: (state) => state }
    ]
  },
  {
    id: 'mushrooms',
    title: 'Mysterious Mushrooms',
    description: 'Strange mushrooms grow here. Eating them might be dangerous...',
    options: [
      { text: 'Eat them (Gain 12 HP or Lose 8 HP - 50/50)', effect: (state) => {
        const lucky = Math.random() < 0.5;
        return { ...state, player: { ...state.player, hp: lucky ? Math.min(state.player.maxHp, state.player.hp + 12) : state.player.hp - 8 } };
      }},
      { text: 'Leave them', effect: (state) => state }
    ]
  }
];
