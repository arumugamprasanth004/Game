/**
 * Comprehensive test suite for UI Controller module
 * Tests DOM manipulation, event handling, and visual feedback
 * Following testing standards: Jest, __AC_tests__ directory, .test.js suffix
 */

// Mock DOM environment setup
document.body.innerHTML = `
<div class="game-container">
    <div class="scorecard" id="scorecard">
        <div class="score-display">
            <span class="score-value" id="score-x">0</span>
            <span class="score-value" id="score-o">0</span>
            <span class="score-value" id="score-draws">0</span>
        </div>
        <div class="games-played">Games Played: <span id="games-played">0</span></div>
        <div class="history-list" id="history-list"></div>
    </div>
    <div id="current-player">Player X's Turn</div>
    <div class="game-board" id="game-board"></div>
    <div class="game-result" id="game-result"></div>
    <button class="reset-button" id="reset-button">New Game</button>
    <button class="reset-session-button" id="reset-session-button">Reset Session</button>
</div>
`;

// Load the UI Controller module
const fs = require('fs');
const path = require('path');
const uiControllerCode = fs.readFileSync(path.resolve(__dirname, '../uiController.js'), 'utf8');

// Execute the UI Controller code in our test environment
const createUIController = new Function(`
    ${uiControllerCode}
    return UIController;
`);

const UIController = createUIController();

