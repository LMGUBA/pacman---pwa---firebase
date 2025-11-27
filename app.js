// Import Firebase Firestore functions
import { db, collection, addDoc, getDocs, query, orderBy, onSnapshot } from './firebase-config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const menu = document.getElementById('menu');
const wrapper = document.getElementById('gameWrapper');
const inputName = document.getElementById('username');
const topScoresDiv = document.getElementById('topScores');
const startBtn = document.getElementById('startBtn');
const backBtn = document.getElementById('backBtn');
const scoreDisplay = document.getElementById('scoreDisplay');
const controls = document.querySelectorAll('.ctrl');

const tile = 24;
const cols = 20;
const rows = 20;
canvas.width = cols * tile;
canvas.height = rows * tile;

let state = 'menu';
let username = '';
let score = 0;
let highScore = 0;
let map = [];
let pellets = 0;

// Sistema mejorado con posiciones de cuadrícula y visuales
// Posiciones iniciales en callejones válidos según el mapa
const pacman = {
  x: 1, y: 17,           // Posición actual en grid (entero) - esquina inferior izquierda
  visualX: 1, visualY: 17, // Posición visual interpolada
  dir: { x: 0, y: 0 },
  next: { x: 0, y: 0 },
  speed: 8,                // Tiles por segundo
  moving: false            // Si está en movimiento entre tiles
};

const ghosts = [
  { x: 9, y: 1, visualX: 9, visualY: 1, dir: { x: 1, y: 0 }, color: '#ff4d4d', speed: 4, moving: false },
  { x: 10, y: 1, visualX: 10, visualY: 1, dir: { x: -1, y: 0 }, color: '#4dd2ff', speed: 4, moving: false },
  { x: 11, y: 1, visualX: 11, visualY: 1, dir: { x: 0, y: 1 }, color: '#ff66cc', speed: 4, moving: false },
  { x: 1, y: 1, visualX: 1, visualY: 1, dir: { x: 0, y: 1 }, color: '#66ff66', speed: 4, moving: false }
];

function key(k) {
  if (k === 'ArrowUp') setDir(0, -1);
  if (k === 'ArrowDown') setDir(0, 1);
  if (k === 'ArrowLeft') setDir(-1, 0);
  if (k === 'ArrowRight') setDir(1, 0);
}

function setDir(x, y) {
  pacman.next.x = x;
  pacman.next.y = y;
}

controls.forEach(b => {
  b.addEventListener('touchstart', e => {
    const d = e.currentTarget.getAttribute('data-dir');
    if (d === 'up') setDir(0, -1);
    if (d === 'down') setDir(0, 1);
    if (d === 'left') setDir(-1, 0);
    if (d === 'right') setDir(1, 0);
  }, { passive: true });
  b.addEventListener('click', e => {
    const d = e.currentTarget.getAttribute('data-dir');
    if (d === 'up') setDir(0, -1);
    if (d === 'down') setDir(0, 1);
    if (d === 'left') setDir(-1, 0);
    if (d === 'right') setDir(1, 0);
  });
});

window.addEventListener('keydown', e => key(e.key));

function uidKey(name) {
  return 'pacman_highscore_' + encodeURIComponent(name || 'anon');
}

