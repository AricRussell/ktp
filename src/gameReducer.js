import {
  ALL_CARDS, STARTER_DECK, shuffle, drawCards, applyDamage, gainBlock,
  applyStatus, applyEnemyStatus, RELICS, REWARD_CARD_POOL, getEnemiesForNode,
  generateMap, NODE_TYPES, SHOP_CARDS, EVENTS, createEnemy, ENEMY_TYPES,
  COMPANION_TYPES, TAME_THRESHOLD, MAX_COMPANIONS
} from './gameData';

export const PHASES = {
  MAP: 'map',
  COMBAT: 'combat',
  REWARD: 'reward',
  SHOP: 'shop',
  REST: 'rest',
  EVENT: 'event',
  GAME_OVER: 'game_over',
  VICTORY: 'victory',
};

export function createInitialState() {
  const deck = shuffle([...STARTER_DECK]);
  return {
    phase: PHASES.MAP,
    floor: 0,
    map: generateMap(),
    player: {
      hp: 80,
      maxHp: 80,
      block: 0,
      energy: 3,
      maxEnergy: 3,
      statuses: {},
      relics: ['burning_blood'],
    },
    deck: [...STARTER_DECK],
    hand: [],
    drawPile: deck,
    discardPile: [],
    exhaustPile: [],
    enemies: [],
    companions: [],
    gold: 99,
    turn: 0,
    currentNode: null,
    pendingReward: null,
    combatLog: [],
    noMoreDraw: false,
    shopItems: null,
    currentEvent: null,
    visitedNodes: new Set(),
  };
}

function addLog(state, message) {
  return { ...state, combatLog: [...state.combatLog.slice(-20), message] };
}

function triggerRelics(state, trigger) {
  let s = state;
  (s.player.relics || []).forEach(relicId => {
    const relic = RELICS[relicId];
    if (relic && relic.trigger === trigger) {
      s = relic.effect(s);
    }
  });
  return s;
}

function startCombat(state, enemies) {
  const deck = shuffle([...state.deck]);
  let s = {
    ...state,
    phase: PHASES.COMBAT,
    enemies: enemies.map(e => ({ ...e, id: e.instanceId })),
    hand: [],
    drawPile: deck,
    discardPile: [],
    player: { ...state.player, block: 0, energy: state.player.maxEnergy, statuses: {} },
    turn: 1,
    combatLog: ['Combat started!'],
    noMoreDraw: false,
  };

  // Trigger combat start relics
  s = triggerRelics(s, 'combat_start');

  // Draw starting hand
  s = drawCards(s, 5);
  return s;
}

function endCombat(state) {
  let s = { ...state };

  // Trigger combat end relics
  s = triggerRelics(s, 'combat_end');

  // Generate rewards
  const rewardCards = [];
  const pool = [...REWARD_CARD_POOL];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    rewardCards.push(pool.splice(idx, 1)[0]);
  }

  const isElite = state.currentNode?.type === NODE_TYPES.ELITE;
  const isBoss = state.currentNode?.type === NODE_TYPES.BOSS;
  const goldReward = isBoss ? 100 : isElite ? 50 : Math.floor(Math.random() * 15) + 10;

  s = {
    ...s,
    phase: PHASES.REWARD,
    pendingReward: {
      type: 'combat',
      cards: rewardCards,
      gold: goldReward,
      relic: isElite || isBoss ? getRandomRelic(s) : null,
      taken: { card: false, gold: false, relic: false }
    }
  };

  return s;
}

function getRandomRelic(state) {
  const owned = state.player.relics || [];
  const available = Object.keys(RELICS).filter(r => !owned.includes(r));
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}

function findEnemyType(enemyId) {
  for (const [typeId, type] of Object.entries(ENEMY_TYPES)) {
    if (enemyId.startsWith(typeId)) return { typeId, type };
  }
  return null;
}

function damageCompanion(state, companionId, damage) {
  const idx = state.companions.findIndex(c => c.id === companionId);
  if (idx === -1) return state;
  const companion = state.companions[idx];
  const newHp = Math.max(0, companion.hp - damage);
  const updated = [...state.companions];
  updated[idx] = { ...companion, hp: newHp };
  let s = { ...state, companions: updated };
  if (newHp <= 0) {
    s = addLog(s, `${companion.name} has fallen! You lose 8 max HP.`);
    s = { ...s, companions: updated.filter(c => c.id !== companionId) };
    const newMaxHp = s.player.maxHp - 8;
    s = { ...s, player: { ...s.player, maxHp: newMaxHp, hp: Math.min(s.player.hp, newMaxHp) } };
  }
  return s;
}

