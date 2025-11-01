let start = false;
let player = null;
let playerMouth = null;
let playerTop = 0;
let playerLeft = 0;
let playerInterval = null;
let lives = 3;
let damagetaken = true;
let GameEnded = false;
let level = 1
let enemyIntervals = [];
let paused = false;
let checkpoints = [];


const main = document.querySelector('main');



function emptyblocks(maze) {
    const emptyspace = []
    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            if (maze[row][col] === 0) {
                emptyspace.push({ row, col });
            }
        }
    }
    return emptyspace;
}
function enemyspawn(maze) {
    const emptyspace = emptyblocks(maze);
    if (emptyspace.length === 0) return;

    const index = Math.floor(Math.random() * emptyspace.length);
    const { row, col } = emptyspace[index];
    maze[row][col] = 3;
}

let maze = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
    [1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

for (let i = 0; i < 3; i++) {
    enemyspawn(maze);
}


for (let y of maze) {
    for (let x of y) {
        let block = document.createElement('div');
        block.classList.add('block');
        switch (x) {
            case 1:
                block.classList.add('wall');
                break;
            case 2:
                block.id = 'player';
                let mouth = document.createElement('div');
                mouth.classList.add('mouth');
                block.appendChild(mouth);
                player = block;
                playerMouth = mouth;
                playerTop = 0;
                playerLeft = 0;
                break
            case 3:
                block.classList.add('enemy');
                break;
            default:
                block.classList.add('point');
                block.style.height = '1vh';
                block.style.width = '1vh';
        }
        main.appendChild(block);
    }
}



let currentlyPressedKeys = new Set();

function keyDown(event) {
    if (!start) return;

    const key = event.key.toLowerCase();
    currentlyPressedKeys.add(key);

    if (key === 'arrowup' || key === 'w') {
        upPressed = true;
    } else if (key === 'arrowdown' || key === 's') {
        downPressed = true;
    } else if (key === 'arrowleft' || key === 'a') {
        leftPressed = true;
    } else if (key === 'arrowright' || key === 'd') {
        rightPressed = true;
    }
}

function keyUp(event) {
    if (!start) return;

    const key = event.key.toLowerCase();
    currentlyPressedKeys.delete(key);

    if (!currentlyPressedKeys.has('arrowup') && !currentlyPressedKeys.has('w')) {
        upPressed = false;
    }
    if (!currentlyPressedKeys.has('arrowdown') && !currentlyPressedKeys.has('s')) {
        downPressed = false;
    }
    if (!currentlyPressedKeys.has('arrowleft') && !currentlyPressedKeys.has('a')) {
        leftPressed = false;
    }
    if (!currentlyPressedKeys.has('arrowright') && !currentlyPressedKeys.has('d')) {
        rightPressed = false;
    }
}



if (playerInterval) {
    clearInterval(playerInterval);
}

playerInterval = setInterval(function () {
    if (!start || !damagetaken) return;
    points()
    hasenemy()
    const position = player.getBoundingClientRect();
    if (downPressed) {
        let newBottom = position.bottom + 1;
        let btmL = document.elementFromPoint(position.left, newBottom);
        let btmR = document.elementFromPoint(position.right, newBottom);
        if (btmL.classList.contains('wall') == false && btmR.classList.contains('wall') == false) {
            playerTop++;
            player.style.top = playerTop + 'px';
            playerMouth.classList = 'down';
        }
    }
    else if (upPressed) {
        let newTop = position.top - 1;
        let topL = document.elementFromPoint(position.left, newTop);
        let topR = document.elementFromPoint(position.right, newTop);
        if (topL.classList.contains('wall') == false && topR.classList.contains('wall') == false) {
            playerTop--;
            player.style.top = playerTop + 'px';
            playerMouth.classList = 'up';
        }
    }
    else if (leftPressed) {
        let newLeft = position.left - 1;
        let lftT = document.elementFromPoint(newLeft, position.bottom);
        let lftB = document.elementFromPoint(newLeft, position.top);
        if (lftT.classList.contains('wall') == false && lftB.classList.contains('wall') == false) {
            playerLeft--;
            player.style.left = playerLeft + 'px';
            playerMouth.classList = 'left';
        }
    }
    else if (rightPressed) {
        let newRight = position.right + 1;
        let rgtB = document.elementFromPoint(newRight, position.bottom);
        let rgtT = document.elementFromPoint(newRight, position.top);
        if (rgtB.classList.contains('wall') == false && rgtT.classList.contains('wall') == false) {
            playerLeft++;
            player.style.left = playerLeft + 'px';
            playerMouth.classList = 'right';
        }
    }
}, 7);

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

const startbutton = document.querySelector('.startDiv');
function hidden() {
    startbutton.style.visibility = "hidden";
    start = true;
    moveUp = moveDown = moveLeft = moveRight = false;

    keys = {
        ArrowUp: false,
        ArrowDown: false,
        ArrowLeft: false,
        ArrowRight: false
    };
    const enemies = document.querySelectorAll('.enemy')
    for (let enemy of enemies) {
        enemymovement(enemy);
    }
}
startbutton.addEventListener('click', hidden);

document.addEventListener('keyup', keyUp);
document.addEventListener('keydown', keyDown);

function endgame() {
    if (GameEnded) return;
    GameEnded = true;

    start = false;
    upPressed = false;
    downPressed = false;
    leftPressed = false;
    rightPressed = false;
    const message = startbutton.querySelectorAll('h1');
    if (message.length > 0) {
        message[0].textContent = 'Game Over';
    }
    startbutton.style.visibility = 'visible';
    startbutton.removeEventListener('click', hidden);
    setTimeout(RestartGame, 3000)
    EndGame()
}

function RestartGame() {
    GameEnded = false;
    lives = 3;
    score = 0;
    level = 1;
    damagetaken = true;
    HitCooldown = false;

    clearAllEnemyIntervals();


    const message = startbutton.querySelector('h1');
    if (message) {
        message.textContent = 'Play Again?';
    }
    startbutton.addEventListener('click', () => {
        start = true;
        startbutton.style.visibility = 'hidden';
    });

    const ul = document.querySelector('.lives ul');
    ul.innerHTML = '';


    for (let i = 0; i < lives; i++) {
        const li = document.createElement('li');
        ul.appendChild(li);
    }


    main.innerHTML = '';


    maze = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 2, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 1, 1],
        [1, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];

    startbutton.style.visibility = 'visible';
    const p = document.querySelector('.score p');
    p.innerHTML = score;


    for (let i = 0; i < 3; i++) {
        enemyspawn(maze);
    }

    for (let y of maze) {
        for (let x of y) {
            let block = document.createElement('div');
            block.classList.add('block');
            switch (x) {
                case 1:
                    block.classList.add('wall');
                    break;
                case 2:
                    block.id = 'player';
                    mouth = document.createElement('div');
                    mouth.classList.add('mouth');
                    block.appendChild(mouth);
                    break;
                case 3:
                    block.classList.add('enemy');
                    break;
                default:
                    block.classList.add('point');
                    block.style.height = '1vh';
                    block.style.width = '1vh';
            }
            main.appendChild(block);
        }
    }

    player = document.querySelector('#player');
    playerMouth = player.querySelector('.mouth');
    playerTop = 0;
    playerLeft = 0;

    player.style.top = `${playerTop}px`;
    player.style.left = `${playerLeft}px`;

    const enemies = document.querySelectorAll('.enemy');
    for (let enemy of enemies) {
        enemymovement(enemy);
    }


    upPressed = false;
    downPressed = false;
    leftPressed = false;
    rightPressed = false;


    if (playerInterval) {
        clearInterval(playerInterval);
    }

    playerInterval = setInterval(function () {
        if (!start || !damagetaken) return;
        points();
        hasenemy();
        const position = player.getBoundingClientRect();
        if (downPressed) {
            let newBottom = position.bottom + 1;
            let btmL = document.elementFromPoint(position.left, newBottom);
            let btmR = document.elementFromPoint(position.right, newBottom);
            if (!btmL.classList.contains('wall') && !btmR.classList.contains('wall')) {
                playerTop++;
                player.style.top = playerTop + 'px';
                playerMouth.classList = 'down';
            }
        }
        else if (upPressed) {
            let newTop = position.top - 1;
            let topL = document.elementFromPoint(position.left, newTop);
            let topR = document.elementFromPoint(position.right, newTop);
            if (!topL.classList.contains('wall') && !topR.classList.contains('wall')) {
                playerTop--;
                player.style.top = playerTop + 'px';
                playerMouth.classList = 'up';
            }
        }
        else if (leftPressed) {
            let newLeft = position.left - 1;
            let lftT = document.elementFromPoint(newLeft, position.bottom);
            let lftB = document.elementFromPoint(newLeft, position.top);
            if (!lftT.classList.contains('wall') && !lftB.classList.contains('wall')) {
                playerLeft--;
                player.style.left = playerLeft + 'px';
                playerMouth.classList = 'left';
            }
        }
        else if (rightPressed) {
            let newRight = position.right + 1;
            let rgtB = document.elementFromPoint(newRight, position.bottom);
            let rgtT = document.elementFromPoint(newRight, position.top);
            if (!rgtB.classList.contains('wall') && !rgtT.classList.contains('wall')) {
                playerLeft++;
                player.style.left = playerLeft + 'px';
                playerMouth.classList = 'right';
            }
        }
    }, 7);
}


