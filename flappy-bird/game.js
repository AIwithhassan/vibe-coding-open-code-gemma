const container = document.querySelector('.game-container');
const bird = document.querySelector('.bird');
const scoreDisplay = document.getElementById('score');
const gameOverScreen = document.getElementById('game-over-screen');
const startScreen = document.getElementById('start-screen');

const containerHeight = 600;
const containerWidth = 400;
const birdWidth = 40;
const birdHeight = 30;
const birdLeft = 50;
const pipeWidth = 60;
const pipeGap = 200;
const pipeSpeed = 2.5;
const pipeSpawnX = containerWidth + 20;

const gravity = 0.3;
const jumpStrength = -7;

let birdY = 250;
let birdVelocity = 0;
let velocityRotation = 0;
let isGameOver = false;
let score = 0;
let gameStarted = false;
let gameLoopId;
let pipeIntervalId;
let pipes = [];

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        handleJump();
    }
});

container.addEventListener('click', handleJump);

function handleJump() {
    if (isGameOver) {
        startGame();
    } else if (!gameStarted) {
        startScreen.classList.add('hidden');
        gameStarted = true;
        startGame();
    } else {
        birdVelocity = jumpStrength;
    }
}

function createPipe() {
    const minGapY = 120;
    const maxGapY = containerHeight - pipeGap - 120;
    const gapCenterY = Math.random() * (maxGapY - minGapY) + minGapY;
    
    const topPipe = document.createElement('div');
    topPipe.className = 'pipe top';
    topPipe.style.height = `${gapCenterY}px`;
    topPipe.style.left = `${pipeSpawnX}px`;
    topPipe.style.top = '0px';
    
    const bottomPipe = document.createElement('div');
    bottomPipe.className = 'pipe bottom';
    bottomPipe.style.height = `${containerHeight - gapCenterY - pipeGap}px`;
    bottomPipe.style.left = `${pipeSpawnX}px`;
    bottomPipe.style.top = `${gapCenterY + pipeGap}px`;
    
    container.appendChild(topPipe);
    container.appendChild(bottomPipe);
    
    pipes.push({
        top: topPipe,
        bottom: bottomPipe,
        gapTop: gapCenterY,
        gapBottom: gapCenterY + pipeGap,
        x: pipeSpawnX,
        passed: false
    });
}

function updateBird() {
    if (isGameOver) return;
    
    birdVelocity += gravity;
    birdY += birdVelocity;
    
    if (birdY < 0) {
        birdY = 0;
        birdVelocity = 0;
    }
    
    if (birdY + birdHeight > containerHeight - 100) {
        birdY = containerHeight - 100 - birdHeight;
        gameOver();
        return;
    }
    
    bird.style.top = `${birdY}px`;
    
    if (birdVelocity < 0) {
        velocityRotation = -30;
    } else if (birdVelocity > 5) {
        velocityRotation = 90;
    } else {
        velocityRotation = Math.min(velocityRotation + 3, 90);
    }
    
    bird.style.transform = `rotate(${velocityRotation}deg)`;
}

function updatePipes() {
    pipes.forEach(pipe => {
        const currentX = pipe.x - pipeSpeed;
        pipe.x = currentX;
        pipe.top.style.left = `${currentX}px`;
        pipe.bottom.style.left = `${currentX}px`;
        
        if (!pipe.passed && currentX + pipeWidth < birdLeft) {
            score++;
            scoreDisplay.textContent = score;
            pipe.passed = true;
        }
        
        if (currentX < -pipeWidth) {
            container.removeChild(pipe.top);
            container.removeChild(pipe.bottom);
        }
    });
    
    pipes = pipes.filter(pipe => pipe.x > -pipeWidth);
}

function checkCollision() {
    const birdRight = birdLeft + birdWidth - 5;
    const birdLeftSafe = birdLeft + 5;
    const birdBottom = birdY + birdHeight - 5;
    const birdTopSafe = birdY + 5;
    
    for (const pipe of pipes) {
        if (pipe.passed) continue;
        
        const pipeLeft = pipe.x;
        const pipeRight = pipe.x + pipeWidth;
        
        const horizontalOverlap = birdRight > pipeLeft && birdLeftSafe < pipeRight;
        
        if (horizontalOverlap) {
            if (birdTopSafe < pipe.gapTop || birdBottom > pipe.gapBottom) {
                return true;
            }
        }
    }
    return false;
}

function gameLoop() {
    if (isGameOver) return;
    
    updateBird();
    updatePipes();
    
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    gameLoopId = requestAnimationFrame(gameLoop);
}

function gameOver() {
    isGameOver = true;
    cancelAnimationFrame(gameLoopId);
    clearInterval(pipeIntervalId);
    gameOverScreen.classList.remove('hidden');
}

function startGame() {
    isGameOver = false;
    score = 0;
    scoreDisplay.textContent = score;
    gameOverScreen.classList.add('hidden');
    
    birdY = 250;
    birdVelocity = 0;
    bird.style.top = `${birdY}px`;
    bird.style.transform = 'rotate(0deg)';
    
    pipes.forEach(pipe => {
        container.removeChild(pipe.top);
        container.removeChild(pipe.bottom);
    });
    pipes = [];
    
    gameLoopId = requestAnimationFrame(gameLoop);
    createPipe();
    pipeIntervalId = setInterval(createPipe, 1800);
}

console.log("Flappy Bird ready. Press SPACE to play!");