function processEnemyTurn(state) {
  let s = { ...state };

  // Take snapshot of enemies at start of turn
  const enemySnapshot = [...s.enemies];

  enemySnapshot.forEach(snapshotEnemy => {
    // Re-find the enemy in current state
    const enemy = s.enemies.find(e => e.id === snapshotEnemy.id);
    if (!enemy || enemy.hp <= 0) return;

    const intent = enemy.currentIntent;
    const found = findEnemyType(enemy.id);
    if (!found) return;

    const { typeId, type } = found;

    if (type.actions[intent]) {
      const hpBefore = s.player.hp;
      s = type.actions[intent](s, enemy.id);
      s = addLog(s, `${enemy.name} used ${intent}`);

      // Redirect HP damage to a companion if any are alive
      const hpLost = hpBefore - s.player.hp;
      const aliveCompanions = (s.companions || []).filter(c => c.hp > 0);
      if (hpLost > 0 && aliveCompanions.length > 0) {
        const target = aliveCompanions[Math.floor(Math.random() * aliveCompanions.length)];
        s = { ...s, player: { ...s.player, hp: s.player.hp + hpLost } };
        s = damageCompanion(s, target.id, hpLost);
        s = addLog(s, `${target.name} absorbed ${hpLost} damage!`);
      }
    }

    // Advance intent
    const nextIdx = (enemy.intentIndex + 1) % type.intents.length;
    const enemyIdx = s.enemies.findIndex(e => e.id === enemy.id);
    if (enemyIdx !== -1) {
      const updatedEnemies = [...s.enemies];
      updatedEnemies[enemyIdx] = {
        ...updatedEnemies[enemyIdx],
        intentIndex: nextIdx,
        currentIntent: type.intents[nextIdx]
      };
      s = { ...s, enemies: updatedEnemies };
    }
  });

  return s;
}