function startGame() {
  console.log('Iniciando juego...');
  state = 'playing';
  score = 0;
  pellets = 0;
  buildMap();
  // Reset Pac-Man con posiciones perfectamente alineadas en callejones válidos
  pacman.x = 1;
  pacman.y = 17;
  pacman.visualX = 1;
  pacman.visualY = 17;
  pacman.dir.x = 0;
  pacman.dir.y = 0;
  pacman.next.x = 0;
  pacman.next.y = 0;
  pacman.moving = false;

  // Reset fantasmas en posiciones válidas
  ghosts[0].x = 9; ghosts[0].y = 1; ghosts[0].visualX = 9; ghosts[0].visualY = 1;
  ghosts[0].dir = { x: 1, y: 0 }; ghosts[0].moving = false;

  ghosts[1].x = 10; ghosts[1].y = 1; ghosts[1].visualX = 10; ghosts[1].visualY = 1;
  ghosts[1].dir = { x: -1, y: 0 }; ghosts[1].moving = false;

  ghosts[2].x = 11; ghosts[2].y = 1; ghosts[2].visualX = 11; ghosts[2].visualY = 1;
  ghosts[2].dir = { x: 0, y: 1 }; ghosts[2].moving = false;

  ghosts[3].x = 1; ghosts[3].y = 1; ghosts[3].visualX = 1; ghosts[3].visualY = 1;
  ghosts[3].dir = { x: 0, y: 1 }; ghosts[3].moving = false;
  menu.classList.add('hidden');
  wrapper.classList.remove('hidden');
  console.log('Pacman posición:', pacman.x, pacman.y);
  draw(); // Dibujar inmediatamente
}

// Esta función se reemplaza más abajo

function buildMap() {
  const layout = [
    '11111111111111111111',
    '10000000000000000001',
    '10111101111101111101',
    '10100001000001000001',
    '10101111011111011101',
    '10101000010000010001',
    '10101011110111110101',
    '10101010000100000101',
    '10101010111101111101',
    '10000010100001000001',
    '11111010101111011111',
    '10001010101000010001',
    '10111010101111110101',
    '10100000100000000101',
    '10101111101111110101',
    '10100000001000000101',
    '10111111101111110101',
    '10000000000000000001',
    '10111111111111111101',
    '11111111111111111111'
  ];
  map = [];
  for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) {
      const c = layout[y][x];
      row.push(c === '1' ? 1 : 2);
      if (c !== '1') pellets++;
    }
    map.push(row);
  }
}

function canMove(nx, ny) {
  if (nx < 0) nx = cols - 1;
  if (nx >= cols) nx = 0;
  if (ny < 0) ny = rows - 1;
  if (ny >= rows) ny = 0;
  return map[ny][nx] !== 1;
}

// Sistema mejorado de movimiento por tiles para fantasmas
function stepEntity(e, dt) {
  // Si no está moviéndose, intentar iniciar movimiento
  if (!e.moving && (e.dir.x !== 0 || e.dir.y !== 0)) {
    const targetX = e.x + e.dir.x;
    const targetY = e.y + e.dir.y;

    if (canMove(targetX, targetY)) {
      e.moving = true;
    } else {
      e.dir.x = 0;
      e.dir.y = 0;
    }
  }

  // Interpolar posición visual hacia el tile objetivo
  if (e.moving) {
    const targetX = e.x + e.dir.x;
    const targetY = e.y + e.dir.y;
    const speed = e.speed * dt;

    // Interpolar hacia el objetivo
    const dx = targetX - e.visualX;
    const dy = targetY - e.visualY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= speed) {
      // Llegó al tile objetivo
      e.x = targetX;
      e.y = targetY;
      e.visualX = targetX;
      e.visualY = targetY;
      e.moving = false;

      // Wrap around para túneles
      if (e.x < 0) e.x = cols - 1;
      if (e.x >= cols) e.x = 0;
      if (e.y < 0) e.y = rows - 1;
      if (e.y >= rows) e.y = 0;
      e.visualX = e.x;
      e.visualY = e.y;
    } else {
      // Continuar interpolando
      e.visualX += (dx / dist) * speed;
      e.visualY += (dy / dist) * speed;
    }
  } else {
    // Asegurar que visual está sincronizado con grid
    e.visualX = e.x;
    e.visualY = e.y;
  }
}

function isAligned(e) {
  const ax = Math.abs(e.x - Math.round(e.x));
  const ay = Math.abs(e.y - Math.round(e.y));
  return ax < 0.1 && ay < 0.1;
}

function tryTurn() {
  if (!isAligned(pacman)) return;
  const nx = Math.round(pacman.x) + pacman.next.x;
  const ny = Math.round(pacman.y) + pacman.next.y;
  if (canMove(nx, ny)) {
    pacman.dir.x = pacman.next.x;
    pacman.dir.y = pacman.next.y;
  }
}

