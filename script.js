const SIZE = 8;

const boardElement = document.getElementById("board");
const piecesElement = document.getElementById("pieces");
const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("best");
const restartButton = document.getElementById("restart");

let board = [];
let score = 0;
let selectedPiece = null;
let pieces = [];

const SHAPES = [

[[1]],

[[1,1]],

[[1],[1]],

[[1,1,1]],

[[1],[1],[1]],

[[1,1],[1,1]],

[[1,1,1],
 [0,1,0]],

[[1,0],
 [1,1]],

[[0,1],
 [1,1]],

[[1,1,1],
 [1,0,0]],

[[1,1,1],
 [0,0,1]]

];

function createBoard(){

    board = [];

    boardElement.innerHTML = "";

    for(let y=0;y<SIZE;y++){

        board[y]=[];

        for(let x=0;x<SIZE;x++){

            board[y][x]=0;

            const cell=document.createElement("div");

            cell.className="cell";

            cell.dataset.x=x;
            cell.dataset.y=y;

            cell.addEventListener("click",()=>placePiece(x,y));

            boardElement.appendChild(cell);

        }

    }

}

function randomShape(){

    return JSON.parse(
        JSON.stringify(
            SHAPES[Math.floor(Math.random()*SHAPES.length)]
        )
    );

}

function newPieces(){

    pieces=[];

    for(let i=0;i<3;i++){

        pieces.push(randomShape());

    }

    drawPieces();

}

function drawPieces() {
    piecesElement.innerHTML = "";

    pieces.forEach((shape, index) => {
        const pieceElement = document.createElement("div");
        pieceElement.className = "piece";

        if (shape === null) {
            pieceElement.classList.add("used");
            piecesElement.appendChild(pieceElement);
            return;
        }

        const pieceGrid = document.createElement("div");
        pieceGrid.className = "piece-grid";

        const columns = shape[0].length;

        pieceGrid.style.gridTemplateColumns = `repeat(${columns}, 22px)`;

        shape.forEach(row => {
            row.forEach(value => {
                const block = document.createElement("div");

                if (value === 1) {
                    block.className = "mini-block";
                } else {
                    block.className = "mini-empty";
                }

                pieceGrid.appendChild(block);
            });
        });

        pieceElement.appendChild(pieceGrid);

        pieceElement.addEventListener("click", () => {
            selectPiece(index);
        });

        piecesElement.appendChild(pieceElement);
    });
}

function selectPiece(index) {
    if (pieces[index] === null) {
        return;
    }

    selectedPiece = index;

    document.querySelectorAll(".piece").forEach((piece, pieceIndex) => {
        piece.classList.toggle("selected", pieceIndex === index);
    });

    showMessage("Tahtada yerleştirmek istediğin kareye dokun.");
}

function canPlace(shape, startX, startY) {
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x] === 1) {
                const boardX = startX + x;
                const boardY = startY + y;

                if (
                    boardX < 0 ||
                    boardX >= SIZE ||
                    boardY < 0 ||
                    boardY >= SIZE
                ) {
                    return false;
                }

                if (board[boardY][boardX] === 1) {
                    return false;
                }
            }
        }
    }

    return true;
}

function placePiece(startX, startY) {
    if (selectedPiece === null) {
        showMessage("Önce aşağıdan bir blok seç.");
        return;
    }

    const shape = pieces[selectedPiece];

    if (!shape) {
        return;
    }

    if (!canPlace(shape, startX, startY)) {
        showMessage("Bu blok buraya sığmıyor!");
        shakeBoard();
        return;
    }

    let blockCount = 0;

    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {
            if (shape[y][x] === 1) {
                board[startY + y][startX + x] = 1;
                blockCount++;
            }
        }
    }

    score += blockCount * 10;

    pieces[selectedPiece] = null;
    selectedPiece = null;

    updateBoard();
    updateScore();
    drawPieces();

    clearCompletedLines();

    if (pieces.every(piece => piece === null)) {
        setTimeout(() => {
            newPieces();
            checkGameOver();
        }, 350);
    } else {
        checkGameOver();
    }
}

