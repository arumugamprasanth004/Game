/**
 * UI Controller Module - Handles DOM manipulation and user interactions
 * Manages visual updates and event handling for the Tic Tac Toe game
 */

const UIController = (function() {
    'use strict';

    // DOM element references
    let elements = {};

    /**
     * Initialize UI elements and cache DOM references
     */
    function initializeElements() {
        elements = {
            gameBoard: document.getElementById('game-board'),
            currentPlayer: document.getElementById('current-player'),
            gameResult: document.getElementById('game-result'),
            resetButton: document.getElementById('reset-button'),
            resetSessionButton: document.getElementById('reset-session-button'),
            scoreX: document.getElementById('score-x'),
            scoreO: document.getElementById('score-o'),
            scoreDraws: document.getElementById('score-draws'),
            gamesPlayed: document.getElementById('games-played'),
            historyList: document.getElementById('history-list')
        };
    }

    /**
     * Render the game board based on current game state
     * @param {Object} gameState - Current game state
     */
    function renderBoard(gameState) {
        if (!elements.gameBoard) return;

        // Clear existing board
        elements.gameBoard.innerHTML = '';

        // Create 3x3 grid of cells
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // Set cell content and styling
                const cellValue = gameState.board[row][col];
                if (cellValue !== '') {
                    cell.textContent = cellValue;
                    cell.classList.add('occupied');
                    cell.classList.add(cellValue.toLowerCase());
                }

                // Check if this cell is part of winning combination
                const isWinningCell = gameState.winningCells.some(
                    winCell => winCell.row === row && winCell.col === col
                );
                if (isWinningCell) {
                    cell.classList.add('winning');
                }

                elements.gameBoard.appendChild(cell);
            }
        }
    }

    /**
     * Update the current player display
     * @param {string} currentPlayer - Current player ('X' or 'O')
     */
    function updatePlayerDisplay(currentPlayer) {
        if (!elements.currentPlayer) return;
        
        elements.currentPlayer.textContent = `Player ${currentPlayer}'s Turn`;
    }

    /**
     * Display game result (win or draw)
     * @param {Object} result - Game result object
     */
    function displayGameResult(result) {
        if (!elements.gameResult) return;

        elements.gameResult.innerHTML = '';
        
        if (result) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `result-message ${result.type}`;
            messageDiv.textContent = result.message;
            elements.gameResult.appendChild(messageDiv);

            // Show celebration popup for wins
            if (result.type === 'win') {
                showCelebrationPopup(result.winner);
            }
        }
    }

    /**
     * Show celebration popup with emojis for win
     * @param {string} winner - Winning player ('X' or 'O')
     */
    function showCelebrationPopup(winner) {
        // Create popup overlay
        const overlay = document.createElement('div');
        overlay.className = 'celebration-overlay';
        
        // Create popup content
        const popup = document.createElement('div');
        popup.className = 'celebration-popup';
        
        // Add celebration content
        const celebrationEmojis = ['🎉', '🏆', '🎊', '✨', '🥳'];
        const randomEmoji = celebrationEmojis[Math.floor(Math.random() * celebrationEmojis.length)];
        
        popup.innerHTML = `
            <div class="celebration-emoji">${randomEmoji}</div>
            <div class="celebration-title">Congratulations!</div>
            <div class="celebration-winner">Player ${winner} Wins!</div>
            <div class="celebration-emojis">🎉 🏆 🎊 ✨ 🥳</div>
            <button class="celebration-close">Continue</button>
        `;
        
        overlay.appendChild(popup);
        document.body.appendChild(overlay);
        
        // Add click handler to close popup
        const closeButton = popup.querySelector('.celebration-close');
        closeButton.addEventListener('click', () => {
            document.body.removeChild(overlay);
        });
        
        // Auto-close after 5 seconds
        setTimeout(() => {
            if (document.body.contains(overlay)) {
                document.body.removeChild(overlay);
            }
        }, 5000);
        
        // Add animation class after a brief delay
        setTimeout(() => {
            popup.classList.add('celebration-animate');
        }, 100);
    }

    /**
     * Highlight winning cells
     * @param {Array} winningCells - Array of winning cell positions
     */
    function highlightWinningCells(winningCells) {
        if (!elements.gameBoard || !winningCells.length) return;

        const cells = elements.gameBoard.querySelectorAll('.cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            
            const isWinningCell = winningCells.some(
                winCell => winCell.row === row && winCell.col === col
            );
            
            if (isWinningCell) {
                cell.classList.add('winning');
            }
        });
    }

    /**
     * Update the scorecard display
     * @param {Object} sessionScore - Session score object
     */
    function updateScorecard(sessionScore) {
        if (!elements.scoreX || !elements.scoreO || !elements.scoreDraws || 
            !elements.gamesPlayed || !elements.historyList) return;

        // Update score values
        elements.scoreX.textContent = sessionScore.playerX;
        elements.scoreO.textContent = sessionScore.playerO;
        elements.scoreDraws.textContent = sessionScore.draws;
        elements.gamesPlayed.textContent = sessionScore.gamesPlayed;

        // Update game history
        elements.historyList.innerHTML = '';
        
        if (sessionScore.gameHistory.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'history-empty';
            emptyMessage.textContent = 'No games played yet';
            elements.historyList.appendChild(emptyMessage);
        } else {
            sessionScore.gameHistory.forEach(game => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                
                const gameNumber = document.createElement('span');
                gameNumber.className = 'game-number';
                gameNumber.textContent = `Game ${game.gameNumber}`;
                
                const gameResult = document.createElement('span');
                gameResult.className = 'game-result-text';
                if (game.winner) {
                    gameResult.textContent = `Player ${game.winner} won`;
                    gameResult.classList.add(`winner-${game.winner.toLowerCase()}`);
                } else {
                    gameResult.textContent = 'Draw';
                    gameResult.classList.add('draw');
                }
                
                const gameTime = document.createElement('span');
                gameTime.className = 'game-time';
                gameTime.textContent = game.timestamp;
                
                historyItem.appendChild(gameNumber);
                historyItem.appendChild(gameResult);
                historyItem.appendChild(gameTime);
                
                elements.historyList.appendChild(historyItem);
            });
        }
    }

    /**
     * Attach event listeners to game elements
     * @param {Function} onCellClick - Callback for cell clicks
     * @param {Function} onResetClick - Callback for reset button clicks
     * @param {Function} onResetSessionClick - Callback for reset session button clicks
     */
    function attachEventListeners(onCellClick, onResetClick, onResetSessionClick) {
        if (!elements.gameBoard || !elements.resetButton || !elements.resetSessionButton) return;

        // Cell click handler
        elements.gameBoard.addEventListener('click', function(event) {
            if (event.target.classList.contains('cell')) {
                const row = parseInt(event.target.dataset.row);
                const col = parseInt(event.target.dataset.col);
                
                if (!isNaN(row) && !isNaN(col)) {
                    onCellClick(row, col);
                }
            }
        });

        // Reset button handler
        elements.resetButton.addEventListener('click', onResetClick);

        // Reset session button handler
        elements.resetSessionButton.addEventListener('click', onResetSessionClick);
    }

    /**
     * Reset the display to initial state
     */
    function resetDisplay() {
        if (elements.gameResult) {
            elements.gameResult.innerHTML = '';
        }
        
        if (elements.currentPlayer) {
            elements.currentPlayer.textContent = "Player X's Turn";
        }
    }

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    function showError(message) {
        console.error('Game Error:', message);
        // Could add visual error display here if needed
    }

    /**
     * Get cell element by coordinates
     * @param {number} row - Row index
     * @param {number} col - Column index
     * @returns {Element|null} Cell element or null if not found
     */
    function getCellElement(row, col) {
        if (!elements.gameBoard) return null;
        
        return elements.gameBoard.querySelector(
            `[data-row="${row}"][data-col="${col}"]`
        );
    }

    /**
     * Add visual feedback for invalid moves
     * @param {number} row - Row index
     * @param {number} col - Column index
     */
    function showInvalidMoveEffect(row, col) {
        const cell = getCellElement(row, col);
        if (cell) {
            cell.style.animation = 'shake 0.3s ease-in-out';
            setTimeout(() => {
                cell.style.animation = '';
            }, 300);
        }
    }

    // Public API
    return {
        initializeElements,
        renderBoard,
        updatePlayerDisplay,
        displayGameResult,
        highlightWinningCells,
        attachEventListeners,
        resetDisplay,
        showError,
        getCellElement,
        showInvalidMoveEffect,
        showCelebrationPopup,
        updateScorecard
    };
})();

