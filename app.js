const $ = (id) => document.getElementById(id);

let playerCount = 4;
let players = [];
let dealerIndex = 0;
let roundNumber = 1;
let markedCount = 1;
let rolls = [];
let currentRoll = null;
let pickingOrder = [];
let pickIndex = 0;
let picks = [];
let outcomes = [];
let revealed = false;

function renderNameFields(existing = []) {
  const wrap = $('name-fields');
  wrap.innerHTML = '';
  for (let i = 0; i < playerCount; i++) {
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 22;
    input.placeholder = `Player ${i + 1}`;
    input.value = existing[i] || '';
    input.setAttribute('aria-label', `Player ${i + 1} name`);
    wrap.appendChild(input);
  }
  $('player-count-output').textContent = playerCount;
}
function changeCount(delta) {
  const old = [...$('name-fields').querySelectorAll('input')].map(x => x.value);
  playerCount = Math.max(2, Math.min(12, playerCount + delta));
  renderNameFields(old);
}
$('minus-player').addEventListener('click', () => changeCount(-1));
$('plus-player').addEventListener('click', () => changeCount(1));
renderNameFields();

function weightedRoll(n, excluded) {
  // Numbers through half are equally weighted. Each number above half
  // receives a progressively smaller weight; the all-marked result is rare.
  const half = Math.floor(n / 2);
  const candidates = [];
  for (let value = 1; value <= n; value++) {
    if (excluded.includes(value)) continue;
    const aboveHalf = Math.max(0, value - half);
    const weight = Math.pow(0.35, aboveHalf);
    candidates.push({ value, weight });
  }
  const total = candidates.reduce((sum, item) => sum + item.weight, 0);
  let ticket = Math.random() * total;
  for (const item of candidates) {
    ticket -= item.weight;
    if (ticket <= 0) return item.value;
  }
  return candidates[candidates.length - 1].value;
}

function startGame() {
  players = [...$('name-fields').querySelectorAll('input')].map((input, i) => input.value.trim() || `Player ${i + 1}`);
  dealerIndex = 0;
  roundNumber = 1;
  $('setup-screen').classList.add('hidden');
  $('game-screen').classList.remove('hidden');
  beginRound();
}
$('start-btn').addEventListener('click', startGame);

function nextIndex(index) { return (index + 1) % players.length; }
function beginRound() {
  rolls = [];
  currentRoll = null;
  picks = [];
  outcomes = [];
  revealed = false;
  const rollerIndex = nextIndex(dealerIndex);
  $('round-label').textContent = `ROUND ${roundNumber}`;
  $('phase-title').textContent = 'Set the round';
  $('roller-name').textContent = `${players[rollerIndex]} rolls`;
  $('dealer-label').textContent = `DEALER: ${players[dealerIndex].toUpperCase()}`;
  $('roll-number').textContent = '—';
  $('roll-caption').textContent = 'READY TO ROLL';
  $('roll-history').innerHTML = '<span class="history-empty">Your rolls will appear here</span>';
  $('rolls-left').textContent = '3 rolls available';
  $('roll-btn').disabled = false;
  $('keep-btn').disabled = true;
  $('roll-panel').classList.remove('hidden');
  $('pick-panel').classList.add('hidden');
  $('reveal-panel').classList.add('hidden');
  $('progress-bar').style.width = '25%';
}
function renderRollHistory() {
  const wrap = $('roll-history');
  wrap.innerHTML = '';
  rolls.forEach((value, i) => {
    const chip = document.createElement('span');
    chip.className = 'history-chip' + (i < rolls.length - 1 && rolls.length > 1 ? ' removed' : '');
    chip.textContent = `ROLL ${i + 1}: ${value}`;
    wrap.appendChild(chip);
  });
  if (rolls.length === 0) wrap.innerHTML = '<span class="history-empty">Your rolls will appear here</span>';
}
function roll() {
  if (rolls.length >= 3 || currentRoll !== null) return;
  currentRoll = weightedRoll(players.length, rolls);
  rolls.push(currentRoll);
  $('roll-number').textContent = currentRoll;
  $('roll-caption').textContent = rolls.length === 3 ? 'FINAL ROLL' : 'NEW NUMBER';
  $('rolls-left').textContent = `${3 - rolls.length} ${3 - rolls.length === 1 ? 'roll' : 'rolls'} remaining`;
  $('roll-btn').disabled = true;
  $('keep-btn').disabled = false;
  renderRollHistory();
}
$('roll-btn').addEventListener('click', roll);
$('keep-btn').addEventListener('click', keepNumber);

