const WIDTH = 10;
const HEIGHT = 20;
const CELL = 30;
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('nextCanvas');
const nextCtx = nextCanvas.getContext('2d');

const FIGURES = [
    { shape: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], color: '#00ffff' },
    { shape: [[0,0,0,0],[0,1,1,0],[0,1,1,0],[0,0,0,0]], color: '#ffff00' },
    { shape: [[0,0,0,0],[0,1,0,0],[1,1,1,0],[0,0,0,0]], color: '#ff00ff' },
    { shape: [[0,0,0,0],[0,1,1,0],[1,1,0,0],[0,0,0,0]], color: '#00ff00' },
    { shape: [[0,0,0,0],[1,1,0,0],[0,1,1,0],[0,0,0,0]], color: '#ff0000' },
    { shape: [[0,0,0,0],[1,0,0,0],[1,1,1,0],[0,0,0,0]], color: '#0000ff' },
    { shape: [[0,0,0,0],[0,0,1,0],[1,1,1,0],[0,0,0,0]], color: '#ff8800' }
];

let pole = [];
let current = null;
let next = null;
let score = 0;
let gameOver = false;
let gameLoop = null;

function sozdatPole() {
    let p = [];
    for (let i = 0; i < HEIGHT; i++) {
        p[i] = [];
        for (let j = 0; j < WIDTH; j++) {
            p[i][j] = 0;
        }
    }
    return p;
}
function sluchFigura() {
    let idx = Math.floor(Math.random() * FIGURES.length);
    let f = FIGURES[idx];
    return {
        shape: f.shape.map(row => [...row]),
        color: f.color,
        x: Math.floor((WIDTH - f.shape[0].length) / 2),
        y: 0
    };
}
function stolknovenie(shape, x, y) {
    for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[0].length; col++) {
            if (shape[row][col]) {
                let bx = x + col;
                let by = y + row;
                if (bx < 0 || bx >= WIDTH || by >= HEIGHT) return true;
                if (by >= 0 && pole[by][bx]) return true;
            }
        }
    }
    return false;
}

function zakrepit() {
    for (let row = 0; row < current.shape.length; row++) {
        for (let col = 0; col < current.shape[0].length; col++) {
            if (current.shape[row][col]) {
                let bx = current.x + col;
                let by = current.y + row;
                if (by >= 0 && by < HEIGHT && bx >= 0 && bx < WIDTH) {
                    pole[by][bx] = current.color;
                }
            }
        }
    }
    
    clearLines();
    novayaFig();
    
    if (stolknovenie(current.shape, current.x, current.y)) {
        gameOver = true;
        if (gameLoop) clearInterval(gameLoop);
    }
}

function clearLines() {
    for (let row = HEIGHT - 1; row >= 0; row--) {
        let full = true;
        for (let col = 0; col < WIDTH; col++) {
            if (!pole[row][col]) {
                full = false;
                break;
            }
        }
        if (full) {
            for (let r = row; r > 0; r--) {
                pole[r] = [...pole[r-1]];
            }
            pole[0] = Array(WIDTH).fill(0);
            score += 100;
            document.getElementById('scoreValue').innerHTML = score;
            row++;
        }
    }
}

function novayaFig() {
    if (next) {
        current = {
            shape: next.shape.map(row => [...row]),
            color: next.color,
            x: Math.floor((WIDTH - next.shape[0].length) / 2),
            y: 0
        };
    }
    next = sluchFigura();
}

function moveFig(dx, dy) {
    if (gameOver) return;
    
    let nx = current.x + dx;
    let ny = current.y + dy;
    
    if (!stolknovenie(current.shape, nx, ny)) {
        current.x = nx;
        current.y = ny;
        risovat();
    } else if (dy === 1) {
        zakrepit();
        risovat();
    }
}

function povorot() {
    if (gameOver) return;
    
    let old = current.shape;
    let rotated = [];
    for (let i = 0; i < old.length; i++) {
        rotated[i] = [];
        for (let j = 0; j < old[0].length; j++) {
            rotated[i][j] = old[old.length - 1 - j][i];
        }
    }
    
    if (!stolknovenie(rotated, current.x, current.y)) {
        current.shape = rotated;
        risovat();
    }
}

function sbros() {
    if (gameOver) return;
    while (!stolknovenie(current.shape, current.x, current.y + 1)) {
        current.y++;
    }
    zakrepit();
    risovat();
}

function risovat() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let row = 0; row < HEIGHT; row++) {
        for (let col = 0; col < WIDTH; col++) {
            let x = col * CELL;
            let y = row * CELL;
            if (pole[row][col]) {
                ctx.fillStyle = pole[row][col];
                ctx.fillRect(x, y, CELL - 1, CELL - 1);
            } else {
                ctx.strokeStyle = '#333';
                ctx.strokeRect(x, y, CELL, CELL);
            }
        }
    }
    
    if (current && !gameOver) {
        for (let row = 0; row < current.shape.length; row++) {
            for (let col = 0; col < current.shape[0].length; col++) {
                if (current.shape[row][col]) {
                    let x = (current.x + col) * CELL;
                    let y = (current.y + row) * CELL;
                    ctx.fillStyle = current.color;
                    ctx.fillRect(x, y, CELL - 1, CELL - 1);
                }
            }
        }
    }
    
    if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ff0000';
        ctx.font = 'bold 24px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2);
    }
    
    risovatNext();
}

function risovatNext() {
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    nextCtx.fillStyle = '#000';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    
    if (next) {
        let cell = 25;
        let startX = (nextCanvas.width - (next.shape[0].length * cell)) / 2;
        let startY = (nextCanvas.height - (next.shape.length * cell)) / 2;
        
        for (let row = 0; row < next.shape.length; row++) {
            for (let col = 0; col < next.shape[0].length; col++) {
                if (next.shape[row][col]) {
                    nextCtx.fillStyle = next.color;
                    nextCtx.fillRect(startX + col * cell, startY + row * cell, cell - 1, cell - 1);
                }
            }
        }
    }
}

function tick() {
    if (!gameOver) {
        moveFig(0, 1);
        risovat();
    }
}

function start() {
    pole = sozdatPole();
    score = 0;
    gameOver = false;
    document.getElementById('scoreValue').innerHTML = score;
    next = sluchFigura();
    novayaFig();
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(tick, 400);
    risovat();
}

document.addEventListener('keydown', function(e) {
    if (gameOver) {
        if (e.code === 'Space') {
            e.preventDefault();
            start();
        }
        return;
    }
    
    switch(e.key) {
        case 'ArrowLeft': e.preventDefault(); moveFig(-1, 0); break;
        case 'ArrowRight': e.preventDefault(); moveFig(1, 0); break;
        case 'ArrowDown': e.preventDefault(); moveFig(0, 1); break;
        case 'ArrowUp': e.preventDefault(); povorot(); break;
        case ' ': case 'Space': e.preventDefault(); sbros(); break;
    }
});

document.getElementById('restartBtn').onclick = function() {
    start();
};

start();