let currentDirection = null;
let leftPressed = false;
let rightPressed = false;
let upPressed = false;
let downPressed = false;


function setDirection(direction) {
    leftPressed = direction === "left";
    rightPressed = direction === "right";
    upPressed = direction === "up";
    downPressed = direction === "down";
    currentDirection = direction;
    console.log("Direction set to:", currentDirection);
}

document.getElementById("lbttn").addEventListener("mousedown", () => {
    if (start) {
        setDirection("left");
    }
});

document.getElementById("rbttn").addEventListener("mousedown", () => {
    if (start) {
        setDirection("right");
    }
});

document.getElementById("ubttn").addEventListener("mousedown", () => {
    if (start) {
        setDirection("up");
    }
});

document.getElementById("dbttn").addEventListener("mousedown", () => {
    if (start) {
        setDirection("down");
    }
});

function nextlevel() {
    level++;

    clearAllEnemyIntervals();


    playerTop = 0;
    playerLeft = 0;
    player.style.top = `${playerTop}px`;
    player.style.left = `${playerLeft}px`;
    playerMouth.classList = '';


    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            if (maze[row][col] === 0 || maze[row][col] === 3) {
                maze[row][col] = 0;
            }
        }
    }


    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            if (maze[row][col] === 0) {
                maze[row][col] = 0;
            }
        }
    }


    const enemies = document.querySelectorAll('.enemy');
    enemies.forEach(enemy => enemy.remove());


    for (let i = 0; i < level * 2; i++) {
        enemyspawn(maze);
    }


    main.innerHTML = '';

    for (let y of maze) {
        for (let x of y) {
            let block = document.createElement('div');
            block.classList.add('block');
            switch (x) {
                case 1:
                    block.classList.add('wall');
                    break;
                case 2:
                    block.id = 'player';
                    let mouth = document.createElement('div');
                    mouth.classList.add('mouth');
                    block.appendChild(mouth);
                    player = block;
                    playerMouth = mouth;
                    break;
                case 3:
                    block.classList.add('enemy');
                    break;
                default:
                    block.classList.add('point');
                    block.style.height = '1vh';
                    block.style.width = '1vh';
            }
            main.appendChild(block);
        }
    }


    const newEnemies = document.querySelectorAll('.enemy');
    for (let enemy of newEnemies) {
        enemymovement(enemy);
    }


    startbutton.addEventListener('click', () => {
        startbutton.style.visibility = 'hidden';
        upPressed = downPressed = leftPressed = rightPressed = false;
        currentlyPressedKeys.clear();
        start = true;
    });

}

