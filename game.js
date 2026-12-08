const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const SIZE = 20;
const CELL = 28;
canvas.width = SIZE * CELL;
canvas.height = SIZE * CELL;

const levels = [
  { goal: 8, speed: 140, ground: '#9a8f7c', rail: '#d5dbde', tie: '#5c4630', barriers: [] },
  { goal: 12, speed: 110, ground: '#262c42', rail: '#8794bd', tie: '#14172a',
    barriers: [[5, 5], [5, 6], [5, 7], [14, 12], [14, 13], [14, 14], [9, 10], [10, 10], [3, 15], [4, 15], [15, 4], [16, 4]] }
];

const keys = {
  ArrowUp: [0, -1], w: [0, -1],
  ArrowDown: [0, 1], s: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0]
};

let level = 0;
let train = [];
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let coal = { x: 0, y: 0 };
let collected = 0;
let timer = null;
let running = false;

function showPanel(id) {
  const overlay = document.getElementById('overlay');
  overlay.hidden = id === null;
  for (const panel of overlay.children) {
    panel.hidden = panel.id !== id;
  }
}

function updateText() {
  document.getElementById('coalText').textContent = 'Coal: ' + collected + ' / ' + levels[level].goal;
  document.getElementById('levelText').textContent = 'Level ' + (level + 1);
}

function isBarrier(x, y) {
  return levels[level].barriers.some(b => b[0] === x && b[1] === y);
}

function placeCoal() {
  let x, y;
  do {
    x = Math.floor(Math.random() * SIZE);
    y = Math.floor(Math.random() * SIZE);
  } while (isBarrier(x, y) || train.some(t => t.x === x && t.y === y));
  coal = { x: x, y: y };
}

function loadLevel(n) {
  clearInterval(timer);
  running = false;
  level = n;
  train = [{ x: 6, y: 10 }, { x: 5, y: 10 }, { x: 4, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  collected = 0;
  placeCoal();
  updateText();
  draw();
  showPanel(null);
}

function startRunning() {
  running = true;
  timer = setInterval(step, levels[level].speed);
}

function endGame() {
  clearInterval(timer);
  running = false;
  showPanel('gameOver');
}

function step() {
  dir = nextDir;
  const head = { x: train[0].x + dir.x, y: train[0].y + dir.y };
  const eating = head.x === coal.x && head.y === coal.y;
  const body = eating ? train : train.slice(0, -1);

  const hitWall = head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE;
  if (hitWall || isBarrier(head.x, head.y) || body.some(t => t.x === head.x && t.y === head.y)) {
    endGame();
    return;
  }

  train.unshift(head);

  if (eating) {
    collected++;
    updateText();
    if (collected >= levels[level].goal) {
      draw();
      clearInterval(timer);
      running = false;
      if (level === levels.length - 1) {
        showPanel('win');
      } else {
        document.getElementById('levelDoneText').textContent = 'Level ' + (level + 1) + ' completed';
        showPanel('levelDone');
      }
      return;
    }
    placeCoal();
  } else {
    train.pop();
  }

  draw();
}

function draw() {
  const lv = levels[level];

  ctx.fillStyle = lv.ground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = lv.tie;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const cx = x * CELL + CELL / 2;
      const cy = y * CELL + CELL / 2;
      ctx.fillRect(cx - 10, cy - 2, 20, 4);
      ctx.fillRect(cx - 2, cy - 10, 4, 20);
    }
  }

  ctx.fillStyle = lv.rail;
  for (let i = 0; i < SIZE; i++) {
    ctx.fillRect(0, i * CELL + CELL / 2 - 1, canvas.width, 2);
    ctx.fillRect(i * CELL + CELL / 2 - 1, 0, 2, canvas.height);
  }

  for (const b of lv.barriers) {
    ctx.fillStyle = '#c8372d';
    ctx.fillRect(b[0] * CELL + 2, b[1] * CELL + 2, CELL - 4, CELL - 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(b[0] * CELL + 2, b[1] * CELL + CELL / 2 - 3, CELL - 4, 6);
  }

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(coal.x * CELL + CELL / 2, coal.y * CELL + CELL / 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b7782';
  ctx.fillRect(coal.x * CELL + 9, coal.y * CELL + 8, 4, 3);

  for (let i = train.length - 1; i >= 0; i--) {
    const t = train[i];
    if (i === 0) {
      ctx.fillStyle = '#17352b';
    } else {
      ctx.fillStyle = i % 2 ? '#9c3b2e' : '#2f6f8f';
    }
    ctx.fillRect(t.x * CELL + 3, t.y * CELL + 3, CELL - 6, CELL - 6);
  }

  const h = train[0];
  ctx.fillStyle = '#e8a33a';
  ctx.beginPath();
  ctx.arc(h.x * CELL + CELL / 2 + dir.x * 7, h.y * CELL + CELL / 2 + dir.y * 7, 4, 0, Math.PI * 2);
  ctx.fill();
}

document.addEventListener('keydown', function (e) {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const k = keys[key];
  if (!k) return;
  e.preventDefault();
  if (document.getElementById('overlay').hidden === false) return;
  if (k[0] === -dir.x && k[1] === -dir.y) return;
  nextDir = { x: k[0], y: k[1] };
  if (!running) startRunning();
});

document.getElementById('startBtn').onclick = function () { loadLevel(0); };
document.getElementById('nextBtn').onclick = function () { loadLevel(level + 1); };
document.getElementById('retryBtn').onclick = function () { loadLevel(level); };
document.getElementById('restartBtn').onclick = function () {
  if (document.getElementById('menu').hidden) loadLevel(level);
};

function backToMenu() {
  clearInterval(timer);
  running = false;
  showPanel('menu');
}
document.getElementById('quitBtn1').onclick = backToMenu;
document.getElementById('quitBtn2').onclick = backToMenu;
document.getElementById('quitBtn3').onclick = backToMenu;

loadLevel(0);
showPanel('menu');
