const grid = document.getElementById("sudoku-grid");

const cells = [];

function highlightCells(activeRow, activeCol) {

    // Remove previous highlighting
    cells.forEach(row => {
        row.forEach(cell => {
            cell.classList.remove("highlight");
            cell.classList.remove("selected");
        });
    });

    // Highlight row
    for (let c = 0; c < 9; c++) {
        cells[activeRow][c].classList.add("highlight");
    }

    // Highlight column
    for (let r = 0; r < 9; r++) {
        cells[r][activeCol].classList.add("highlight");
    }

    // Highlight selected cell
    cells[activeRow][activeCol].classList.remove("highlight");
    cells[activeRow][activeCol].classList.add("selected");
}

function validateBoard() {

    // Remove previous errors
    cells.forEach(row => {
        row.forEach(cell => {
            cell.classList.remove("invalid");
        });
    });

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            const current = cells[row][col];

            if (current.value === "")
                continue;

            // Check Row
            for (let c = 0; c < 9; c++) {

                if (c === col) continue;

                if (cells[row][c].value === current.value) {

                    current.classList.add("invalid");
                    cells[row][c].classList.add("invalid");

                }
            }

            // Check Column
            for (let r = 0; r < 9; r++) {

                if (r === row) continue;

                if (cells[r][col].value === current.value) {

                    current.classList.add("invalid");
                    cells[r][col].classList.add("invalid");

                }
            }

            // Check 3x3 Box
            const startRow = Math.floor(row / 3) * 3;
            const startCol = Math.floor(col / 3) * 3;

            for (let r = startRow; r < startRow + 3; r++) {

                for (let c = startCol; c < startCol + 3; c++) {

                    if (r === row && c === col)
                        continue;

                    if (cells[r][c].value === current.value) {

                        current.classList.add("invalid");
                        cells[r][c].classList.add("invalid");

                    }
                }
            }

        }

    }

}

// Create 9x9 Grid
for (let row = 0; row < 9; row++) {

    cells[row] = [];

    for (let col = 0; col < 9; col++) {

        const cell = document.createElement("input");

        cell.type = "text";
        cell.maxLength = 1;

        cell.dataset.row = row;
        cell.dataset.col = col;

        cell.addEventListener("focus", function () {
            highlightCells(row, col);
        });

        // Restrict input to digits 1-9
        cell.addEventListener("input", function () {

            this.value = this.value.replace(/[^1-9]/g, "");
            validateBoard();

            // Auto move to next cell
            if (this.value !== "") {

                let nextRow = row;
                let nextCol = col + 1;

                if (nextCol === 9) {
                    nextCol = 0;
                    nextRow++;
                }

                if (nextRow < 9) {
                    cells[nextRow][nextCol].focus();
                }
            }

        });

        // Keyboard Navigation
        cell.addEventListener("keydown", function (e) {

            switch (e.key) {

                case "ArrowUp":
                    if (row > 0)
                        cells[row - 1][col].focus();
                    e.preventDefault();
                    break;

                case "ArrowDown":
                    if (row < 8)
                        cells[row + 1][col].focus();
                    e.preventDefault();
                    break;

                case "ArrowLeft":
                    if (col > 0)
                        cells[row][col - 1].focus();
                    e.preventDefault();
                    break;

                case "ArrowRight":
                    if (col < 8)
                        cells[row][col + 1].focus();
                    e.preventDefault();
                    break;

                case "Backspace":

                    if (cell.value === "") {

                        if (col > 0)
                            cells[row][col - 1].focus();

                    }

                    break;
            }

        });

        // Add Thick Sudoku Borders

        if (row % 3 === 0)
            cell.classList.add("top-border");

        if (col % 3 === 0)
            cell.classList.add("left-border");

        if (row === 8)
            cell.classList.add("bottom-border");

        if (col === 8)
            cell.classList.add("right-border");

        grid.appendChild(cell);

        cells[row][col] = cell;

    }

}

const solveBtn = document.getElementById("solveBtn");

solveBtn.addEventListener("click", solveSudoku);

function getBoard() {

    const board = [];

    for (let row = 0; row < 9; row++) {

        board[row] = [];

        for (let col = 0; col < 9; col++) {

            const value = cells[row][col].value;

            if (value !== "") {
                cells[row][col].classList.add("original");
            }

            board[row][col] = value === "" ? 0 : parseInt(value);

        }

    }

    return board;

}

async function solveSudoku() {

    const board = getBoard();

    const response = await fetch("/solve", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            board: board
        })

    });

    const data = await response.json();

    if (data.success) {

        updateBoard(data.board);

    }

    else {

        alert("No Solution Found");

    }

}

function updateBoard(board) {

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            cells[row][col].value = board[row][col];

            // Only color cells that were originally blank
            if (!cells[row][col].classList.contains("original")) {

                cells[row][col].classList.add("solved");

            }

        }

    }

}

const clearBtn = document.getElementById("clearBtn");

clearBtn.addEventListener("click", clearBoard);

function clearBoard() {

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            const cell = cells[row][col];

            cell.value = "";

            // Remove styling
            cell.classList.remove("original");
            cell.classList.remove("solved");
            cell.classList.remove("invalid");
            cell.classList.remove("highlight");
            cell.classList.remove("selected");

            // Make editable again
            cell.readOnly = false;
        }
    }
}