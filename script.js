// ── GAME STATE ──
let board = Array(9).fill(null);
let current = 'X';
let mode = 'pvp'; // 'pvp' or 'cpu'
let gameOver = false;
let scores = { X: 0, O: 0, D: 0 };

// All possible winning lines (rows, columns, diagonals)
const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6]             // diagonals
];

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');

// ── RENDER BOARD ──
function render() {
  boardEl.innerHTML = '';
  board.forEach((val, i) => {
    const btn = document.createElement('button');
    btn.className = 'cell' + (val ? ' taken ' + val.toLowerCase() : '');
    btn.textContent = val || '';
    btn.setAttribute('aria-label', 'Cell ' + (i + 1) + (val ? ', ' + val : ', empty'));
    btn.addEventListener('click', () => handleClick(i));
    boardEl.appendChild(btn);
  });
}

// ── HANDLE USER CLICK ──
function handleClick(i) {
  if (gameOver || board[i]) return; // ignore if game over or cell taken

  board[i] = current;
  render();

  const result = checkWinner();
  if (result) {
    finishGame(result);
    return;
  }

  if (mode === 'cpu' && current === 'X') {
    // hand control to computer
    current = 'O';
    statusEl.textContent = "Computer's turn...";
    setTimeout(computerMove, 400);
  } else {
    current = current === 'X' ? 'O' : 'X';
    statusEl.textContent = current + "'s turn";
  }
}

// ── COMPUTER MOVE (basic AI) ──
function computerMove() {
  if (gameOver) return;

  const move = bestMove();
  if (move === undefined) return;

  board[move] = 'O';
  render();

  const result = checkWinner();
  if (result) {
    finishGame(result);
    return;
  }

  current = 'X';
  statusEl.textContent = "X's turn";
}

// Strategy: win if possible > block opponent > take center > take a corner > random
function bestMove() {
  // 1. Try to win
  for (const player of ['O', 'X']) {
    for (const line of WINS) {
      const vals = line.map(idx => board[idx]);
      if (vals.filter(v => v === player).length === 2 && vals.includes(null)) {
        return line[vals.indexOf(null)];
      }
    }
  }

  // 2. Take center
  if (board[4] === null) return 4;

  // 3. Take a random open corner
  const corners = [0, 2, 6, 8].filter(i => board[i] === null);
  if (corners.length) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  // 4. Take any remaining open cell
  const empty = board
    .map((v, i) => (v === null ? i : null))
    .filter(v => v !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

// ── CHECK WIN / DRAW CONDITIONS ──
function checkWinner() {
  for (const line of WINS) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(v => v !== null)) {
    return { winner: 'draw' };
  }
  return null; // game still in progress
}

// ── END GAME / UPDATE SCORES ──
function finishGame(result) {
  gameOver = true;

  if (result.winner === 'draw') {
    statusEl.textContent = "It's a draw!";
    scores.D++;
    document.getElementById('score-d').textContent = scores.D;
  } else {
    statusEl.textContent = result.winner + ' wins!';
    result.line.forEach(i => boardEl.children[i].classList.add('win'));
    scores[result.winner]++;
    document.getElementById('score-' + result.winner.toLowerCase()).textContent = scores[result.winner];
  }
}

// ── RESET FUNCTIONS ──
function resetBoard() {
  board = Array(9).fill(null);
  current = 'X';
  gameOver = false;
  statusEl.textContent = "X's turn";
  render();
}

function resetScores() {
  scores = { X: 0, O: 0, D: 0 };
  document.getElementById('score-x').textContent = 0;
  document.getElementById('score-o').textContent = 0;
  document.getElementById('score-d').textContent = 0;
  resetBoard();
}

// ── MODE SWITCHING ──
function setMode(m) {
  mode = m;
  document.getElementById('mode-pvp').classList.toggle('active', m === 'pvp');
  document.getElementById('mode-cpu').classList.toggle('active', m === 'cpu');
  document.getElementById('label-o').textContent = m === 'cpu' ? 'Computer wins' : 'O wins';
  resetBoard();
}

// ── INITIAL RENDER ──
render();