let score = 0;
function points() {
    const points = document.querySelectorAll('.point');
    const position = player.getBoundingClientRect();

    for (let i = 0; i < points.length; i++) {
        let positionvar = points[i].getBoundingClientRect();
        if (
            position.right > positionvar.left &&
            position.left < positionvar.right &&
            position.bottom > positionvar.top &&
            position.top < positionvar.bottom
        ) {
            points[i].classList.remove('point');
            const p = document.querySelector('.score p');
            score++;
            p.innerHTML = score;

        }

    }
    if (points.length === 0) {
        nextlevel()
    }

}

let HitCooldown = false
function hasenemy() {
    const enemies = document.querySelectorAll('.enemy');
    const playerBox = player.getBoundingClientRect();

    for (let enemy of enemies) {
        const enemyBox = enemy.getBoundingClientRect();
        if (
            playerBox.right > enemyBox.left &&
            playerBox.left < enemyBox.right &&
            playerBox.bottom > enemyBox.top &&
            playerBox.top < enemyBox.bottom
        ) {
            if (!HitCooldown) {
                if (lives == 1) {
                    player.classList.add('dead');
                    lives = 0;
                    setTimeout(() => {
                        endgame();
                    }, 2000);
                } else {
                    player.classList.add('hit');
                    removelife();
                    damagetaken = false;
                    HitCooldown = true;

                    setTimeout(() => {
                        player.classList.remove('hit');
                    }, 1500);

                    setTimeout(() => {
                        damagetaken = true;
                        HitCooldown = false;
                    }, 2500);
                }
            }
            break;
        }
    }
}


