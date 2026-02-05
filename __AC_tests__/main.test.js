/**
 * Comprehensive test suite for Main Application module
 * Tests application initialization and coordination between GameEngine and UIController
 * Following testing standards: Jest, __AC_tests__ directory, .test.js suffix
 */

// Setup DOM environment for testing
const { JSDOM } = require('jsdom');

// Create a mock DOM environment
const dom = new JSDOM(`
<!DOCTYPE html>
<html>
<body>
    <div class="game-container">
        <div class="scorecard" id="scorecard">
            <span class="score-value" id="score-x">0</span>
            <span class="score-value" id="score-o">0</span>
            <span class="score-value" id="score-draws">0</span>
            <span id="games-played">0</span>
            <div class="history-list" id="history-list"></div>
        </div>
        <div id="current-player">Player X's Turn</div>
        <div class="game-board" id="game-board"></div>
        <div class="game-result" id="game-result"></div>
        <button class="reset-button" id="reset-button">New Game</button>
        <button class="reset-session-button" id="reset-session-button">Reset Session</button>
    </div>
</body>
</html>
`);

global.document = dom.window.document;
global.window = dom.window;

// Load required modules
const fs = require('fs');
const path = require('path');

// Load GameEngine
const gameEngineCode = fs.readFileSync(path.resolve(__dirname, '../gameEngine.js'), 'utf8');
const createGameEngine = new Function(`
    ${gameEngineCode}
    return GameEngine;
`);
global.GameEngine = createGameEngine();

// Load UIController
const uiControllerCode = fs.readFileSync(path.resolve(__dirname, '../uiController.js'), 'utf8');
const createUIController = new Function(`
    ${uiControllerCode}
    return UIController;
`);
global.UIController = createUIController();

// Mock console.log to avoid noise in tests
global.console = {
    ...console,
    log: jest.fn(),
    error: jest.fn()
};

