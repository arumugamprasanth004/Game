/**
 * Game Engine Module - Core game logic for Tic Tac Toe
 * Handles game state, move validation, win/draw detection
 */

const GameEngine = (function() {
    'use strict';

    // Game state object
    let gameState = {
        board: [
            ['', '', ''],
            ['', '', ''],
            ['', '', '']
        ],
        currentPlayer: 'X',
        status: 'playing', // 'playing', 'won', 'draw'
        winner: null,
        winningCells: [],
        moveCount: 0
    };

    // Session scorecard - tracks wins for multiple games
    let sessionScore = {
        playerX: 0,
        playerO: 0,
        draws: 0,
        gamesPlayed: 0,
        gameHistory: [] // Store last 5 games
    };

    /**
     * Initialize a new game
     * @returns {Object} Initial game state
     */
    function initializeGame() {
        gameState = {
            board: [
                ['', '', ''],
                ['', '', ''],
                ['', '', '']
            ],
            currentPlayer: 'X',
            status: 'playing',
            winner: null,
            winningCells: [],
            moveCount: 0
        };
        return { ...gameState };
    }

    /**
     * Get current player
     * @returns {string} Current player ('X' or 'O')
     */
    function getCurrentPlayer() {
        return gameState.currentPlayer;
    }

    /**
     * Get current move count
     * @returns {number} Number of moves made in current game
     */
    function getMoveCount() {
        return gameState.moveCount;
    }

    /**
     * Get current session score
     * @returns {Object} Session score with player wins, draws, and game history
     */
    function getSessionScore() {
        return {
            playerX: sessionScore.playerX,
            playerO: sessionScore.playerO,
            draws: sessionScore.draws,
            gamesPlayed: sessionScore.gamesPlayed,
            gameHistory: [...sessionScore.gameHistory]
        };
    }

    /**
     * Update session score when a game ends
     * @param {string|null} winner - Winner of the game ('X', 'O', or null for draw)
     */
    function updateSessionScore(winner) {
        sessionScore.gamesPlayed++;
        
        const gameResult = {
            gameNumber: sessionScore.gamesPlayed,
            winner: winner,
            timestamp: new Date().toLocaleTimeString()
        };

        if (winner === 'X') {
            sessionScore.playerX++;
        } else if (winner === 'O') {
            sessionScore.playerO++;
        } else {
            sessionScore.draws++;
        }

        // Add to game history (keep only last 5 games)
        sessionScore.gameHistory.push(gameResult);
        if (sessionScore.gameHistory.length > 5) {
            sessionScore.gameHistory.shift(); // Remove oldest game
        }
    }

    /**
     * Reset session score
     */
    function resetSessionScore() {
        sessionScore = {
            playerX: 0,
            playerO: 0,
            draws: 0,
            gamesPlayed: 0,
            gameHistory: []
        };
    }

    /**
     * Get current game state
     * @returns {Object} Copy of current game state
     */
    function getGameState() {
        return {
            board: gameState.board.map(row => [...row]),
            currentPlayer: gameState.currentPlayer,
            status: gameState.status,
            winner: gameState.winner,
            winningCells: [...gameState.winningCells],
            moveCount: gameState.moveCount
        };
    }
    
    /**
     * Make a move on the game board
     * @param {number} row - Row index (0-2)
     * @param {number} col - Column index (0-2)
     * @param {string} player - Player making the move ('X' or 'O')
     * @returns {Object} Move result with validity and game status
     */
    function makeMove(row, col, player) {
        // Validate coordinates
        if (row < 0 || row > 2 || col < 0 || col > 2) {
            return {
                valid: false,
                gameEnded: false,
                result: null,
                winningCells: []
            };
        }

        // Check if game is already over
        if (gameState.status !== 'playing') {
            return {
                valid: false,
                gameEnded: true,
                result: {
                    type: gameState.status === 'won' ? 'win' : 'draw',
                    winner: gameState.winner,
                    message: gameState.status === 'won' 
                        ? `Player ${gameState.winner} wins!` 
                        : "It's a draw!"
                },
                winningCells: [...gameState.winningCells]
            };
        }

        // Check if cell is already occupied
        if (gameState.board[row][col] !== '') {
            return {
                valid: false,
                gameEnded: false,
                result: null,
                winningCells: []
            };
        }

        // Check if it's the correct player's turn
        if (player !== gameState.currentPlayer) {
            return {
                valid: false,
                gameEnded: false,
                result: null,
                winningCells: []
            };
        }

        // Make the move
        gameState.board[row][col] = player;
        gameState.moveCount++;

        // Check for win condition
        const winResult = checkWinCondition(gameState.board);
        if (winResult.hasWin) {
            gameState.status = 'won';
            gameState.winner = winResult.winner;
            gameState.winningCells = winResult.winningCells;
            
            // Update session score
            updateSessionScore(winResult.winner);
            
            return {
                valid: true,
                gameEnded: true,
                result: {
                    type: 'win',
                    winner: winResult.winner,
                    message: `Player ${winResult.winner} wins!`
                },
                winningCells: winResult.winningCells
            };
        }

        // Check for draw condition
        if (checkDrawCondition(gameState.board)) {
            gameState.status = 'draw';
            
            // Update session score for draw
            updateSessionScore(null);
            
            return {
                valid: true,
                gameEnded: true,
                result: {
                    type: 'draw',
                    winner: null,
                    message: "It's a draw!"
                },
                winningCells: []
            };
        }

        // Switch players
        gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';

        return {
            valid: true,
            gameEnded: false,
            result: null,
            winningCells: []
        };
    }

    /**
     * Check for win condition on the board
     * @param {Array<Array<string>>} board - Current board state
     * @returns {Object} Win result with winner and winning cells
     */
    function checkWinCondition(board) {
        // Check rows
        for (let row = 0; row < 3; row++) {
            if (board[row][0] !== '' && 
                board[row][0] === board[row][1] && 
                board[row][1] === board[row][2]) {
                return {
                    hasWin: true,
                    winner: board[row][0],
                    winningCells: [
                        { row: row, col: 0 },
                        { row: row, col: 1 },
                        { row: row, col: 2 }
                    ]
                };
            }
        }

        // Check columns
        for (let col = 0; col < 3; col++) {
            if (board[0][col] !== '' && 
                board[0][col] === board[1][col] && 
                board[1][col] === board[2][col]) {
                return {
                    hasWin: true,
                    winner: board[0][col],
                    winningCells: [
                        { row: 0, col: col },
                        { row: 1, col: col },
                        { row: 2, col: col }
                    ]
                };
            }
        }

        // Check main diagonal (top-left to bottom-right)
        if (board[0][0] !== '' && 
            board[0][0] === board[1][1] && 
            board[1][1] === board[2][2]) {
            return {
                hasWin: true,
                winner: board[0][0],
                winningCells: [
                    { row: 0, col: 0 },
                    { row: 1, col: 1 },
                    { row: 2, col: 2 }
                ]
            };
        }

        // Check anti-diagonal (top-right to bottom-left)
        if (board[0][2] !== '' && 
            board[0][2] === board[1][1] && 
            board[1][1] === board[2][0]) {
            return {
                hasWin: true,
                winner: board[0][2],
                winningCells: [
                    { row: 0, col: 2 },
                    { row: 1, col: 1 },
                    { row: 2, col: 0 }
                ]
            };
        }

        return {
            hasWin: false,
            winner: null,
            winningCells: []
        };
    }

    /**
     * Check for draw condition (board full with no winner)
     * @param {Array<Array<string>>} board - Current board state
     * @returns {boolean} True if game is a draw
     */
    function checkDrawCondition(board) {
        // Check if board is full
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                if (board[row][col] === '') {
                    return false; // Board not full
                }
            }
        }
        
        // Board is full, check if there's no winner
        return !checkWinCondition(board).hasWin;
    }

    /**
     * Reset the game to initial state
     * @returns {Object} Reset game state
     */
    function resetGame() {
        return initializeGame();
    }

    // Public API
    return {
        initializeGame,
        makeMove,
        checkWinCondition,
        checkDrawCondition,
        resetGame,
        getCurrentPlayer,
        getMoveCount,
        getGameState,
        getSessionScore,
        updateSessionScore,
        resetSessionScore
    };
})();