// Sistema mejorado de movimiento por tiles para Pac-Man
function stepPacman(dt) {
  tryTurn();

  // Si no está moviéndose, intentar iniciar movimiento
  if (!pacman.moving && (pacman.dir.x !== 0 || pacman.dir.y !== 0)) {
    const targetX = pacman.x + pacman.dir.x;
    const targetY = pacman.y + pacman.dir.y;

    if (canMove(targetX, targetY)) {
      pacman.moving = true;
    } else {
      pacman.dir.x = 0;
      pacman.dir.y = 0;
    }
  }

  // Interpolar posición visual hacia el tile objetivo
  if (pacman.moving) {
    const targetX = pacman.x + pacman.dir.x;
    const targetY = pacman.y + pacman.dir.y;
    const speed = pacman.speed * dt;

    // Interpolar hacia el objetivo
    const dx = targetX - pacman.visualX;
    const dy = targetY - pacman.visualY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= speed) {
      // Llegó al tile objetivo
      pacman.x = targetX;
      pacman.y = targetY;
      pacman.visualX = targetX;
      pacman.visualY = targetY;
      pacman.moving = false;

      // Wrap around para túneles
      if (pacman.x < 0) pacman.x = cols - 1;
      if (pacman.x >= cols) pacman.x = 0;
      if (pacman.y < 0) pacman.y = rows - 1;
      if (pacman.y >= rows) pacman.y = 0;
      pacman.visualX = pacman.x;
      pacman.visualY = pacman.y;
    } else {
      // Continuar interpolando
      pacman.visualX += (dx / dist) * speed;
      pacman.visualY += (dy / dist) * speed;
    }
  } else {
    // Asegurar que visual está sincronizado con grid
    pacman.visualX = pacman.x;
    pacman.visualY = pacman.y;
  }
}

function eat() {
  const gx = Math.round(pacman.x);
  const gy = Math.round(pacman.y);
  if (map[gy][gx] === 2) {
    map[gy][gx] = 0;
    score += 10;
    pellets--;
    if (pellets <= 0) endGame();
  }
}

function ghostAI(g) {
  const choices = [];
  const dirs = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 }
  ];
  const gx = Math.round(g.x);
  const gy = Math.round(g.y);
  for (const d of dirs) {
    const nx = gx + d.x;
    const ny = gy + d.y;
    if (canMove(nx, ny)) choices.push(d);
  }
  if (Math.random() < 0.1 || !canMove(gx + g.dir.x, gy + g.dir.y)) {
    if (choices.length) g.dir = choices[Math.floor(Math.random() * choices.length)];
  }
}

