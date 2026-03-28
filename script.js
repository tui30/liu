// 游戏配置
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;

// 游戏状态
let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let direction = 'RIGHT';
let nextDirection = 'RIGHT';
let gameOver = false;
let gameStarted = false;
let score = 0;
let speed = INITIAL_SPEED;
let gameLoop = null;

// 获取Canvas和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 获取DOM元素
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const finalScoreElement = document.getElementById('finalScore');
const startOverlay = document.getElementById('startOverlay');
const gameOverOverlay = document.getElementById('gameOverOverlay');

// 加载最高分
let highScore = localStorage.getItem('snakeHighScore') || 0;
highScoreElement.textContent = highScore;

// 生成食物
function generateFood() {
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
}

// 开始游戏
function startGame() {
    snake = [{ x: 10, y: 10 }];
    food = generateFood();
    direction = 'RIGHT';
    nextDirection = 'RIGHT';
    gameOver = false;
    gameStarted = true;
    score = 0;
    speed = INITIAL_SPEED;
    
    scoreElement.textContent = score;
    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(gameUpdate, speed);
    
    draw();
}

// 游戏更新
function gameUpdate() {
    if (gameOver || !gameStarted) return;
    
    direction = nextDirection;
    
    const head = { ...snake[0] };
    
    switch (direction) {
        case 'UP':
            head.y -= 1;
            break;
        case 'DOWN':
            head.y += 1;
            break;
        case 'LEFT':
            head.x -= 1;
            break;
        case 'RIGHT':
            head.x += 1;
            break;
    }
    
    // 检查墙壁碰撞
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        endGame();
        return;
    }
    
    // 检查自身碰撞
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        endGame();
        return;
    }
    
    snake.unshift(head);
    
    // 检查食物碰撞
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        food = generateFood();
        
        // 增加速度
        speed = Math.max(50, speed - 5);
        clearInterval(gameLoop);
        gameLoop = setInterval(gameUpdate, speed);
    } else {
        snake.pop();
    }
    
    draw();
}

// 结束游戏
function endGame() {
    gameOver = true;
    gameStarted = false;
    clearInterval(gameLoop);
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    
    finalScoreElement.textContent = score;
    gameOverOverlay.classList.remove('hidden');
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.fillStyle = '#0d1b2a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格背景
    ctx.strokeStyle = '#1b263b';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(canvas.width, i * CELL_SIZE);
        ctx.stroke();
    }
    
    // 绘制蛇身
    snake.forEach((segment, index) => {
        if (index === 0) {
            // 蛇头
            ctx.fillStyle = '#00ffaa';
            ctx.shadowColor = '#00ffaa';
            ctx.shadowBlur = 15;
            ctx.fillRect(
                segment.x * CELL_SIZE + 1,
                segment.y * CELL_SIZE + 1,
                CELL_SIZE - 2,
                CELL_SIZE - 2
            );
            
            // 绘制眼睛
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#fff';
            const eyeSize = 4;
            let eye1X, eye1Y, eye2X, eye2Y;
            
            switch (direction) {
                case 'UP':
                    eye1X = segment.x * CELL_SIZE + 5;
                    eye1Y = segment.y * CELL_SIZE + 5;
                    eye2X = segment.x * CELL_SIZE + CELL_SIZE - 9;
                    eye2Y = segment.y * CELL_SIZE + 5;
                    break;
                case 'DOWN':
                    eye1X = segment.x * CELL_SIZE + 5;
                    eye1Y = segment.y * CELL_SIZE + CELL_SIZE - 9;
                    eye2X = segment.x * CELL_SIZE + CELL_SIZE - 9;
                    eye2Y = segment.y * CELL_SIZE + CELL_SIZE - 9;
                    break;
                case 'LEFT':
                    eye1X = segment.x * CELL_SIZE + 5;
                    eye1Y = segment.y * CELL_SIZE + 5;
                    eye2X = segment.x * CELL_SIZE + 5;
                    eye2Y = segment.y * CELL_SIZE + CELL_SIZE - 9;
                    break;
                case 'RIGHT':
                    eye1X = segment.x * CELL_SIZE + CELL_SIZE - 9;
                    eye1Y = segment.y * CELL_SIZE + 5;
                    eye2X = segment.x * CELL_SIZE + CELL_SIZE - 9;
                    eye2Y = segment.y * CELL_SIZE + CELL_SIZE - 9;
                    break;
            }
            
            ctx.fillRect(eye1X, eye1Y, eyeSize, eyeSize);
            ctx.fillRect(eye2X, eye2Y, eyeSize, eyeSize);
        } else {
            // 蛇身
            const gradient = ctx.createLinearGradient(
                segment.x * CELL_SIZE,
                segment.y * CELL_SIZE,
                segment.x * CELL_SIZE + CELL_SIZE,
                segment.y * CELL_SIZE + CELL_SIZE
            );
            gradient.addColorStop(0, '#00ff88');
            gradient.addColorStop(1, '#00cc6a');
            
            ctx.fillStyle = gradient;
            ctx.shadowColor = '#00ff88';
            ctx.shadowBlur = 8;
            ctx.fillRect(
                segment.x * CELL_SIZE + 1,
                segment.y * CELL_SIZE + 1,
                CELL_SIZE - 2,
                CELL_SIZE - 2
            );
        }
    });
    
    ctx.shadowBlur = 0;
    
    // 绘制食物
    const foodGradient = ctx.createRadialGradient(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        2,
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2
    );
    foodGradient.addColorStop(0, '#ff6b6b');
    foodGradient.addColorStop(1, '#ee5a5a');
    
    ctx.fillStyle = foodGradient;
    ctx.shadowColor = '#ff6b6b';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;
}

// 键盘控制
document.addEventListener('keydown', (e) => {
    if (!gameStarted) {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            startGame();
        }
        return;
    }
    
    if (gameOver) {
        if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            startGame();
        }
        return;
    }
    
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            if (direction !== 'DOWN') nextDirection = 'UP';
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            if (direction !== 'UP') nextDirection = 'DOWN';
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            if (direction !== 'RIGHT') nextDirection = 'LEFT';
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            if (direction !== 'LEFT') nextDirection = 'RIGHT';
            break;
    }
});

// 初始绘制
draw();