function startPlayerTurn(state) {
  let s = {
    ...state,
    player: {
      ...state.player,
      energy: state.player.maxEnergy,
      block: 0, // Block resets each turn
    },
    enemies: state.enemies.map(e => ({ ...e, block: 0 })), // Enemy block resets too
    noMoreDraw: false,
    turn: state.turn + 1,
  };

  // Process companion actions
  (s.companions || []).forEach(companion => {
    const ct = COMPANION_TYPES[companion.typeId];
    if (ct) {
      s = companion.upgraded ? ct.upgradedAction(s) : ct.action(s);
      const label = companion.upgraded ? ct.upgradedActionLabel : ct.actionLabel;
      s = addLog(s, `${companion.name} used ${label}`);
    }
  });

  // If companions killed all enemies, end combat immediately
  if (s.enemies.every(e => e.hp <= 0)) {
    return endCombat(s);
  }

  // Berserk energy bonus
  if (s.player.statuses?.berserk > 0) {
    s = { ...s, player: { ...s.player, energy: s.player.energy + s.player.statuses.berserk } };
  }

  // Metallicize block
  if (s.player.statuses?.metallicize > 0) {
    s = gainBlock(s, 'player', s.player.statuses.metallicize);
  }

  // Tick down debuffs
  const statuses = { ...s.player.statuses };
  ['vulnerable', 'weak', 'poison'].forEach(status => {
    if (statuses[status] > 0) statuses[status]--;
  });
  s = { ...s, player: { ...s.player, statuses } };

  // Tick enemy statuses
  s = { ...s, enemies: s.enemies.map(e => {
    const eStatuses = { ...e.statuses };
    ['vulnerable', 'weak'].forEach(st => {
      if (eStatuses[st] > 0) eStatuses[st]--;
    });
    return { ...e, statuses: eStatuses };
  })};

  // Draw cards
  s = drawCards(s, 5);

  return addLog(s, `--- Turn ${s.turn} ---`);
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'SELECT_NODE': {
      const node = action.node;
      if (state.visitedNodes.has(node.id)) return state;

      const newVisited = new Set(state.visitedNodes);
      newVisited.add(node.id);

      let s = { ...state, currentNode: node, visitedNodes: newVisited, floor: node.floor };

      if (node.type === NODE_TYPES.MONSTER || node.type === NODE_TYPES.ELITE || node.type === NODE_TYPES.BOSS) {
        // Use pre-generated enemies from the map node (consistent with what the player previewed)
        const enemies = (node.enemies?.length > 0)
          ? node.enemies.map(e => createEnemy(e.id)).filter(Boolean)
          : getEnemiesForNode(node.type, node.floor);
        return startCombat(s, enemies);
      }

      if (node.type === NODE_TYPES.REST) {
        return { ...s, phase: PHASES.REST };
      }

      if (node.type === NODE_TYPES.SHOP) {
        return { ...s, phase: PHASES.SHOP, shopItems: SHOP_CARDS() };
      }

      if (node.type === NODE_TYPES.TREASURE) {
        const relicId = getRandomRelic(s);
        return {
          ...s,
          phase: PHASES.REWARD,
          pendingReward: {
            type: 'treasure',
            relic: relicId,
            gold: 50,
            taken: { relic: false, gold: false }
          }
        };
      }

      if (node.type === NODE_TYPES.EVENT) {
        const event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
        return { ...s, phase: PHASES.EVENT, currentEvent: event };
      }

      return s;
    }

    case 'PLAY_CARD': {
      const { cardId, targetId, xValue } = action;
      const cardDef = ALL_CARDS[cardId];
      if (!cardDef) return state;
      if (cardDef.unplayable) return state;

      const cost = cardDef.cost === 'X' ? (xValue ?? state.player.energy) : cardDef.cost;
      if (typeof cost === 'number' && state.player.energy < cost) return state;
      if (!state.hand.includes(cardId)) return state;

      // Determine targets
      const aliveEnemies = state.enemies.filter(e => e.hp > 0);
      let targets;
      if (cardDef.targetAll) {
        targets = aliveEnemies.map(e => e.id);
      } else {
        targets = targetId ? [targetId] : aliveEnemies.length > 0 ? [aliveEnemies[0].id] : [];
      }

      // Remove first occurrence of cardId from hand
      const handCopy = [...state.hand];
      const cardIdx = handCopy.indexOf(cardId);
      if (cardIdx !== -1) handCopy.splice(cardIdx, 1);

      let s = {
        ...state,
        player: {
          ...state.player,
          energy: cardDef.cost === 'X' ? 0 : state.player.energy - cost
        },
        hand: handCopy,
      };

      // Apply effect
      s = cardDef.effect(s, targets, cardDef.cost === 'X' ? state.player.energy : undefined);
      s = addLog(s, `You played ${cardDef.name}`);

      // Move to discard (unless exhaust)
      if (!cardDef.exhaust) {
        s = { ...s, discardPile: [...s.discardPile, cardId] };
      } else {
        s = { ...s, exhaustPile: [...s.exhaustPile, cardId] };
      }

      // Check if all enemies dead
      const alive = s.enemies.filter(e => e.hp > 0);
      if (alive.length === 0) {
        s = addLog(s, 'Victory!');
        if (state.currentNode?.type === NODE_TYPES.BOSS) {
          return { ...s, phase: PHASES.VICTORY };
        }
        return endCombat(s);
      }

      return s;
    }

    case 'TAME_ENEMY': {
      const { enemyId } = action;
      if ((state.companions || []).length >= MAX_COMPANIONS) return state;
      const enemy = state.enemies.find(e => e.id === enemyId);
      if (!enemy || enemy.hp <= 0) return state;
      if (enemy.hp / enemy.maxHp > TAME_THRESHOLD) return state;

      // Find the companion type for this enemy
      let typeId = null;
      for (const key of Object.keys(COMPANION_TYPES)) {
        if (enemyId.startsWith(key)) { typeId = key; break; }
      }
      if (!typeId) return state;

      const ct = COMPANION_TYPES[typeId];
      const newCompanion = { typeId, name: enemy.name, id: `companion_${Date.now()}`, hp: ct.maxHp, maxHp: ct.maxHp };
      const newEnemies = state.enemies.filter(e => e.id !== enemyId);
      let s = {
        ...state,
        enemies: newEnemies,
        companions: [...(state.companions || []), newCompanion],
        deck: [...state.deck, 'bond'],
      };
      s = addLog(s, `You tamed ${enemy.name}! A Bond card was added to your deck.`);

      // Check if all enemies are gone — no rewards for taming
      const alive = s.enemies.filter(e => e.hp > 0);
      if (alive.length === 0) {
        s = addLog(s, 'Victory! (No rewards — enemy was tamed)');
        return { ...s, phase: PHASES.MAP };
      }
      return s;
    }

    case 'DISMISS_COMPANION': {
      const { companionId } = action;
      const deckCopy = [...state.deck];
      const bondIdx = deckCopy.indexOf('bond');
      if (bondIdx !== -1) deckCopy.splice(bondIdx, 1);
      return {
        ...state,
        companions: (state.companions || []).filter(c => c.id !== companionId),
        deck: deckCopy,
      };
    }

    case 'END_TURN': {
      // Move hand to discard
      let s = {
        ...state,
        discardPile: [...state.discardPile, ...state.hand],
        hand: [],
      };

      // Process enemy turn
      s = processEnemyTurn(s);

      // Check player death
      if (s.player.hp <= 0) {
        return { ...s, phase: PHASES.GAME_OVER };
      }

      // Start next player turn
      s = startPlayerTurn(s);
      return s;
    }

    case 'TAKE_REWARD_CARD': {
      const { cardId } = action;
      const reward = state.pendingReward;
      if (!reward || reward.taken.card) return state;
      return {
        ...state,
        deck: [...state.deck, cardId],
        pendingReward: { ...reward, taken: { ...reward.taken, card: true } }
      };
    }

    case 'TAKE_REWARD_GOLD': {
      const reward = state.pendingReward;
      if (!reward || reward.taken.gold) return state;
      return {
        ...state,
        gold: state.gold + reward.gold,
        pendingReward: { ...reward, taken: { ...reward.taken, gold: true } }
      };
    }

    case 'TAKE_REWARD_RELIC': {
      const reward = state.pendingReward;
      if (!reward || !reward.relic || reward.taken.relic) return state;
      return {
        ...state,
        player: { ...state.player, relics: [...(state.player.relics || []), reward.relic] },
        pendingReward: { ...reward, taken: { ...reward.taken, relic: true } }
      };
    }

    case 'SKIP_REWARD_CARD': {
      const reward = state.pendingReward;
      if (!reward) return state;
      return {
        ...state,
        pendingReward: { ...reward, taken: { ...reward.taken, card: true } }
      };
    }

    case 'LEAVE_REWARD': {
      return { ...state, phase: PHASES.MAP, pendingReward: null };
    }

    case 'BUY_CARD': {
      const { cardId, cost } = action;
      if (state.gold < cost) return state;
      return {
        ...state,
        gold: state.gold - cost,
        deck: [...state.deck, cardId],
        shopItems: state.shopItems.filter(i => i.cardId !== cardId)
      };
    }

    case 'LEAVE_SHOP': {
      return { ...state, phase: PHASES.MAP };
    }

    case 'REST_HEAL': {
      const healAmount = Math.floor(state.player.maxHp * 0.3);
      return {
        ...state,
        player: { ...state.player, hp: Math.min(state.player.maxHp, state.player.hp + healAmount) },
        phase: PHASES.MAP
      };
    }

    case 'LEAVE_REST': {
      return { ...state, phase: PHASES.MAP };
    }

    case 'REST_SMITH': {
      return state; // kept for backward compat — RestView handles smithing locally
    }

    case 'UPGRADE_CARD': {
      const { cardId } = action;
      const cardDef = ALL_CARDS[cardId];
      if (!cardDef?.upgradedId) return state;
      // Replace the first occurrence in the deck
      const deckCopy = [...state.deck];
      const idx = deckCopy.indexOf(cardId);
      if (idx === -1) return state;
      deckCopy[idx] = cardDef.upgradedId;
      return { ...state, deck: deckCopy, phase: PHASES.MAP };
    }

    case 'UPGRADE_COMPANION': {
      const { companionId } = action;
      const companions = (state.companions || []).map(c =>
        c.id === companionId ? { ...c, upgraded: true } : c
      );
      return { ...state, companions, phase: PHASES.MAP };
    }

    case 'EVENT_CHOICE': {
      const { optionIndex } = action;
      const event = state.currentEvent;
      if (!event) return state;
      const option = event.options[optionIndex];
      let s = { ...option.effect(state), currentEvent: null };

      // If the effect queued a reward, fill in missing fields and show reward screen
      if (s.pendingReward) {
        if (s.pendingReward.type === 'relic' && !s.pendingReward.relic) {
          s = { ...s, pendingReward: { ...s.pendingReward, relic: getRandomRelic(s), taken: { relic: false } } };
        }
        return { ...s, phase: PHASES.REWARD };
      }

      return { ...s, phase: PHASES.MAP };
    }

    case 'RESTART': {
      return createInitialState();
    }

    default:
      return state;
  }
}
