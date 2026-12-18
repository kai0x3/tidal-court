// Lanterns of the Tidal Court — a complete original card duel vs the Keeper AI.
// Play a card by clicking it (cost = Tide). Creatures attack from the turn after
// they arrive (Rush: at once). Click a ready creature, then an enemy creature or
// the Keeper. Guard creatures must be attacked first. Reduce the Keeper to 0 Life.
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  let seed = parseInt(params.get('seed') || '7', 10) || 7;
  function rng() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const DECK_RECIPE = ['moth','crab','sprout','fox','owl','turtle','frog','eel','stag','cat','phoenix','golem','unicorn','dragon','bear','spark','wave','moon',
                       'moth','crab','fox','owl','turtle','eel','stag','cat','spark','moon','frog','sprout'];
  let uid = 1;
  function makeDeck() {
    return shuffle(DECK_RECIPE.map((id) => {
      const base = window.TIDAL_CARDS.find((c) => c.id === id);
      return Object.assign({}, base, { uid: uid++, maxHp: base.hp, ready: false });
    }));
  }

  const S = {
    screen: 'title', difficulty: 'Standard', turn: 1, busy: false,
    you: null, foe: null, selected: null, log: '', score: 0, kills: 0, played: 0,
  };
  function newSide(life) {
    return { life, maxLife: life, deck: makeDeck(), hand: [], board: [], tide: 0, maxTide: 0, fatigue: 0 };
  }
  function draw(side, n) {
    for (let i = 0; i < n; i++) {
      if (side.deck.length === 0) { side.fatigue++; side.life -= side.fatigue; }
      else if (side.hand.length < 8) side.hand.push(side.deck.pop());
      else side.deck.pop();
    }
  }
  function startGame() {
    const foeLife = S.difficulty === 'Casual' ? 24 : S.difficulty === 'Master' ? 36 : 30;
    S.you = newSide(30); S.foe = newSide(foeLife);
    S.turn = 1; S.score = 0; S.kills = 0; S.played = 0; S.selected = null; S.busy = false;
    draw(S.you, 5); draw(S.foe, S.difficulty === 'Master' ? 6 : 5);
    beginTurn(S.you, true);
    S.log = 'Your turn — click a glowing card to play it. Tide pays its cost.';
    S.screen = 'battle'; render();
  }
  function beginTurn(side, first) {
    side.maxTide = Math.min(8, side.maxTide + 1);
    side.tide = side.maxTide;
    side.board.forEach((c) => { c.ready = true; });
    if (!first) draw(side, 1);
  }

  function playCard(side, card, isYou) {
    side.tide -= card.cost;
    side.hand = side.hand.filter((c) => c.uid !== card.uid);
    if (isYou) { S.played++; S.score += card.cost * 10; }
    if (card.trait === 'Spell') { castSpell(side, card, isYou); return; }
    card.ready = card.trait === 'Rush';
    if (card.trait === 'Bloom') { card.hp += 1; card.maxHp += 1; }
    side.board.push(card);
    if (card.trait === 'Draw') draw(side, 1);
    if (card.trait === 'Heal') side.life = Math.min(side.maxLife, side.life + 3);
    if (isYou) window.TidalAudio.play('play');
  }
  function castSpell(side, card, isYou) {
    const other = isYou ? S.foe : S.you;
    if (card.id === 'spark') other.life -= 2;
    if (card.id === 'wave') other.board.forEach((c) => { c.hp -= 3; });
    if (card.id === 'moon') { side.life = Math.min(side.maxLife, side.life + 6); draw(side, 1); }
    cleanup();
    if (isYou) { S.score += 25; window.TidalAudio.play('spell'); }
  }
  function cleanup() {
    [S.you, S.foe].forEach((side, i) => {
      const dead = side.board.filter((c) => c.hp <= 0);
      if (i === 1) { S.kills += dead.length; S.score += dead.length * 50; }
      side.board = side.board.filter((c) => c.hp > 0);
    });
  }
  function attack(attacker, target, isYou) {
    attacker.ready = false;
    if (target === 'hero') {
      (isYou ? S.foe : S.you).life -= attacker.atk;
      if (isYou) S.score += attacker.atk * 15;
    } else {
      target.hp -= attacker.atk;
      attacker.hp -= target.atk;
    }
    cleanup();
    window.TidalAudio.play('attack');
  }
  function checkEnd() {
    if (S.foe.life <= 0) { S.score += Math.max(0, S.you.life) * 20 + 300; S.screen = 'win'; window.TidalAudio.play('win'); render(); return true; }
    if (S.you.life <= 0) { S.screen = 'loss'; window.TidalAudio.play('lose'); render(); return true; }
    return false;
  }

  // ---------- Keeper AI ----------
  function aiTurn() {
    S.busy = true; render();
    const foe = S.foe;
    beginTurn(foe, false);
    S.log = 'The Keeper is thinking…'; render();
    setTimeout(() => {
      // Play the most expensive affordable cards first; hold the Wave for value.
      let guard = 0;
      while (guard++ < 8) {
        const affordable = foe.hand.filter((c) => c.cost <= foe.tide && foe.board.length < 5)
          .filter((c) => c.id !== 'wave' || S.you.board.length >= 2)
          .sort((a, b) => b.cost - a.cost);
        if (!affordable.length) break;
        const card = affordable[0];
        playCard(foe, card, false);
        S.log = 'The Keeper plays ' + card.name + '.';
        if (checkEnd()) return;
      }
      render();
      setTimeout(() => {
        // Attack: clear Guards, trade up when profitable, otherwise go for Life.
        foe.board.filter((c) => c.ready).forEach((atk) => {
          if (S.you.life <= 0) return;
          const guards = S.you.board.filter((c) => c.trait === 'Guard');
          let target = null;
          if (guards.length) target = guards.sort((a, b) => a.hp - b.hp)[0];
          else {
            const killable = S.you.board.filter((c) => c.hp <= atk.atk && c.atk >= 3).sort((a, b) => b.atk - a.atk)[0];
            target = killable || 'hero';
          }
          attack(atk, target, false);
          S.log = target === 'hero'
            ? atk.name + ' strikes you for ' + atk.atk + '!'
            : atk.name + ' attacks your ' + target.name + '.';
        });
        if (checkEnd()) return;
        S.turn++;
        beginTurn(S.you, false);
        S.busy = false;
        S.log = 'Turn ' + S.turn + ' — your Tide refills. Click a card, or a ready creature to attack.';
        window.TidalAudio.play('draw');
        render();
      }, 650);
    }, 650);
  }

  // ---------- Rendering ----------
  function cardHTML(c, cls) {
    const suit = window.TIDAL_SUIT_ICON[c.suit] + ' ' + c.suit;
    const stats = c.trait === 'Spell' ? '' :
      '<div class="stats"><span class="atk" title="Attack">⚔' + c.atk + '</span>' +
      '<span class="hp' + (c.hp < c.maxHp ? ' hurt' : '') + '" title="Health">♥' + c.hp + '</span></div>';
    return '<div class="card ' + c.suit + ' ' + (cls || '') + '" data-uid="' + c.uid + '">' +
      '<span class="cost" title="Tide cost">' + c.cost + '</span>' +
      '<div class="name">' + c.name + '</div>' +
      '<div class="art">' + c.art + '</div>' +
      '<div class="suit">' + suit + (c.trait ? ' · ' + c.trait : '') + '</div>' +
      '<div class="text">' + c.text + '</div>' + stats + '</div>';
  }
  function heroHTML(side, face, who, sub, isFoe) {
    return '<div class="hero"' + (isFoe ? ' id="foe-hero" title="Click to attack the Keeper"' : '') + '>' +
      '<span class="face">' + face + '</span><span><div class="who">' + who + '</div><div class="sub">' + sub + '</div></span>' +
      '<span class="life">♥ ' + Math.max(0, side.life) + ' <small>Life</small></span></div>';
  }
  function render() {
    $('#screen-title').classList.toggle('hidden', S.screen !== 'title');
    $('#screen-battle').classList.toggle('hidden', S.screen !== 'battle');
    $('#screen-win').classList.toggle('hidden', S.screen !== 'win' && S.screen !== 'loss');
    if (S.screen === 'title') { renderTitle(); return; }
    if (S.screen === 'win' || S.screen === 'loss') { renderEnd(); return; }
    const you = S.you, foe = S.foe;
    $('#foe-row').innerHTML =
      heroHTML(foe, '🦑', 'The Keeper', 'Deck ' + foe.deck.length + ' · Hand ' + foe.hand.length + ' · Tide ' + foe.tide + '/' + foe.maxTide, true) +
      '<span class="score">★ Score ' + S.score + '</span>' +
      '<span><button class="icon-btn" id="mute-btn">' + (window.TidalAudio.muted ? '🔇 Sound off' : '🔊 Sound on') + '</button> ' +
      '<button class="icon-btn" id="quit-btn">↩ Title</button></span>';
    $('#opp-hand').innerHTML = foe.hand.map(() => '<div class="card back">☾</div>').join('');
    $('#foe-board').innerHTML = foe.board.length
      ? foe.board.map((c) => cardHTML(c, 'small' + (S.selected ? ' targetable' : '') + (c.ready ? '' : ' exhausted'))).join('')
      : '<span class="empty">The Keeper\'s shore is empty — strike while you can!</span>';
    $('#you-board').innerHTML = you.board.length
      ? you.board.map((c) => cardHTML(c, 'small' + (c.ready && !S.busy ? ' ready' : ' exhausted') + (S.selected === c.uid ? ' selected' : ''))).join('')
      : '<span class="empty">Your shore — play creatures from your hand below.</span>';
    $('#log').textContent = S.log;
    $('#end-turn').disabled = S.busy;
    $('#you-row').innerHTML =
      heroHTML(you, '🧭', 'You, Lantern Keeper', 'Deck ' + you.deck.length + ' cards', false) +
      '<span class="tide">≈ Tide ' + you.tide + ' / ' + you.maxTide + ' &nbsp;·&nbsp; Turn ' + S.turn + '</span>';
    $('#hand').innerHTML = you.hand.map((c) =>
      cardHTML(c, (!S.busy && c.cost <= you.tide && (c.trait === 'Spell' || you.board.length < 5)) ? 'playable' : 'exhausted')).join('');
    bindBattle();
  }
  function renderTitle() {
    const fanIds = ['dragon', 'unicorn', 'fox', 'owl', 'turtle'];
    $('#fan').innerHTML = fanIds.map((id, i) => {
      const c = Object.assign({}, window.TIDAL_CARDS.find((x) => x.id === id), { uid: 9000 + i, maxHp: 99 });
      c.hp = c.hp || 5;
      return cardHTML(c, '').replace('class="card', 'style="--r:' + ((i - 2) * 5) + 'deg" class="card');
    }).join('');
    document.querySelectorAll('.diff button').forEach((b) =>
      b.classList.toggle('on', b.dataset.diff === S.difficulty));
  }
  function renderEnd() {
    const win = S.screen === 'win';
    $('#end-art').textContent = win ? '🏮' : '🦑';
    $('#end-title').textContent = win ? 'The Lanterns Are Lit!' : 'The Tide Takes the Shore…';
    $('#end-line').textContent = win
      ? 'You defeated the Keeper in ' + S.turn + ' turns. The Tidal Court glows again.'
      : 'The Keeper keeps the lanterns — this time. Shuffle up and try a new tide.';
    $('#end-stats').innerHTML =
      '<div class="stat"><div class="v">' + S.score + '</div><div class="k">Final score</div></div>' +
      '<div class="stat"><div class="v">' + S.turn + '</div><div class="k">Turns</div></div>' +
      '<div class="stat"><div class="v">' + S.kills + '</div><div class="k">Creatures felled</div></div>' +
      '<div class="stat"><div class="v">' + Math.max(0, S.you.life) + ' ♥</div><div class="k">Your Life left</div></div>';
  }

  function bindBattle() {
    const mute = $('#mute-btn'), quit = $('#quit-btn');
    if (mute) mute.onclick = () => { window.TidalAudio.toggleMute(); render(); };
    if (quit) quit.onclick = () => { S.screen = 'title'; render(); };
    document.querySelectorAll('#hand .card.playable').forEach((el) => {
      el.onclick = () => {
        const card = S.you.hand.find((c) => c.uid === +el.dataset.uid);
        if (!card || S.busy) return;
        playCard(S.you, card, true);
        S.log = card.trait === 'Spell' ? 'You cast ' + card.name + '!' : 'You play ' + card.name + (card.trait === 'Rush' ? ' — it can attack now!' : '.');
        if (!checkEnd()) render();
      };
    });
    document.querySelectorAll('#you-board .card.ready').forEach((el) => {
      el.onclick = () => {
        S.selected = S.selected === +el.dataset.uid ? null : +el.dataset.uid;
        S.log = S.selected ? 'Now click an enemy creature — or the Keeper — to attack.' : 'Attack cancelled.';
        window.TidalAudio.play('click'); render();
      };
    });
    if (S.selected) {
      document.querySelectorAll('#foe-board .card').forEach((el) => {
        el.onclick = () => doAttack(S.foe.board.find((c) => c.uid === +el.dataset.uid));
      });
      const hero = $('#foe-hero');
      if (hero) { hero.style.cursor = 'crosshair'; hero.onclick = () => doAttack('hero'); }
    }
  }
  function doAttack(target) {
    const attacker = S.you.board.find((c) => c.uid === S.selected);
    if (!attacker || !target) return;
    const guards = S.foe.board.filter((c) => c.trait === 'Guard');
    if (guards.length && (target === 'hero' || target.trait !== 'Guard')) {
      S.log = 'A Guard blocks the way — attack ' + guards[0].name + ' first!';
      render(); return;
    }
    attack(attacker, target, true);
    S.log = target === 'hero'
      ? attacker.name + ' strikes the Keeper for ' + attacker.atk + '!'
      : attacker.name + ' battles ' + target.name + '.';
    S.selected = null;
    if (!checkEnd()) render();
  }

  // ---------- Wire up ----------
  $('#play-btn').onclick = () => { window.TidalAudio.play('click'); startGame(); };
  $('#how-btn').onclick = () => { $('#howto').classList.toggle('hidden'); };
  document.querySelectorAll('.diff button').forEach((b) => {
    b.onclick = () => { S.difficulty = b.dataset.diff; render(); };
  });
  $('#end-turn').onclick = () => {
    if (S.busy || S.screen !== 'battle') return;
    S.selected = null; S.log = 'You end your turn.'; aiTurn();
  };
  $('#again-btn').onclick = () => startGame();
  $('#title-btn').onclick = () => { S.screen = 'title'; render(); };
  document.addEventListener('keydown', (e) => {
    if (S.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) startGame();
    else if (S.screen === 'battle' && (e.key === 'e' || e.key === 'E' || e.key === 'Enter')) $('#end-turn').click();
    else if ((S.screen === 'win' || S.screen === 'loss') && e.key === 'Enter') startGame();
    else if (e.key === 'm' || e.key === 'M') { window.TidalAudio.toggleMute(); render(); }
    else if (e.key >= '1' && e.key <= '8' && S.screen === 'battle' && !S.busy) {
      const card = S.you.hand[+e.key - 1];
      if (card && card.cost <= S.you.tide && (card.trait === 'Spell' || S.you.board.length < 5)) {
        playCard(S.you, card, true);
        S.log = 'You play ' + card.name + '.';
        if (!checkEnd()) render();
      }
    }
  });

  // ---------- Screenshot / demo states (?shot=title|battle|win|loss) ----------
  function shotState(kind) {
    startGame();
    const pick = (id) => Object.assign({}, window.TIDAL_CARDS.find((c) => c.id === id), { uid: uid++ });
    if (kind === 'battle') {
      S.turn = 6; S.score = 640; S.kills = 3; S.played = 7;
      S.you.life = 24; S.foe.life = 19;
      S.you.maxTide = 6; S.you.tide = 4; S.foe.maxTide = 5; S.foe.tide = 1;
      S.you.board = [Object.assign(pick('turtle'), { hp: 4, maxHp: 5, ready: false }),
                     Object.assign(pick('fox'), { hp: 2, maxHp: 2, ready: true }),
                     Object.assign(pick('owl'), { hp: 3, maxHp: 3, ready: true })];
      S.foe.board = [Object.assign(pick('golem'), { hp: 5, maxHp: 7, ready: false }),
                     Object.assign(pick('eel'), { hp: 2, maxHp: 2, ready: false })];
      S.you.hand = [pick('dragon'), pick('spark'), pick('cat'), pick('moon'), pick('moth')];
      S.you.hand.forEach((c) => { c.maxHp = c.hp; });
      S.foe.hand = [pick('bear'), pick('wave'), pick('stag'), pick('crab')];
      S.log = 'Turn 6 — Ember Fox and Tidewatch Owl are ready. Click one, then strike the Keeper!';
      S.screen = 'battle';
    } else if (kind === 'win') {
      S.turn = 9; S.score = 1480; S.kills = 8; S.you.life = 17; S.foe.life = 0; S.screen = 'win';
    } else if (kind === 'loss') {
      S.turn = 11; S.score = 720; S.kills = 5; S.you.life = 0; S.foe.life = 8; S.screen = 'loss';
    } else { S.screen = 'title'; }
    render();
  }
  const shot = params.get('shot');
  if (shot) shotState(shot); else render();
  window.__tidal = { S, startGame, playCard, attack, shotState };
})();
