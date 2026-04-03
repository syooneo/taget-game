const gameArea = document.getElementById('game-area');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const timeDisplay = document.getElementById('time');
const comboCountDisplay = document.getElementById('combo-count');
const comboContainer = document.getElementById('combo-container');
const startBtn = document.getElementById('start-btn');

let score = 0;
let combo = 0;
let highScore = localStorage.getItem('miniGameHighScore') || 0;
let timeLeft = 30;
let gameInterval;
let spawnInterval;
let comboTimer = null;

highScoreDisplay.textContent = highScore;

// 콤보 업데이트 및 1초 타이머 로직
function updateCombo(reset = false) {
    if (comboTimer) {
        clearTimeout(comboTimer);
        comboTimer = null;
    }

    if (reset) {
        combo = 0;
        comboContainer.classList.remove('combo-active');
        comboCountDisplay.textContent = 0;
    } else {
        combo++;
        comboCountDisplay.textContent = combo;
        comboContainer.classList.add('combo-active');
        
        // 5배수 콤보 달성 시 추가 보너스 +2점 (기존 유지)
        if (combo % 5 === 0) {
            score += 2;
            scoreDisplay.textContent = score;
        }

        comboContainer.style.transform = "scale(1.3)";
        setTimeout(() => { comboContainer.style.transform = "scale(1.1)"; }, 100);

        // 1초 동안 클릭 없으면 콤보 리셋
        comboTimer = setTimeout(() => {
            updateCombo(true);
        }, 1000);
    }
}

function startGame() {
    score = 0;
    timeLeft = 30;
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;
    updateCombo(true);
    gameArea.innerHTML = '';
    startBtn.disabled = true;

    gameInterval = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = timeLeft;
        if (timeLeft <= 0) endGame();
    }, 1000);

    spawnInterval = setInterval(() => {
        createItem('💙', 'target');
        const randomNum = Math.random();
        if (randomNum > 0.75) createItem('💣', 'bomb');
        if (randomNum < 0.2) createItem('🖤', 'trap-heart');
    }, 600);
}

function createItem(emoji, type) {
    const item = document.createElement('div');
    item.className = type;
    item.textContent = emoji;

    const randomSize = Math.floor(Math.random() * 51) + 30; 
    item.style.width = randomSize + 'px';
    item.style.height = randomSize + 'px';
    item.style.fontSize = (randomSize * 0.8) + 'px'; 

    const maxX = gameArea.clientWidth - randomSize;
    const maxY = gameArea.clientHeight - randomSize;
    item.style.left = Math.floor(Math.random() * maxX) + 'px';
    item.style.top = Math.floor(Math.random() * maxY) + 'px';

    item.onclick = (e) => {
        e.stopPropagation();
        
        if (type === 'target') {
            // --- 점수 로직 수정 ---
            // 콤보가 0보다 크면(콤보 중이면) 2점, 아니면 1점 추가
            if (combo > 0) {
                score += 2;
            } else {
                score += 1;
            }
            updateCombo(); 
        } else if (type === 'trap-heart') {
            score -= 2;
            updateCombo(); 
            blinkBorder('#2d3436');
        } else if (type === 'bomb') {
            score -= 1;
            updateCombo(true); // 폭탄은 무조건 콤보 리셋
            blinkBorder('#e74c3c');
        }
        
        scoreDisplay.textContent = score;
        item.remove();
    };

    gameArea.appendChild(item);
    setTimeout(() => { if (item.parentNode) item.remove(); }, 1200);
}

function blinkBorder(color) {
    gameArea.style.borderColor = color;
    setTimeout(() => gameArea.style.borderColor = '#3498db', 150);
}

function endGame() {
    clearInterval(gameInterval);
    clearInterval(spawnInterval);
    if (comboTimer) clearTimeout(comboTimer);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('miniGameHighScore', highScore);
        highScoreDisplay.textContent = highScore;
        alert(`🎉 대박! 신기록 달성: ${score}점`);
    } else {
        alert(`게임 종료! 최종 점수: ${score}점`);
    }

    startBtn.disabled = false;
    gameArea.innerHTML = '';
    updateCombo(true);
}

startBtn.addEventListener('click', startGame);