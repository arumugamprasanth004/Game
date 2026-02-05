/**
 * Main Application - Initializes and coordinates the Tic Tac Toe game
 * Connects Game Engine and UI Controller modules
 */

(function() {
    'use strict';

    /**
     * Handle cell click events
     * @param {number} row - Row index of clicked cell
     * @param {number} col - Column index of clicked cell
     */
    function handleCellClick(row, col) {
        const currentPlayer = GameEngine.getCurrentPlayer();
        const moveResult = GameEngine.makeMove(row, col, currentPlayer);
        
        if (moveResult.valid) {
            // Update UI with new game state
            const gameState = GameEngine.getGameState();
            UIController.renderBoard(gameState);
            
            if (moveResult.gameEnded) {
                // Game ended - show result
                UIController.displayGameResult(moveResult.result);
                
                // Highlight winning cells if there's a winner
                if (moveResult.winningCells && moveResult.winningCells.length > 0) {
                    UIController.highlightWinningCells(moveResult.winningCells);
                }
                
                // Update scorecard after game ends
                const sessionScore = GameEngine.getSessionScore();
                UIController.updateScorecard(sessionScore);
            } else {
                // Game continues - update player display
                UIController.updatePlayerDisplay(GameEngine.getCurrentPlayer());
            }
        } else {
            // Invalid move - show feedback
            UIController.showInvalidMoveEffect(row, col);
        }
    }

    /**
     * Handle reset button clicks
     */
    function handleResetClick() {
        // Reset game state
        GameEngine.resetGame();
        
        // Reset UI
        const gameState = GameEngine.getGameState();
        UIController.renderBoard(gameState);
        UIController.updatePlayerDisplay(GameEngine.getCurrentPlayer());
        UIController.resetDisplay();
        
        // Update scorecard display
        const sessionScore = GameEngine.getSessionScore();
        UIController.updateScorecard(sessionScore);
    }

    /**
     * Handle reset session button clicks
     */
    function handleResetSessionClick() {
        // Reset session score
        GameEngine.resetSessionScore();
        
        // Reset current game
        GameEngine.resetGame();
        
        // Reset UI
        const gameState = GameEngine.getGameState();
        UIController.renderBoard(gameState);
        UIController.updatePlayerDisplay(GameEngine.getCurrentPlayer());
        UIController.resetDisplay();
        
        // Update scorecard display
        const sessionScore = GameEngine.getSessionScore();
        UIController.updateScorecard(sessionScore);
    }

    /**
     * Initialize the application
     */
    function initializeApp() {
        // Initialize UI elements
        UIController.initializeElements();
        
        // Initialize game
        GameEngine.initializeGame();
        
        // Render initial state
        const gameState = GameEngine.getGameState();
        UIController.renderBoard(gameState);
        UIController.updatePlayerDisplay(GameEngine.getCurrentPlayer());
        
        // Attach event listeners
        UIController.attachEventListeners(handleCellClick, handleResetClick, handleResetSessionClick);
        
        // Initialize scorecard display
        const sessionScore = GameEngine.getSessionScore();
        UIController.updateScorecard(sessionScore);
        
        console.log('Tic Tac Toe game initialized successfully!');
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeApp);
    } else {
        initializeApp();
    }
})();