document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        if (!GameEnded && start) {

            start = false;
            paused = true;

            const message = startbutton.querySelector('h1');
            if (message) {
                message.textContent = 'Resume';
            }

            startbutton.style.visibility = 'visible';

            startbutton.addEventListener('click', resumeGame, { once: true });
        }
    }
});

function resumeGame() {
    start = true;
    paused = false;
    startbutton.style.visibility = 'hidden';

    clearAllEnemyIntervals();

    const enemies = document.querySelectorAll('.enemy');
    for (let enemy of enemies) {
        enemymovement(enemy);
    }
}

function clearAllEnemyIntervals() {
    for (let intervalID of enemyIntervals) {
        clearInterval(intervalID);
    }
    enemyIntervals = [];
}




function enemymovement(enemy) {
    let top = 0;
    let left = 0;

    if (enemy.dataset.top && enemy.dataset.left) {
        top = parseInt(enemy.dataset.top);
        left = parseInt(enemy.dataset.left);
    } else {
        enemy.dataset.top = top;
        enemy.dataset.left = left;
    }

    let direction = Math.ceil(Math.random() * 4);

    const intervalID = setInterval(() => {
        if (!start) return;

        const pos = enemy.getBoundingClientRect();
        let canMove = false;

        let dx = 0, dy = 0;

        switch (direction) {
            case 1:
                dy = -1;
                break;
            case 2:
                dy = 1;
                break;
            case 3:
                dx = -1;
                break;
            case 4:
                dx = 1;
                break;
        }

        if (dx !== 0) {
            const newX = dx < 0 ? pos.left + dx : pos.right + dx;
            checkpoints = [document.elementFromPoint(newX, pos.top), document.elementFromPoint(newX, pos.top + pos.height / 2), document.elementFromPoint(newX, pos.bottom)];
        } else {
            const newY = dy < 0 ? pos.top + dy : pos.bottom + dy;
            checkpoints = [document.elementFromPoint(pos.left, newY), document.elementFromPoint(pos.left + pos.width / 2, newY), document.elementFromPoint(pos.right, newY)];
        }

        const newLeft = pos.left + dx;
        const newTop = pos.top + dy;

        const check1 = document.elementFromPoint(newLeft, newTop);
        const check2 = document.elementFromPoint(newLeft + enemy.offsetWidth, newTop + enemy.offsetHeight);

        if (
            check1 && !check1.classList.contains('wall') &&
            check2 && !check2.classList.contains('wall')
        ) {
            top += dy;
            left += dx;
            enemy.style.top = `${top}px`;
            enemy.style.left = `${left}px`;
            enemy.dataset.top = top;
            enemy.dataset.left = left;
            canMove = true;
        }

        if (checkpoints.every(point => point && !point.classList.contains('wall'))) {
            top += dy;
            left += dx;
            enemy.style.top = `${top}px`;
            enemy.style.left = `${left}px`;
            enemy.dataset.top = top;
            enemy.dataset.left = left;
            canMove = true;
        }

        if (!canMove) {
            direction = Math.ceil(Math.random() * 4);
        }

    }, 30);

    enemyIntervals.push(intervalID);
}