describe('UIController Comprehensive Tests', () => {
    beforeEach(() => {
        // Reset DOM to initial state - check if elements exist first
        const gameBoard = document.getElementById('game-board');
        const gameResult = document.getElementById('game-result');
        const currentPlayer = document.getElementById('current-player');
        const scoreX = document.getElementById('score-x');
        const scoreO = document.getElementById('score-o');
        const scoreDraws = document.getElementById('score-draws');
        const gamesPlayed = document.getElementById('games-played');
        const historyList = document.getElementById('history-list');
        
        if (gameBoard) gameBoard.innerHTML = '';
        if (gameResult) gameResult.innerHTML = '';
        if (currentPlayer) currentPlayer.textContent = "Player X's Turn";
        if (scoreX) scoreX.textContent = '0';
        if (scoreO) scoreO.textContent = '0';
        if (scoreDraws) scoreDraws.textContent = '0';
        if (gamesPlayed) gamesPlayed.textContent = '0';
        if (historyList) historyList.innerHTML = '';
        
        // Remove any celebration overlays
        const overlays = document.querySelectorAll('.celebration-overlay');
        overlays.forEach(overlay => overlay.remove());
        
        // Re-add any removed elements for tests that need them
        if (!gameBoard) {
            const newGameBoard = document.createElement('div');
            newGameBoard.id = 'game-board';
            newGameBoard.className = 'game-board';
            document.querySelector('.game-container').appendChild(newGameBoard);
        }
        
        if (!currentPlayer) {
            const newCurrentPlayer = document.createElement('div');
            newCurrentPlayer.id = 'current-player';
            newCurrentPlayer.textContent = "Player X's Turn";
            document.querySelector('.game-container').appendChild(newCurrentPlayer);
        }
        
        if (!gameResult) {
            const newGameResult = document.createElement('div');
            newGameResult.id = 'game-result';
            newGameResult.className = 'game-result';
            document.querySelector('.game-container').appendChild(newGameResult);
        }
        
        // Initialize UI elements
        UIController.initializeElements();
    });

    describe('Module Structure and Initialization', () => {
        test('GIVEN UIController module WHEN checking public methods THEN all required methods should be exposed', () => {
            // Given: UIController module is loaded
            // When: Checking for public method existence
            // Then: All required methods should be functions
            expect(typeof UIController.initializeElements).toBe('function');
            expect(typeof UIController.renderBoard).toBe('function');
            expect(typeof UIController.updatePlayerDisplay).toBe('function');
            expect(typeof UIController.displayGameResult).toBe('function');
            expect(typeof UIController.highlightWinningCells).toBe('function');
            expect(typeof UIController.attachEventListeners).toBe('function');
            expect(typeof UIController.resetDisplay).toBe('function');
            expect(typeof UIController.showError).toBe('function');
            expect(typeof UIController.getCellElement).toBe('function');
            expect(typeof UIController.showInvalidMoveEffect).toBe('function');
            expect(typeof UIController.showCelebrationPopup).toBe('function');
            expect(typeof UIController.updateScorecard).toBe('function');
        });

        test('GIVEN DOM elements WHEN initializing elements THEN elements should be cached correctly', () => {
            // Given: DOM elements exist
            // When: Initializing UI elements
            UIController.initializeElements();
            
            // Then: Elements should be accessible (tested through functionality)
            // This is verified by other tests that depend on element initialization
            expect(document.getElementById('game-board')).toBeTruthy();
            expect(document.getElementById('current-player')).toBeTruthy();
            expect(document.getElementById('game-result')).toBeTruthy();
        });
    });

    describe('Board Rendering', () => {
        test('GIVEN empty game state WHEN rendering board THEN 3x3 grid should be created', () => {
            // Given: Empty game state
            const gameState = {
                board: [
                    ['', '', ''],
                    ['', '', ''],
                    ['', '', '']
                ],
                winningCells: []
            };
            
            // When: Rendering the board
            UIController.renderBoard(gameState);
            
            // Then: 3x3 grid should be created
            const gameBoard = document.getElementById('game-board');
            const cells = gameBoard.querySelectorAll('.cell');
            expect(cells.length).toBe(9);
            
            // And: Each cell should have correct data attributes
            cells.forEach((cell, index) => {
                const expectedRow = Math.floor(index / 3);
                const expectedCol = index % 3;
                expect(cell.dataset.row).toBe(expectedRow.toString());
                expect(cell.dataset.col).toBe(expectedCol.toString());
                expect(cell.textContent).toBe('');
                expect(cell.classList.contains('occupied')).toBe(false);
            });
        });

        test('GIVEN game state with moves WHEN rendering board THEN cells should show correct marks', () => {
            // Given: Game state with some moves
            const gameState = {
                board: [
                    ['X', 'O', ''],
                    ['', 'X', ''],
                    ['O', '', 'X']
                ],
                winningCells: []
            };
            
            // When: Rendering the board
            UIController.renderBoard(gameState);
            
            // Then: Cells should show correct marks and styling
            const cells = document.getElementById('game-board').querySelectorAll('.cell');
            
            // Check specific cells
            expect(cells[0].textContent).toBe('X'); // [0,0]
            expect(cells[0].classList.contains('occupied')).toBe(true);
            expect(cells[0].classList.contains('x')).toBe(true);
            
            expect(cells[1].textContent).toBe('O'); // [0,1]
            expect(cells[1].classList.contains('occupied')).toBe(true);
            expect(cells[1].classList.contains('o')).toBe(true);
            
            expect(cells[2].textContent).toBe(''); // [0,2]
            expect(cells[2].classList.contains('occupied')).toBe(false);
            
            expect(cells[4].textContent).toBe('X'); // [1,1]
            expect(cells[6].textContent).toBe('O'); // [2,0]
            expect(cells[8].textContent).toBe('X'); // [2,2]
        });

        test('GIVEN game state with winning cells WHEN rendering board THEN winning cells should be highlighted', () => {
            // Given: Game state with winning combination
            const gameState = {
                board: [
                    ['X', 'O', ''],
                    ['X', 'O', ''],
                    ['X', '', '']
                ],
                winningCells: [
                    { row: 0, col: 0 },
                    { row: 1, col: 0 },
                    { row: 2, col: 0 }
                ]
            };
            
            // When: Rendering the board
            UIController.renderBoard(gameState);
            
            // Then: Winning cells should have winning class
            const cells = document.getElementById('game-board').querySelectorAll('.cell');
            expect(cells[0].classList.contains('winning')).toBe(true); // [0,0]
            expect(cells[3].classList.contains('winning')).toBe(true); // [1,0]
            expect(cells[6].classList.contains('winning')).toBe(true); // [2,0]
            
            // And: Non-winning cells should not have winning class
            expect(cells[1].classList.contains('winning')).toBe(false); // [0,1]
            expect(cells[4].classList.contains('winning')).toBe(false); // [1,1]
        });
    });

    describe('Player Display Updates', () => {
        test('GIVEN current player X WHEN updating player display THEN correct message should be shown', () => {
            // Given: Current player is X
            // When: Updating player display
            UIController.updatePlayerDisplay('X');
            
            // Then: Correct message should be displayed
            const playerDisplay = document.getElementById('current-player');
            expect(playerDisplay.textContent).toBe("Player X's Turn");
        });

        test('GIVEN current player O WHEN updating player display THEN correct message should be shown', () => {
            // Given: Current player is O
            // When: Updating player display
            UIController.updatePlayerDisplay('O');
            
            // Then: Correct message should be displayed
            const playerDisplay = document.getElementById('current-player');
            expect(playerDisplay.textContent).toBe("Player O's Turn");
        });
    });

    describe('Game Result Display', () => {
        test('GIVEN win result WHEN displaying game result THEN win message should be shown', () => {
            // Given: Win result
            const result = {
                type: 'win',
                winner: 'X',
                message: 'Player X wins!'
            };
            
            // When: Displaying game result
            UIController.displayGameResult(result);
            
            // Then: Win message should be displayed with correct styling
            const gameResult = document.getElementById('game-result');
            const messageDiv = gameResult.querySelector('.result-message');
            expect(messageDiv).toBeTruthy();
            expect(messageDiv.textContent).toBe('Player X wins!');
            expect(messageDiv.classList.contains('win')).toBe(true);
        });

        test('GIVEN draw result WHEN displaying game result THEN draw message should be shown', () => {
            // Given: Draw result
            const result = {
                type: 'draw',
                winner: null,
                message: "It's a draw!"
            };
            
            // When: Displaying game result
            UIController.displayGameResult(result);
            
            // Then: Draw message should be displayed with correct styling
            const gameResult = document.getElementById('game-result');
            const messageDiv = gameResult.querySelector('.result-message');
            expect(messageDiv).toBeTruthy();
            expect(messageDiv.textContent).toBe("It's a draw!");
            expect(messageDiv.classList.contains('draw')).toBe(true);
        });

        test('GIVEN null result WHEN displaying game result THEN result area should be cleared', () => {
            // Given: Previous result exists
            document.getElementById('game-result').innerHTML = '<div>Previous result</div>';
            
            // When: Displaying null result
            UIController.displayGameResult(null);
            
            // Then: Result area should be cleared
            const gameResult = document.getElementById('game-result');
            expect(gameResult.innerHTML).toBe('');
        });
    });

    describe('Celebration Popup', () => {
        test('GIVEN win result WHEN displaying result THEN celebration popup should be created', () => {
            // Given: Win result
            const result = {
                type: 'win',
                winner: 'X',
                message: 'Player X wins!'
            };
            
            // When: Displaying game result
            UIController.displayGameResult(result);
            
            // Then: Celebration popup should be created
            const overlay = document.querySelector('.celebration-overlay');
            expect(overlay).toBeTruthy();
            
            const popup = overlay.querySelector('.celebration-popup');
            expect(popup).toBeTruthy();
            expect(popup.textContent).toContain('Player X Wins!');
        });

        test('GIVEN celebration popup WHEN clicking close button THEN popup should be removed', () => {
            // Given: Celebration popup is shown
            UIController.showCelebrationPopup('O');
            
            // When: Clicking close button
            const closeButton = document.querySelector('.celebration-close');
            expect(closeButton).toBeTruthy();
            closeButton.click();
            
            // Then: Popup should be removed
            const overlay = document.querySelector('.celebration-overlay');
            expect(overlay).toBeFalsy();
        });

        test('GIVEN celebration popup WHEN created THEN should contain correct winner information', () => {
            // Given: Winner is O
            // When: Showing celebration popup
            UIController.showCelebrationPopup('O');
            
            // Then: Popup should contain correct winner information
            const popup = document.querySelector('.celebration-popup');
            expect(popup.textContent).toContain('Player O Wins!');
            expect(popup.textContent).toContain('Congratulations!');
            
            const emoji = popup.querySelector('.celebration-emoji');
            expect(emoji).toBeTruthy();
            expect(emoji.textContent).toMatch(/[🎉🏆🎊✨🥳]/);
        });
    });

    describe('Winning Cells Highlighting', () => {
        test('GIVEN rendered board WHEN highlighting winning cells THEN correct cells should get winning class', () => {
            // Given: Board is rendered
            const gameState = {
                board: [
                    ['X', 'O', ''],
                    ['X', 'O', ''],
                    ['X', '', '']
                ],
                winningCells: []
            };
            UIController.renderBoard(gameState);
            
            // When: Highlighting winning cells
            const winningCells = [
                { row: 0, col: 0 },
                { row: 1, col: 0 },
                { row: 2, col: 0 }
            ];
            UIController.highlightWinningCells(winningCells);
            
            // Then: Correct cells should have winning class
            const cells = document.getElementById('game-board').querySelectorAll('.cell');
            expect(cells[0].classList.contains('winning')).toBe(true); // [0,0]
            expect(cells[3].classList.contains('winning')).toBe(true); // [1,0]
            expect(cells[6].classList.contains('winning')).toBe(true); // [2,0]
            
            // And: Other cells should not have winning class
            expect(cells[1].classList.contains('winning')).toBe(false);
            expect(cells[4].classList.contains('winning')).toBe(false);
        });

        test('GIVEN empty winning cells WHEN highlighting THEN no cells should be highlighted', () => {
            // Given: Board is rendered
            const gameState = {
                board: [['X', 'O', ''], ['', '', ''], ['', '', '']],
                winningCells: []
            };
            UIController.renderBoard(gameState);
            
            // When: Highlighting empty winning cells array
            UIController.highlightWinningCells([]);
            
            // Then: No cells should have winning class
            const cells = document.getElementById('game-board').querySelectorAll('.cell');
            cells.forEach(cell => {
                expect(cell.classList.contains('winning')).toBe(false);
            });
        });
    });

    describe('Scorecard Management', () => {
        test('GIVEN session score WHEN updating scorecard THEN all score values should be displayed', () => {
            // Given: Session score data
            const sessionScore = {
                playerX: 3,
                playerO: 2,
                draws: 1,
                gamesPlayed: 6,
                gameHistory: []
            };
            
            // When: Updating scorecard
            UIController.updateScorecard(sessionScore);
            
            // Then: All score values should be displayed correctly
            expect(document.getElementById('score-x').textContent).toBe('3');
            expect(document.getElementById('score-o').textContent).toBe('2');
            expect(document.getElementById('score-draws').textContent).toBe('1');
            expect(document.getElementById('games-played').textContent).toBe('6');
        });

        test('GIVEN empty game history WHEN updating scorecard THEN empty message should be shown', () => {
            // Given: Session score with empty history
            const sessionScore = {
                playerX: 0,
                playerO: 0,
                draws: 0,
                gamesPlayed: 0,
                gameHistory: []
            };
            
            // When: Updating scorecard
            UIController.updateScorecard(sessionScore);
            
            // Then: Empty message should be displayed
            const historyList = document.getElementById('history-list');
            const emptyMessage = historyList.querySelector('.history-empty');
            expect(emptyMessage).toBeTruthy();
            expect(emptyMessage.textContent).toBe('No games played yet');
        });

        test('GIVEN game history WHEN updating scorecard THEN history items should be displayed', () => {
            // Given: Session score with game history
            const sessionScore = {
                playerX: 2,
                playerO: 1,
                draws: 0,
                gamesPlayed: 3,
                gameHistory: [
                    { gameNumber: 1, winner: 'X', timestamp: '10:30 AM' },
                    { gameNumber: 2, winner: 'O', timestamp: '10:35 AM' },
                    { gameNumber: 3, winner: null, timestamp: '10:40 AM' }
                ]
            };
            
            // When: Updating scorecard
            UIController.updateScorecard(sessionScore);
            
            // Then: History items should be displayed correctly
            const historyList = document.getElementById('history-list');
            const historyItems = historyList.querySelectorAll('.history-item');
            expect(historyItems.length).toBe(3);
            
            // Check first item (X win)
            expect(historyItems[0].textContent).toContain('Game 1');
            expect(historyItems[0].textContent).toContain('Player X won');
            expect(historyItems[0].textContent).toContain('10:30 AM');
            
            // Check second item (O win)
            expect(historyItems[1].textContent).toContain('Game 2');
            expect(historyItems[1].textContent).toContain('Player O won');
            
            // Check third item (Draw)
            expect(historyItems[2].textContent).toContain('Game 3');
            expect(historyItems[2].textContent).toContain('Draw');
        });

        test('GIVEN game history items WHEN updating scorecard THEN correct CSS classes should be applied', () => {
            // Given: Session score with different game outcomes
            const sessionScore = {
                playerX: 1,
                playerO: 1,
                draws: 1,
                gamesPlayed: 3,
                gameHistory: [
                    { gameNumber: 1, winner: 'X', timestamp: '10:30 AM' },
                    { gameNumber: 2, winner: 'O', timestamp: '10:35 AM' },
                    { gameNumber: 3, winner: null, timestamp: '10:40 AM' }
                ]
            };
            
            // When: Updating scorecard
            UIController.updateScorecard(sessionScore);
            
            // Then: Correct CSS classes should be applied
            const historyItems = document.getElementById('history-list').querySelectorAll('.history-item');
            
            const xWinResult = historyItems[0].querySelector('.game-result-text');
            expect(xWinResult.classList.contains('winner-x')).toBe(true);
            
            const oWinResult = historyItems[1].querySelector('.game-result-text');
            expect(oWinResult.classList.contains('winner-o')).toBe(true);
            
            const drawResult = historyItems[2].querySelector('.game-result-text');
            expect(drawResult.classList.contains('draw')).toBe(true);
        });
    });

    describe('Event Handling', () => {
        test('GIVEN event listeners WHEN attaching THEN cell clicks should be handled', () => {
            // Given: Mock callback functions
            const mockCellClick = jest.fn();
            const mockResetClick = jest.fn();
            const mockResetSessionClick = jest.fn();
            
            // Create a board with cells
            const gameState = {
                board: [['', '', ''], ['', '', ''], ['', '', '']],
                winningCells: []
            };
            UIController.renderBoard(gameState);
            
            // When: Attaching event listeners
            UIController.attachEventListeners(mockCellClick, mockResetClick, mockResetSessionClick);
            
            // And: Clicking a cell
            const cell = document.querySelector('[data-row="1"][data-col="2"]');
            cell.click();
            
            // Then: Cell click callback should be called with correct coordinates
            expect(mockCellClick).toHaveBeenCalledWith(1, 2);
        });

        test('GIVEN event listeners WHEN reset button clicked THEN reset callback should be called', () => {
            // Given: Mock callback functions
            const mockCellClick = jest.fn();
            const mockResetClick = jest.fn();
            const mockResetSessionClick = jest.fn();
            
            // When: Attaching event listeners
            UIController.attachEventListeners(mockCellClick, mockResetClick, mockResetSessionClick);
            
            // And: Clicking reset button
            document.getElementById('reset-button').click();
            
            // Then: Reset callback should be called
            expect(mockResetClick).toHaveBeenCalled();
        });

        test('GIVEN event listeners WHEN reset session button clicked THEN reset session callback should be called', () => {
            // Given: Mock callback functions
            const mockCellClick = jest.fn();
            const mockResetClick = jest.fn();
            const mockResetSessionClick = jest.fn();
            
            // When: Attaching event listeners
            UIController.attachEventListeners(mockCellClick, mockResetClick, mockResetSessionClick);
            
            // And: Clicking reset session button
            document.getElementById('reset-session-button').click();
            
            // Then: Reset session callback should be called
            expect(mockResetSessionClick).toHaveBeenCalled();
        });
    });

    describe('Utility Functions', () => {
        test('GIVEN board coordinates WHEN getting cell element THEN correct cell should be returned', () => {
            // Given: Board is rendered
            const gameState = {
                board: [['', '', ''], ['', '', ''], ['', '', '']],
                winningCells: []
            };
            UIController.renderBoard(gameState);
            
            // When: Getting cell element by coordinates
            const cell = UIController.getCellElement(1, 2);
            
            // Then: Correct cell should be returned
            expect(cell).toBeTruthy();
            expect(cell.dataset.row).toBe('1');
            expect(cell.dataset.col).toBe('2');
        });

        test('GIVEN invalid coordinates WHEN getting cell element THEN null should be returned', () => {
            // Given: Board is rendered
            const gameState = {
                board: [['', '', ''], ['', '', ''], ['', '', '']],
                winningCells: []
            };
            UIController.renderBoard(gameState);
            
            // When: Getting cell element with invalid coordinates
            const cell = UIController.getCellElement(5, 5);
            
            // Then: Null should be returned
            expect(cell).toBeFalsy();
        });

        test('GIVEN cell coordinates WHEN showing invalid move effect THEN animation should be applied', () => {
            // Given: Board is rendered
            const gameState = {
                board: [['X', '', ''], ['', '', ''], ['', '', '']],
                winningCells: []
            };
            UIController.renderBoard(gameState);
            
            // When: Showing invalid move effect
            UIController.showInvalidMoveEffect(0, 0);
            
            // Then: Animation should be applied to the cell
            const cell = UIController.getCellElement(0, 0);
            expect(cell.style.animation).toBe('shake 0.3s ease-in-out');
        });

        test('GIVEN error message WHEN showing error THEN error should be logged', () => {
            // Given: Console error spy
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
            
            // When: Showing error
            UIController.showError('Test error message');
            
            // Then: Error should be logged
            expect(consoleSpy).toHaveBeenCalledWith('Game Error:', 'Test error message');
            
            consoleSpy.mockRestore();
        });
    });

    describe('Display Reset', () => {
        test('GIVEN game result and player display WHEN resetting display THEN elements should be cleared', () => {
            // Given: Game result and player display have content
            document.getElementById('game-result').innerHTML = '<div class="result-message">Previous result</div>';
            document.getElementById('current-player').textContent = "Player O's Turn";
            
            // When: Resetting display
            UIController.resetDisplay();
            
            // Then: Elements should be reset to initial state
            expect(document.getElementById('game-result').innerHTML).toBe('');
            expect(document.getElementById('current-player').textContent).toBe("Player X's Turn");
        });
    });

    describe('Edge Cases and Error Handling', () => {
        test('GIVEN missing DOM elements WHEN calling UI functions THEN functions should handle gracefully', () => {
            // Given: Missing game board element
            const originalGameBoard = document.getElementById('game-board');
            originalGameBoard.remove();
            
            // When: Calling render board
            const gameState = {
                board: [['X', '', ''], ['', '', ''], ['', '', '']],
                winningCells: []
            };
            
            // Then: Should not throw error
            expect(() => {
                UIController.renderBoard(gameState);
            }).not.toThrow();
        });

        test('GIVEN missing elements WHEN updating displays THEN functions should handle gracefully', () => {
            // Given: Missing elements
            document.getElementById('current-player').remove();
            document.getElementById('game-result').remove();
            
            // When: Calling update functions
            // Then: Should not throw errors
            expect(() => {
                UIController.updatePlayerDisplay('X');
                UIController.displayGameResult({ type: 'win', message: 'Test' });
                UIController.resetDisplay();
            }).not.toThrow();
        });

        test('GIVEN missing scorecard elements WHEN updating scorecard THEN function should handle gracefully', () => {
            // Given: Missing scorecard elements
            document.getElementById('score-x').remove();
            document.getElementById('history-list').remove();
            
            // When: Updating scorecard
            const sessionScore = {
                playerX: 1,
                playerO: 0,
                draws: 0,
                gamesPlayed: 1,
                gameHistory: []
            };
            
            // Then: Should not throw error
            expect(() => {
                UIController.updateScorecard(sessionScore);
            }).not.toThrow();
        });
    });
});