// Add shake animation to CSS if not already present
if (!document.querySelector('style[data-ui-animations]')) {
    const style = document.createElement('style');
    style.setAttribute('data-ui-animations', 'true');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        /* Celebration popup styles */
        .celebration-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.3s ease-out;
        }
        
        .celebration-popup {
            background: white;
            border-radius: 20px;
            padding: 2rem;
            text-align: center;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            transform: scale(0.8);
            opacity: 0;
            transition: all 0.3s ease-out;
        }
        
        .celebration-popup.celebration-animate {
            transform: scale(1);
            opacity: 1;
        }
        
        .celebration-emoji {
            font-size: 4rem;
            margin-bottom: 1rem;
            animation: bounce 1s infinite;
        }
        
        .celebration-title {
            font-size: 2rem;
            font-weight: bold;
            color: #4a5568;
            margin-bottom: 0.5rem;
        }
        
        .celebration-winner {
            font-size: 1.5rem;
            font-weight: bold;
            color: #667eea;
            margin-bottom: 1rem;
        }
        
        .celebration-emojis {
            font-size: 1.5rem;
            margin-bottom: 1.5rem;
            animation: pulse 2s infinite;
        }
        
        .celebration-close {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 0.75rem 2rem;
            font-size: 1.1rem;
            font-weight: bold;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        
        .celebration-close:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-20px); }
            60% { transform: translateY(-10px); }
        }
    `;
    document.head.appendChild(style);
}