function addlife() {
    const li = document.createElement('li');
    const ul = document.querySelector('.lives ul');
    ul.appendChild(li)
    lives++;
}


function removelife() {
    const li = document.querySelector('.lives li')
    if (li) {
        li.parentNode.removeChild(li)
        lives--;
    }
    if (lives <= 0) {
        endgame();
    }
}

function EndGame() {
    const PlayerName = prompt('Enter your name')
    pointscore(PlayerName, score);
    Leaderboard();

}

function pointscore(name, score) {
    let scores = JSON.parse(localStorage.getItem("leaderboard")) || [];
    scores.push({ name, score });
    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0,5);
    localStorage.setItem("leaderboard", JSON.stringify(scores));
}

function Leaderboard() {
    const leaderboard = JSON.parse(localStorage.getItem('leaderboard')) || [];

    const ol = document.querySelector('.leaderboard ol');
    ol.innerHTML = "";

    leaderboard.forEach(entry => {
        const li = document.createElement('li');
        li.textContent = `${entry.name}.........${entry.score}`;
        ol.appendChild(li);
    });
}

Leaderboard()


const colorPanel = document.createElement('div');
colorPanel.style.position = 'fixed';
colorPanel.style.top = '10px';
colorPanel.style.right = '10px';
colorPanel.style.padding = '10px';
colorPanel.style.background = 'rgba(0, 0, 0, 0.7)';
colorPanel.style.color = 'white';
colorPanel.style.border = '1px solid #ccc';
colorPanel.style.borderRadius = '8px';
colorPanel.style.zIndex = '1000';
colorPanel.innerHTML = `
  <label>Esc to toggle</label><br>
  <label>Player Color: <input type="color" id="playerColor" value="#ffff00"></label><br>
  <label>Enemy Color: <input type="color" id="enemyColor" value="#ff0000"></label><br>
  <label>Wall Color: <input type="color" id="wallColor" value="#0000ff"></label><br>
  <button id="applyColors" style="font-size: 20px">Apply</button>

`;

document.body.appendChild(colorPanel);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        colorPanel.style.display = (colorPanel.style.display === 'none') ? 'block' : 'none';
    }
});



document.getElementById('applyColors').addEventListener('click', () => {
    const playerColor = document.getElementById('playerColor').value;
    const enemyColor = document.getElementById('enemyColor').value;
    const wallColor = document.getElementById('wallColor').value;


    const player = document.getElementById('player');
    if (player) player.style.backgroundColor = playerColor;


    document.querySelectorAll('.enemy').forEach(enemy => {
        enemy.style.backgroundColor = enemyColor;
    });
    document.querySelectorAll('.wall').forEach(wall => {
        wall.style.backgroundColor = wallColor;
    });

});