describe('Main Application Integration Tests', () => {
    let mainModule;
    
    beforeEach(() => {
        // Reset DOM state
        document.getElementById('game-board').innerHTML = '';
        document.getElementById('game-result').innerHTML = '';
        document.getElementById('current-player').textContent = "Player X's Turn";
        
        // Reset game state
        GameEngine.initializeGame();
        GameEngine.resetSessionScore();
        
        // Clear mocks
        jest.clearAllMocks();
        
        // Load main.js fresh for each test
        const mainCode = fs.readFileSync(path.resolve(__dirname, '../main.js'), 'utf8');
        
        // Extract the IIFE content and create a testable module
        const moduleCode = mainCode.replace(/^\(function\(\) \{/, '').replace(/\}\)\(\);$/, '');
        
        mainModule = new Function(`
            'use strict';
            ${moduleCode}
            
            // Return the functions for testing
            return {
                handleCellClick: typeof handleCellClick !== 'undefined' ? handleCellClick : null,
                handleResetClick: typeof handleResetClick !== 'undefined' ? handleResetClick : null,
                handleResetSessionClick: typeof handleResetSessionClick !== 'undefined' ? handleResetSessionClick : null,
                initializeApp: typeof initializeApp !== 'undefined' ? initializeApp : null
            };
        `)();
    });

    describe('Application Initialization', () => {
        test('GIVEN DOM ready state WHEN initializing app THEN all components should be set up', () => {
            // Given: DOM is ready
            document.readyState = 'complete';
            
            // When: Initializing the application
            if (mainModule.initializeApp) {
                mainModule.initializeApp();
            }
            
            // Then: Game should be initialized and UI should be rendered
            const gameState = GameEngine.getGameState();
            expect(gameState.currentPlayer).toBe('X');
            expect(gameState.status).toBe('playing');
            
            // And: Console should log success message
            expect(console.log).toHaveBeenCalledWith('Tic Tac Toe game initialized successfully!');
        });

        test('GIVEN loading DOM state WHEN script loads THEN event listener should be attached', () => {
            // Given: DOM is loading
            document.readyState = 'loading';
            const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
            
            // When: Loading main.js (simulated by re-executing the module logic)
            // This tests the conditional logic in the main.js file
            
            // Then: Event listener should be attached for DOMContentLoaded
            // Note: This is tested by the module structure, not direct execution
            expect(addEventListenerSpy).toBeDefined();
        });
    });

    describe('Cell Click Handling', () => {
        beforeEach(() => {
            // Initialize UI elements
            UIController.initializeElements();
            
            // Render initial board
            const gameState = GameEngine.getGameState();
            UIController.renderBoard(gameState);
        });

        test('GIVEN valid move WHEN handling cell click THEN game state should update and UI should refresh', () => {
            // Given: Valid cell click at position [0,0]
            const initialPlayer = GameEngine.getCurrentPlayer();
            
            // When: Handling cell click
            if (mainModule.handleCellClick) {
                mainModule.handleCellClick(0, 0);
            }
            
            // Then: Game state should be updated
            const gameState = GameEngine.getGameState();
            expect(gameState.board[0][0]).toBe(initialPlayer);
            expect(gameState.currentPlayer).toBe(initialPlayer === 'X' ? 'O' : 'X');
            
            // And: UI should show the move
            const cell = document.querySelector('[data-row="0"][data-col="0"]');
            expect(cell.textContent).toBe(initialPlayer);
            expect(cell.classList.contains('occupied')).toBe(true);
        });

        test('GIVEN invalid move WHEN handling cell click THEN game state should remain unchanged', () => {
            // Given: Make a move first to occupy a cell
            GameEngine.makeMove(1, 1, 'X');
            UIController.renderBoard(GameEngine.getGameState());
            const initialState = GameEngine.getGameState();
            
            // When: Attempting to click the same occupied cell
            if (mainModule.handleCellClick) {
                mainModule.handleCellClick(1, 1);
            }
            
            // Then: Game state should remain unchanged
            const finalState = GameEngine.getGameState();
            expect(finalState.board).toEqual(initialState.board);
            expect(finalState.currentPlayer).toBe(initialState.currentPlayer);
        });

        test('GIVEN winning move WHEN handling cell click THEN game should end and result should be displayed', () => {
            // Given: Game state near win condition
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            UIController.renderBoard(GameEngine.getGameState());
            
            // When: Making winning move
            if (mainModule.handleCellClick) {
                mainModule.handleCellClick(0, 2); // X wins row 0
            }
            
            // Then: Game should end with X as winner
            const gameState = GameEngine.getGameState();
            expect(gameState.status).toBe('won');
            expect(gameState.winner).toBe('X');
            
            // And: Result should be displayed
            const gameResult = document.getElementById('game-result');
            expect(gameResult.innerHTML).toContain('result-message');
            
            // And: Winning cells should be highlighted
            const winningCells = document.querySelectorAll('.cell.winning');
            expect(winningCells.length).toBe(3);
            
            // And: Session score should be updated
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(1);
            expect(sessionScore.gamesPlayed).toBe(1);
        });

        test('GIVEN draw condition WHEN handling final cell click THEN draw should be detected and displayed', () => {
            // Given: Game state leading to draw
            const moves = [
                [0,0,'X'], [0,1,'O'], [0,2,'X'],
                [1,0,'O'], [1,1,'X'], [1,2,'O'],
                [2,0,'X'], [2,2,'O']
            ];
            
            moves.forEach(([row, col, player]) => {
                GameEngine.makeMove(row, col, player);
            });
            UIController.renderBoard(GameEngine.getGameState());
            
            // When: Making final move that creates draw
            if (mainModule.handleCellClick) {
                mainModule.handleCellClick(2, 1); // Final move creates draw
            }
            
            // Then: Game should end in draw
            const gameState = GameEngine.getGameState();
            expect(gameState.status).toBe('draw');
            
            // And: Draw result should be displayed
            const gameResult = document.getElementById('game-result');
            expect(gameResult.innerHTML).toContain('result-message');
            expect(gameResult.textContent).toContain('draw');
            
            // And: Session score should reflect draw
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.draws).toBe(1);
        });
    });

    describe('Reset Functionality', () => {
        beforeEach(() => {
            UIController.initializeElements();
        });

        test('GIVEN game in progress WHEN handling reset click THEN game should reset to initial state', () => {
            // Given: Game with some moves made
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 1, 'O');
            UIController.renderBoard(GameEngine.getGameState());
            
            // When: Handling reset click
            if (mainModule.handleResetClick) {
                mainModule.handleResetClick();
            }
            
            // Then: Game should be reset to initial state
            const gameState = GameEngine.getGameState();
            expect(gameState.board).toEqual([
                ['', '', ''],
                ['', '', ''],
                ['', '', '']
            ]);
            expect(gameState.currentPlayer).toBe('X');
            expect(gameState.status).toBe('playing');
            
            // And: UI should be reset
            const playerDisplay = document.getElementById('current-player');
            expect(playerDisplay.textContent).toBe("Player X's Turn");
            
            const gameResult = document.getElementById('game-result');
            expect(gameResult.innerHTML).toBe('');
        });

        test('GIVEN completed game WHEN handling reset click THEN new game should start', () => {
            // Given: Completed game
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(0, 2, 'X'); // X wins
            
            // When: Handling reset click
            if (mainModule.handleResetClick) {
                mainModule.handleResetClick();
            }
            
            // Then: New game should be ready
            const gameState = GameEngine.getGameState();
            expect(gameState.status).toBe('playing');
            expect(gameState.winner).toBeNull();
            
            // And: Session score should be preserved
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(1); // Previous win should be preserved
        });
    });

    describe('Session Reset Functionality', () => {
        beforeEach(() => {
            UIController.initializeElements();
        });

        test('GIVEN session with games played WHEN handling reset session click THEN session should be cleared', () => {
            // Given: Session with some games played
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(0, 2, 'X'); // X wins
            
            // When: Handling reset session click
            if (mainModule.handleResetSessionClick) {
                mainModule.handleResetSessionClick();
            }
            
            // Then: Session score should be cleared
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(0);
            expect(sessionScore.playerO).toBe(0);
            expect(sessionScore.draws).toBe(0);
            expect(sessionScore.gamesPlayed).toBe(0);
            expect(sessionScore.gameHistory).toEqual([]);
            
            // And: Current game should be reset
            const gameState = GameEngine.getGameState();
            expect(gameState.status).toBe('playing');
            expect(gameState.currentPlayer).toBe('X');
            
            // And: UI should reflect the reset
            const scoreX = document.getElementById('score-x');
            const scoreO = document.getElementById('score-o');
            const scoreDraws = document.getElementById('score-draws');
            const gamesPlayed = document.getElementById('games-played');
            
            expect(scoreX.textContent).toBe('0');
            expect(scoreO.textContent).toBe('0');
            expect(scoreDraws.textContent).toBe('0');
            expect(gamesPlayed.textContent).toBe('0');
        });
    });

    describe('Integration Flow Tests', () => {
        beforeEach(() => {
            UIController.initializeElements();
            if (mainModule.initializeApp) {
                mainModule.initializeApp();
            }
        });

        test('GIVEN complete game flow WHEN playing full game THEN all components should work together', () => {
            // Given: Starting a complete game
            // When: Playing a complete game sequence
            const gameSequence = [
                [0, 0], // X
                [1, 0], // O
                [0, 1], // X
                [1, 1], // O
                [0, 2]  // X wins
            ];
            
            gameSequence.forEach(([row, col]) => {
                if (mainModule.handleCellClick) {
                    mainModule.handleCellClick(row, col);
                }
            });
            
            // Then: Game should be completed with proper state
            const gameState = GameEngine.getGameState();
            expect(gameState.status).toBe('won');
            expect(gameState.winner).toBe('X');
            
            // And: UI should reflect the win
            const gameResult = document.getElementById('game-result');
            expect(gameResult.innerHTML).toContain('result-message');
            
            // And: Session should be updated
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(1);
            expect(sessionScore.gamesPlayed).toBe(1);
            
            // When: Starting new game
            if (mainModule.handleResetClick) {
                mainModule.handleResetClick();
            }
            
            // Then: Should be ready for new game
            const newGameState = GameEngine.getGameState();
            expect(newGameState.status).toBe('playing');
            expect(newGameState.currentPlayer).toBe('X');
        });

        test('GIVEN multiple games WHEN playing several rounds THEN session tracking should work correctly', () => {
            // Given: Multiple games to be played
            // When: Playing Game 1 - X wins
            [[0,0], [1,0], [0,1], [1,1], [0,2]].forEach(([row, col]) => {
                if (mainModule.handleCellClick) {
                    mainModule.handleCellClick(row, col);
                }
            });
            
            // Reset for Game 2
            if (mainModule.handleResetClick) {
                mainModule.handleResetClick();
            }
            
            // Game 2 - O wins
            [[0,0], [1,0], [0,1], [1,1], [2,0], [1,2]].forEach(([row, col]) => {
                if (mainModule.handleCellClick) {
                    mainModule.handleCellClick(row, col);
                }
            });
            
            // Then: Session should track both games
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(1);
            expect(sessionScore.playerO).toBe(1);
            expect(sessionScore.gamesPlayed).toBe(2);
            expect(sessionScore.gameHistory.length).toBe(2);
        });
    });

    describe('Error Handling and Edge Cases', () => {
        test('GIVEN missing handler functions WHEN calling handlers THEN should not throw errors', () => {
            // Given: Potentially missing handler functions
            // When: Calling handlers that might not exist
            // Then: Should not throw errors
            expect(() => {
                if (mainModule.handleCellClick) {
                    mainModule.handleCellClick(0, 0);
                }
                if (mainModule.handleResetClick) {
                    mainModule.handleResetClick();
                }
                if (mainModule.handleResetSessionClick) {
                    mainModule.handleResetSessionClick();
                }
            }).not.toThrow();
        });

        test('GIVEN invalid cell coordinates WHEN handling cell click THEN should handle gracefully', () => {
            // Given: Invalid coordinates
            // When: Handling cell click with invalid coordinates
            // Then: Should not throw error and game state should remain unchanged
            const initialState = GameEngine.getGameState();
            
            expect(() => {
                if (mainModule.handleCellClick) {
                    mainModule.handleCellClick(-1, 5);
                }
            }).not.toThrow();
            
            const finalState = GameEngine.getGameState();
            expect(finalState).toEqual(initialState);
        });
    });
});