function collide() {
  for (const g of ghosts) {
    const dx = Math.abs(g.x - pacman.x);
    const dy = Math.abs(g.y - pacman.y);
    if (dx < 0.5 && dy < 0.5) return true;
  }
  return false;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const t = map[y][x];
      const px = x * tile;
      const py = y * tile;
      if (t === 1) {
        ctx.fillStyle = '#0011aa';
        ctx.fillRect(px, py, tile, tile);
      } else if (t === 2) {
        ctx.fillStyle = '#ffd966';
        ctx.beginPath();
        ctx.arc(px + tile / 2, py + tile / 2, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Usar posición visual interpolada para renderizado suave
  const pcx = pacman.visualX * tile + tile / 2;
  const pcy = pacman.visualY * tile + tile / 2;
  const ang = Math.atan2(pacman.dir.y, pacman.dir.x) || 0;
  const moving = !(pacman.dir.x === 0 && pacman.dir.y === 0);
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  if (!moving) {
    ctx.arc(pcx, pcy, tile / 2 - 2, 0, Math.PI * 2);
  } else {
    const mouth = 0.35;
    ctx.moveTo(pcx, pcy);
    ctx.arc(pcx, pcy, tile / 2 - 2, ang + mouth, ang - mouth, false);
    ctx.lineTo(pcx, pcy);
  }
  ctx.closePath();
  ctx.fill();
  // Renderizar fantasmas con posiciones visuales interpoladas
  for (const g of ghosts) {
    ctx.fillStyle = g.color;
    const gx = g.visualX * tile + tile / 2;
    const gy = g.visualY * tile + tile / 2;
    ctx.beginPath();
    ctx.arc(gx, gy, tile / 2 - 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = '16px system-ui';
  ctx.fillText('Puntos: ' + score, 10, 20);

  // Actualizar display de puntos
  if (scoreDisplay) {
    scoreDisplay.textContent = 'Puntos: ' + score;
  }
}

let last = 0;
function loop(ts) {
  const dt = Math.min(1, (ts - last) / 1000);
  last = ts;
  if (state === 'playing') {
    stepPacman(dt);
    eat();
    for (const g of ghosts) {
      ghostAI(g);
      stepEntity(g, dt);
    }
    if (collide()) endGame();
    draw();
  }
  requestAnimationFrame(loop);
}

// Funciones del leaderboard con Firebase
async function getLeaderboard() {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('score', 'desc'));
    const querySnapshot = await getDocs(q);
    const scores = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      scores.push({ name: data.name, score: data.score });
    });
    return scores;
  } catch (error) {
    console.error('Error al obtener leaderboard:', error);
    return [];
  }
}

async function updateLeaderboard() {
  const scores = await getLeaderboard();
  topScoresDiv.innerHTML = '';

  if (scores.length === 0) {
    topScoresDiv.innerHTML = '<div style="text-align: center; color: #888;">No hay puntajes aún</div>';
    return;
  }

  scores.forEach((entry, index) => {
    const div = document.createElement('div');
    div.className = 'score-entry';
    const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
    div.innerHTML = `<span>${medal} ${entry.name}</span><span>${entry.score}</span>`;
    topScoresDiv.appendChild(div);
  });
}

// Escuchar cambios en tiempo real del leaderboard
function setupRealtimeLeaderboard() {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('score', 'desc'));

    onSnapshot(q, (querySnapshot) => {
      const scores = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        scores.push({ name: data.name, score: data.score });
      });

      // Actualizar UI
      topScoresDiv.innerHTML = '';
      if (scores.length === 0) {
        topScoresDiv.innerHTML = '<div style="text-align: center; color: #888;">No hay puntajes aún</div>';
        return;
      }

      scores.forEach((entry, index) => {
        const div = document.createElement('div');
        div.className = 'score-entry';
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        div.innerHTML = `<span>${medal} ${entry.name}</span><span>${entry.score}</span>`;
        topScoresDiv.appendChild(div);
      });
    });
  } catch (error) {
    console.error('Error al configurar leaderboard en tiempo real:', error);
  }
}

function loadUser() {
  const saved = localStorage.getItem('pacman_username') || '';
  inputName.value = saved;
  username = saved || '';
  updateLeaderboard();
}

inputName.addEventListener('input', () => {
  username = inputName.value.trim();
  localStorage.setItem('pacman_username', username);
});

startBtn.addEventListener('click', () => {
  if (!username) username = (inputName.value || '').trim();
  if (!username) {
    alert('Por favor ingresa tu nombre');
    return;
  }
  startGame();
});

backBtn.addEventListener('click', () => {
  endGame();
});

async function endGame() {
  state = 'menu';
  if (username && score > 0) {
    try {
      // Guardar puntaje en Firestore
      const usersRef = collection(db, 'users');
      await addDoc(usersRef, {
        name: username,
        score: score,
        timestamp: new Date()
      });
      alert(`¡Puntaje guardado! ${score} puntos`);
    } catch (error) {
      console.error('Error al guardar puntaje:', error);
      alert('Error al guardar el puntaje. Intenta de nuevo.');
    }
  }
  menu.classList.remove('hidden');
  wrapper.classList.add('hidden');
}

loadUser();
setupRealtimeLeaderboard();
requestAnimationFrame(loop);