function updateBoard() {
    const cells = document.querySelectorAll(".cell");

    cells.forEach(cell => {
        const x = Number(cell.dataset.x);
        const y = Number(cell.dataset.y);

        cell.classList.toggle("filled", board[y][x] === 1);
    });
}

function clearCompletedLines() {
    const completedRows = [];
    const completedColumns = [];

    for (let y = 0; y < SIZE; y++) {
        const rowCompleted = board[y].every(value => value === 1);

        if (rowCompleted) {
            completedRows.push(y);
        }
    }

    for (let x = 0; x < SIZE; x++) {
        let columnCompleted = true;

        for (let y = 0; y < SIZE; y++) {
            if (board[y][x] === 0) {
                columnCompleted = false;
                break;
            }
        }

        if (columnCompleted) {
            completedColumns.push(x);
        }
    }

    const totalLines = completedRows.length + completedColumns.length;

    if (totalLines === 0) {
        showMessage("Güzel hamle! 🎯");
        return;
    }

    animateCompletedLines(completedRows, completedColumns);

    setTimeout(() => {
        completedRows.forEach(y => {
            for (let x = 0; x < SIZE; x++) {
                board[y][x] = 0;
            }
        });

        completedColumns.forEach(x => {
            for (let y = 0; y < SIZE; y++) {
                board[y][x] = 0;
            }
        });

        score += totalLines * 100;

        if (totalLines >= 2) {
            score += totalLines * 50;
            showMessage(`🔥 ${totalLines} satır birden! Combo!`);
        } else {
            showMessage("💥 Satır temizlendi!");
        }

        updateBoard();
        updateScore();
        checkGameOver();
    }, 350);
}

function animateCompletedLines(rows, columns) {
    const cells = document.querySelectorAll(".cell");

    cells.forEach(cell => {
        const x = Number(cell.dataset.x);
        const y = Number(cell.dataset.y);

        if (rows.includes(y) || columns.includes(x)) {
            cell.classList.add("clear");

            setTimeout(() => {
                cell.classList.remove("clear");
            }, 400);
        }
    });
}

function canAnyPieceFit() {
    const availablePieces = pieces.filter(piece => piece !== null);

    for (const shape of availablePieces) {
        for (let y = 0; y < SIZE; y++) {
            for (let x = 0; x < SIZE; x++) {
                if (canPlace(shape, x, y)) {
                    return true;
                }
            }
        }
    }

    return false;
}

function checkGameOver() {
    if (canAnyPieceFit()) {
        return;
    }

    showMessage("😢 Oyun bitti!");

    setTimeout(() => {
        alert(`Oyun bitti!\nSkorun: ${score}`);
    }, 300);
}

function updateScore() {
    scoreElement.textContent = score;

    const oldBest = Number(localStorage.getItem("blockBest")) || 0;

    if (score > oldBest) {
        localStorage.setItem("blockBest", score);
        bestElement.textContent = score;
    } else {
        bestElement.textContent = oldBest;
    }
}

function showMessage(text) {
    let message = document.getElementById("message");

    if (!message) {
        message = document.createElement("div");
        message.id = "message";

        piecesElement.insertAdjacentElement("afterend", message);
    }

    message.textContent = text;
}

function shakeBoard() {
    boardElement.animate(
        [
            { transform: "translateX(0)" },
            { transform: "translateX(-7px)" },
            { transform: "translateX(7px)" },
            { transform: "translateX(-7px)" },
            { transform: "translateX(0)" }
        ],
        {
            duration: 300
        }
    );
}

function restartGame() {
    score = 0;
    selectedPiece = null;

    createBoard();
    newPieces();
    updateScore();

    showMessage("Bir blok seç ve tahtaya yerleştir! 🧩");
}

restartButton.addEventListener("click", restartGame);

restartGame();