function keepNumber() {
  if (currentRoll === null) return;
  markedCount = currentRoll;
  pickingOrder = [];
  // Start with the person after the dealer; dealer receives the final glass.
  let index = nextIndex(dealerIndex);
  for (let i = 0; i < players.length; i++) {
    pickingOrder.push(index);
    index = nextIndex(index);
  }
  pickIndex = 0;
  picks = [];
  $('roll-panel').classList.add('hidden');
  $('pick-panel').classList.remove('hidden');
  $('phase-title').textContent = 'Choose a glass';
  $('progress-bar').style.width = '55%';
  renderPicker();
}
function renderPicker() {
  const playerIndex = pickingOrder[pickIndex];
  $('picker-name').textContent = `${players[playerIndex]} picks`;
  $('pick-instructions').textContent = playerIndex === dealerIndex
    ? 'You are the dealer and get the final remaining glass.'
    : 'Choose one glass. The result stays hidden until everyone has picked.';
  const grid = $('glass-grid');
  grid.innerHTML = '';
  const used = picks.map(p => p.glass);
  for (let glass = 1; glass <= players.length; glass++) {
    const button = document.createElement('button');
    button.className = 'glass' + (used.includes(glass) ? ' selected' : '');
    button.disabled = used.includes(glass) || playerIndex === dealerIndex;
    button.innerHTML = `<span>${used.includes(glass) ? '✓' : glass}</span>`;
    button.setAttribute('aria-label', `Glass ${glass}${used.includes(glass) ? ', already selected' : ''}`);
    button.addEventListener('click', () => chooseGlass(glass));
    grid.appendChild(button);
  }
  if (playerIndex === dealerIndex) {
    const remaining = [...Array(players.length).keys()].map(i => i + 1).filter(g => !used.includes(g));
    if (remaining.length === 1) {
      picks.push({ player: playerIndex, glass: remaining[0] });
      finishPicking();
      return;
    }
  }
  $('pick-status').textContent = `${pickIndex + 1} of ${players.length} picks complete`;
}
function chooseGlass(glass) {
  const playerIndex = pickingOrder[pickIndex];
  picks.push({ player: playerIndex, glass });
  pickIndex++;
  if (pickIndex >= players.length - 1) {
    // The dealer gets the one remaining glass automatically.
    const used = picks.map(p => p.glass);
    const remaining = [...Array(players.length).keys()].map(i => i + 1).filter(g => !used.includes(g));
    picks.push({ player: dealerIndex, glass: remaining[0] });
    finishPicking();
  } else {
    renderPicker();
  }
}
function finishPicking() {
  $('pick-panel').classList.add('hidden');
  $('reveal-panel').classList.remove('hidden');
  $('phase-title').textContent = 'Ready to reveal';
  $('progress-bar').style.width = '82%';
  $('reveal-summary').innerHTML = '';
  picks.sort((a,b) => a.player - b.player).forEach(p => {
    const pill = document.createElement('span');
    pill.className = 'summary-pill';
    pill.textContent = `${players[p.player]} · Glass ${p.glass}`;
    $('reveal-summary').appendChild(pill);
  });
  $('reveal-btn').classList.remove('hidden');
  $('results').classList.add('hidden');
  $('next-round-btn').classList.add('hidden');
}
$('reveal-btn').addEventListener('click', revealResults);
function revealResults() {
  // Assign exactly markedCount marked glasses, uniformly among the glasses.
  const glassIds = [...Array(players.length).keys()].map(i => i + 1);
  for (let i = glassIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [glassIds[i], glassIds[j]] = [glassIds[j], glassIds[i]];
  }
  const marked = new Set(glassIds.slice(0, markedCount));
  const results = $('results');
  results.innerHTML = '';
  picks.forEach(p => {
    const isMarked = marked.has(p.glass);
    const card = document.createElement('div');
    card.className = 'result-card' + (isMarked ? ' marked' : '');
    const name = document.createElement('strong');
    name.textContent = players[p.player];
    const status = document.createElement('span');
    status.textContent = isMarked ? 'MARKED GLASS' : 'CLEAR GLASS';
    card.append(name, status);
    results.appendChild(card);
  });
  $('reveal-summary').classList.add('hidden');
  $('reveal-btn').classList.add('hidden');
  results.classList.remove('hidden');
  $('next-round-btn').classList.remove('hidden');
  $('phase-title').textContent = 'The reveal';
  $('progress-bar').style.width = '100%';
  revealed = true;
}
$('next-round-btn').addEventListener('click', () => {
  dealerIndex = nextIndex(dealerIndex);
  roundNumber++;
  $('reveal-summary').classList.remove('hidden');
  beginRound();
});
$('edit-game').addEventListener('click', () => {
  $('game-screen').classList.add('hidden');
  $('setup-screen').classList.remove('hidden');
  renderNameFields(players);
});
$('restart-btn').addEventListener('click', () => {
  $('game-screen').classList.add('hidden');
  $('setup-screen').classList.remove('hidden');
  renderNameFields(players);
});
