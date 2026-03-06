const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const startOverlay = document.getElementById('start-overlay');
const startBtn = document.getElementById('start-btn');
const actionBtn = document.getElementById('action-btn');
const timerFill = document.getElementById('timer-fill');

const PLAYER = 'X';
const AI = 'O';
const TIME_LIMIT = 15;

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

let gameBoard = Array(9).fill('');
let playerCanClick = false;
let countdownInterval = null;
let timeLeft = TIME_LIMIT;

// ── Start ────────────────────────────────────────────────────────────────────

startBtn.addEventListener('click', () => {
    startOverlay.classList.add('hidden');
    startPlayerTurn();
});

// ── Player turn ──────────────────────────────────────────────────────────────

function startPlayerTurn() {
    playerCanClick = true;
    timeLeft = TIME_LIMIT;
    setActionBtn('');
    statusDisplay.textContent = `Your Turn (${timeLeft}s)`;
    setTimerBar(1);

    countdownInterval = setInterval(() => {
        timeLeft--;
        setTimerBar(timeLeft / TIME_LIMIT);
        statusDisplay.textContent = `Your Turn (${timeLeft}s)`;

        if (timeLeft <= 0) {
            stopCountdown();
            onPlayerTimeout();
        }
    }, 1000);
}

function onPlayerTimeout() {
    playerCanClick = false;
    statusDisplay.textContent = 'Time Out!';
    setActionBtn('timeout', 'Time Out');
    setTimerBar(0);

    setTimeout(() => startNanoTurn(), 2000);
}

// ── Nano's turn ──────────────────────────────────────────────────────────────

function startNanoTurn() {
    playerCanClick = false;
    statusDisplay.textContent = "Nano is thinking...";
    setActionBtn('nano-turn', "Nano's Turn...");
    timeLeft = TIME_LIMIT;
    setTimerBar(1);

    countdownInterval = setInterval(() => {
        timeLeft--;
        setTimerBar(timeLeft / TIME_LIMIT);
        if (timeLeft <= 0) {
            stopCountdown();
        }
    }, 1000);

    // Nano moves after a short "thinking" delay
    const thinkTime = 1000 + Math.random() * 1200;
    setTimeout(() => {
        stopCountdown();
        const move = getNanoMove();
        if (move !== -1) placeMove(move, AI);
    }, thinkTime);
}

function getNanoMove() {
    // 1. Win if possible
    for (let i = 0; i < 9; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = AI;
            if (checkWinner() === AI) { gameBoard[i] = ''; return i; }
            gameBoard[i] = '';
        }
    }
    // 2. Block player win
    for (let i = 0; i < 9; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = PLAYER;
            if (checkWinner() === PLAYER) { gameBoard[i] = ''; return i; }
            gameBoard[i] = '';
        }
    }
    // 3. Center
    if (gameBoard[4] === '') return 4;
    // 4. Random corner
    const corners = [0, 2, 6, 8].filter(i => gameBoard[i] === '');
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
    // 5. Any empty cell
    const empty = gameBoard.map((v, i) => v === '' ? i : -1).filter(i => i !== -1);
    return empty.length ? empty[Math.floor(Math.random() * empty.length)] : -1;
}

// ── Move logic ───────────────────────────────────────────────────────────────

function handleCellClick(e) {
    if (!playerCanClick) return;
    const index = parseInt(e.target.getAttribute('data-index'));
    if (gameBoard[index] !== '') return;

    stopCountdown();
    placeMove(index, PLAYER);
}

function placeMove(index, player) {
    gameBoard[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());

    const winner = checkWinner();
    if (winner) { endGame(winner); return; }
    if (gameBoard.every(v => v !== '')) { endGame(null); return; }

    if (player === PLAYER) {
        playerCanClick = false;
        startNanoTurn();
    } else {
        setActionBtn('');
        startPlayerTurn();
    }
}

// ── Win check ────────────────────────────────────────────────────────────────

function checkWinner() {
    for (const [a, b, c] of winningConditions) {
        if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[b] === gameBoard[c]) {
            return gameBoard[a];
        }
    }
    return null;
}

// ── End game ─────────────────────────────────────────────────────────────────

function endGame(winner) {
    playerCanClick = false;
    stopCountdown();
    setTimerBar(0);

    if (winner === PLAYER) {
        statusDisplay.textContent = 'You Win!';
    } else if (winner === AI) {
        statusDisplay.textContent = 'Nano Wins!';
    } else {
        statusDisplay.textContent = "It's a Draw!";
    }

    setActionBtn('play-again', 'Play Again');
}

actionBtn.addEventListener('click', () => {
    if (actionBtn.classList.contains('play-again')) resetGame();
});

function resetGame() {
    gameBoard = Array(9).fill('');
    playerCanClick = false;
    stopCountdown();
    setTimerBar(0);
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o');
    });
    setActionBtn('');
    statusDisplay.textContent = 'Press Start to Play';
    startOverlay.classList.remove('hidden');
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function stopCountdown() {
    clearInterval(countdownInterval);
    countdownInterval = null;
}

function setTimerBar(fraction) {
    timerFill.style.width = `${fraction * 100}%`;
    timerFill.style.backgroundColor =
        fraction > 0.5 ? '#667eea' :
        fraction > 0.25 ? '#f39c12' : '#e74c3c';
}

function setActionBtn(state, text = '') {
    actionBtn.className = 'action-btn' + (state ? ` ${state}` : '');
    actionBtn.textContent = text;
}

// ── Event listeners ──────────────────────────────────────────────────────────

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
