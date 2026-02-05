/**
 * Comprehensive test suite for Game Engine module
 * Tests functionality and edge cases with 100% coverage
 * Following testing standards: Jest, __AC_tests__ directory, .test.js suffix
 * Using Given-When-Then format for better readability
 */

// Load the game engine module using require with proper path resolution
const path = require('path');
const fs = require('fs');

// Read the gameEngine.js file and wrap it to capture the returned object
const gameEngineCode = fs.readFileSync(path.resolve(__dirname, '../gameEngine.js'), 'utf8');

// Create a function that executes the IIFE and returns the GameEngine object
const createGameEngine = new Function(`
    ${gameEngineCode}
    return GameEngine;
`);

// Get the GameEngine object
const GameEngine = createGameEngine();

describe('GameEngine Comprehensive Tests', () => {
    beforeEach(() => {
        GameEngine.initializeGame();
    });

    describe('Module Structure and API', () => {
        test('GIVEN a GameEngine module WHEN checking public methods THEN all required methods should be exposed', () => {
            // Given: GameEngine module is loaded
            // When: Checking for public method existence
            // Then: All required methods should be functions
            expect(typeof GameEngine.initializeGame).toBe('function');
            expect(typeof GameEngine.makeMove).toBe('function');
            expect(typeof GameEngine.checkWinCondition).toBe('function');
            expect(typeof GameEngine.checkDrawCondition).toBe('function');
            expect(typeof GameEngine.resetGame).toBe('function');
            expect(typeof GameEngine.getCurrentPlayer).toBe('function');
            expect(typeof GameEngine.getGameState).toBe('function');
            expect(typeof GameEngine.getSessionScore).toBe('function');
            expect(typeof GameEngine.updateSessionScore).toBe('function');
            expect(typeof GameEngine.resetSessionScore).toBe('function');
        });

        test('GIVEN a GameEngine WHEN getting game state multiple times THEN immutable copies should be returned', () => {
            // Given: GameEngine is initialized
            // When: Getting game state multiple times
            const state1 = GameEngine.getGameState();
            const state2 = GameEngine.getGameState();
            
            // Then: Should be different objects but with same content
            expect(state1).not.toBe(state2);
            expect(state1.board).not.toBe(state2.board);
            expect(state1.winningCells).not.toBe(state2.winningCells);
            expect(state1).toEqual(state2);
        });
    });

    describe('Game Initialization', () => {
        test('GIVEN a new game WHEN initializing THEN correct default state should be set', () => {
            // Given: A new game is being initialized
            // When: Getting the initial game state
            const gameState = GameEngine.getGameState();
            
            // Then: Default state should be correct
            expect(gameState.board).toEqual([
                ['', '', ''],
                ['', '', ''],
                ['', '', '']
            ]);
            expect(gameState.currentPlayer).toBe('X');
            expect(gameState.status).toBe('playing');
            expect(gameState.winner).toBeNull();
            expect(gameState.winningCells).toEqual([]);
        });

        test('GIVEN a game in progress WHEN calling initializeGame THEN fresh state should be returned', () => {
            // Given: A game with some moves made
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 1, 'O');
            
            // When: Initializing a new game
            const freshState = GameEngine.initializeGame();
            
            // Then: Fresh state should be returned
            expect(freshState.board).toEqual([
                ['', '', ''],
                ['', '', ''],
                ['', '', '']
            ]);
            expect(freshState.currentPlayer).toBe('X');
            expect(freshState.status).toBe('playing');
        });
    });

    describe('Move Validation - Boundary Cases', () => {
        test('GIVEN valid coordinates WHEN making moves THEN all boundary positions should be accepted', () => {
            // Given: All valid coordinate combinations
            const validCoords = [
                [0, 0], [0, 1], [0, 2],
                [1, 0], [1, 1], [1, 2],
                [2, 0], [2, 1], [2, 2]
            ];
            
            // When: Making moves at each valid coordinate
            // Then: Each move should be valid
            validCoords.forEach(([row, col]) => {
                GameEngine.initializeGame();
                const result = GameEngine.makeMove(row, col, 'X');
                expect(result.valid).toBe(true);
            });
        });

        test('GIVEN invalid coordinates WHEN making moves THEN moves should be rejected', () => {
            // Given: Invalid coordinate combinations
            const invalidCoords = [
                [-1, 0], [0, -1], [-1, -1],
                [3, 0], [0, 3], [3, 3],
                [10, 5], [-5, 2]
            ];
            
            // When: Attempting moves at invalid coordinates
            // Then: All moves should be rejected
            invalidCoords.forEach(([row, col]) => {
                const result = GameEngine.makeMove(row, col, 'X');
                expect(result.valid).toBe(false);
                expect(result.gameEnded).toBe(false);
                expect(result.result).toBeNull();
                expect(result.winningCells).toEqual([]);
            });
        });

        test('GIVEN an invalid move WHEN checking board state THEN board should remain unchanged', () => {
            // Given: Initial game state
            const initialState = GameEngine.getGameState();
            
            // When: Making an invalid move
            GameEngine.makeMove(-1, 0, 'X');
            
            // Then: Board state should remain unchanged
            const afterState = GameEngine.getGameState();
            expect(afterState).toEqual(initialState);
        });
    });

    describe('Player Turn Management - Comprehensive', () => {
        test('GIVEN a new game WHEN players make valid moves THEN turns should alternate correctly', () => {
            // Given: A new game starts with X
            expect(GameEngine.getCurrentPlayer()).toBe('X');
            
            // When: X makes a valid move
            GameEngine.makeMove(0, 0, 'X');
            // Then: Current player should be O
            expect(GameEngine.getCurrentPlayer()).toBe('O');
            
            // When: O makes a valid move
            GameEngine.makeMove(0, 1, 'O');
            // Then: Current player should be X
            expect(GameEngine.getCurrentPlayer()).toBe('X');
            
            // When: X makes another valid move
            GameEngine.makeMove(1, 0, 'X');
            // Then: Current player should be O
            expect(GameEngine.getCurrentPlayer()).toBe('O');
        });

        test('GIVEN a player turn WHEN wrong player attempts move THEN move should be rejected', () => {
            // Given: Game starts with X's turn
            // When: O tries to move first (wrong player)
            let result = GameEngine.makeMove(0, 0, 'O');
            // Then: Move should be rejected and turn unchanged
            expect(result.valid).toBe(false);
            expect(GameEngine.getCurrentPlayer()).toBe('X');
            
            // Given: X makes a valid move, now it's O's turn
            GameEngine.makeMove(0, 0, 'X');
            expect(GameEngine.getCurrentPlayer()).toBe('O');
            
            // When: X tries to move again (wrong player)
            result = GameEngine.makeMove(0, 1, 'X');
            // Then: Move should be rejected and turn unchanged
            expect(result.valid).toBe(false);
            expect(GameEngine.getCurrentPlayer()).toBe('O');
        });

        test('GIVEN a player turn WHEN invalid moves are made THEN turn should not change', () => {
            // Given: X makes a valid move, now it's O's turn
            GameEngine.makeMove(0, 0, 'X');
            expect(GameEngine.getCurrentPlayer()).toBe('O');
            
            // When: O makes invalid moves
            GameEngine.makeMove(0, 0, 'O'); // Occupied cell
            // Then: Turn should remain O's
            expect(GameEngine.getCurrentPlayer()).toBe('O');
            
            GameEngine.makeMove(-1, 0, 'O'); // Invalid coords
            expect(GameEngine.getCurrentPlayer()).toBe('O');
            
            GameEngine.makeMove(0, 1, 'X'); // Wrong player
            expect(GameEngine.getCurrentPlayer()).toBe('O');
        });
    });

    describe('Win Detection - All Patterns', () => {
        test('GIVEN a game in progress WHEN X completes any row THEN win should be detected', () => {
            const rowTests = [
                { row: 0, moves: [[0,0,'X'], [1,0,'O'], [0,1,'X'], [1,1,'O'], [0,2,'X']] },
                { row: 1, moves: [[1,0,'X'], [0,0,'O'], [1,1,'X'], [0,1,'O'], [1,2,'X']] },
                { row: 2, moves: [[2,0,'X'], [0,0,'O'], [2,1,'X'], [0,1,'O'], [2,2,'X']] }
            ];
            
            rowTests.forEach(({ row, moves }) => {
                // Given: A new game
                GameEngine.initializeGame();
                
                // When: Playing moves that result in X winning a row
                let result;
                moves.forEach(([r, c, player]) => {
                    result = GameEngine.makeMove(r, c, player);
                });
                
                // Then: Win should be detected with correct details
                expect(result.valid).toBe(true);
                expect(result.gameEnded).toBe(true);
                expect(result.result.type).toBe('win');
                expect(result.result.winner).toBe('X');
                expect(result.winningCells).toEqual([
                    { row: row, col: 0 },
                    { row: row, col: 1 },
                    { row: row, col: 2 }
                ]);
            });
        });

        test('GIVEN a game in progress WHEN X completes any column THEN win should be detected', () => {
            const colTests = [
                { col: 0, moves: [[0,0,'X'], [0,1,'O'], [1,0,'X'], [0,2,'O'], [2,0,'X']] },
                { col: 1, moves: [[0,1,'X'], [0,0,'O'], [1,1,'X'], [0,2,'O'], [2,1,'X']] },
                { col: 2, moves: [[0,2,'X'], [0,0,'O'], [1,2,'X'], [0,1,'O'], [2,2,'X']] }
            ];
            
            colTests.forEach(({ col, moves }) => {
                // Given: A new game
                GameEngine.initializeGame();
                
                // When: Playing moves that result in X winning a column
                let result;
                moves.forEach(([r, c, player]) => {
                    result = GameEngine.makeMove(r, c, player);
                });
                
                // Then: Win should be detected with correct details
                expect(result.valid).toBe(true);
                expect(result.gameEnded).toBe(true);
                expect(result.result.winner).toBe('X');
                expect(result.winningCells).toEqual([
                    { row: 0, col: col },
                    { row: 1, col: col },
                    { row: 2, col: col }
                ]);
            });
        });

        test('GIVEN a game in progress WHEN X completes main diagonal THEN win should be detected', () => {
            // Given: A new game
            GameEngine.initializeGame();
            
            // When: X completes main diagonal (0,0 -> 1,1 -> 2,2)
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(0, 1, 'O');
            GameEngine.makeMove(1, 1, 'X');
            GameEngine.makeMove(0, 2, 'O');
            const mainDiagResult = GameEngine.makeMove(2, 2, 'X');
            
            // Then: Win should be detected with correct diagonal cells
            expect(mainDiagResult.result.winner).toBe('X');
            expect(mainDiagResult.winningCells).toEqual([
                { row: 0, col: 0 },
                { row: 1, col: 1 },
                { row: 2, col: 2 }
            ]);
        });

        test('GIVEN a game in progress WHEN X completes anti-diagonal THEN win should be detected', () => {
            // Given: A new game
            GameEngine.initializeGame();
            
            // When: X completes anti-diagonal (0,2 -> 1,1 -> 2,0)
            GameEngine.makeMove(0, 2, 'X');
            GameEngine.makeMove(0, 0, 'O');
            GameEngine.makeMove(1, 1, 'X');
            GameEngine.makeMove(0, 1, 'O');
            const antiDiagResult = GameEngine.makeMove(2, 0, 'X');
            
            // Then: Win should be detected with correct anti-diagonal cells
            expect(antiDiagResult.valid).toBe(true);
            expect(antiDiagResult.gameEnded).toBe(true);
            expect(antiDiagResult.result.winner).toBe('X');
            expect(antiDiagResult.winningCells).toEqual([
                { row: 0, col: 2 },
                { row: 1, col: 1 },
                { row: 2, col: 0 }
            ]);
        });

        test('GIVEN a game in progress WHEN O completes a winning pattern THEN O win should be detected', () => {
            // Given: A new game
            GameEngine.initializeGame();
            
            // When: O wins row 1
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(2, 0, 'X');
            const result = GameEngine.makeMove(1, 2, 'O');
            
            // Then: O win should be detected
            expect(result.result.winner).toBe('O');
            expect(result.winningCells).toEqual([
                { row: 1, col: 0 },
                { row: 1, col: 1 },
                { row: 1, col: 2 }
            ]);
        });
    });

    describe('Draw Detection - Comprehensive', () => {
        test('GIVEN a full board with no winner WHEN final move is made THEN draw should be detected', () => {
            // Given: A new game
            GameEngine.initializeGame();
            
            // When: Playing moves that result in a draw
            // Create: X O X
            //         O X O  
            //         X O X
            GameEngine.makeMove(0, 0, 'X'); // X
            GameEngine.makeMove(0, 1, 'O'); // O
            GameEngine.makeMove(0, 2, 'X'); // X
            GameEngine.makeMove(1, 0, 'O'); // O
            GameEngine.makeMove(1, 2, 'X'); // X
            GameEngine.makeMove(1, 1, 'O'); // O
            GameEngine.makeMove(2, 0, 'X'); // X
            GameEngine.makeMove(2, 2, 'O'); // O
            const result = GameEngine.makeMove(2, 1, 'X'); // X - final move creates draw
            
            // Then: Draw should be detected
            expect(result.valid).toBe(true);
            expect(result.gameEnded).toBe(true);
            expect(result.result.type).toBe('draw');
            expect(result.result.winner).toBeNull();
            expect(result.result.message).toBe("It's a draw!");
            expect(result.winningCells).toEqual([]);
        });

        test('GIVEN a full board with a winner WHEN checking game result THEN win should take precedence over draw', () => {
            // Given: A new game
            // When: Filling board with X winning diagonal
            const moves = [
                [0,0,'X'], [0,1,'O'], [0,2,'X'],
                [1,0,'O'], [1,1,'X'], [1,2,'O'],
                [2,0,'X'], [2,1,'O'], [2,2,'X'] // X wins diagonal
            ];
            
            let result;
            moves.forEach(([r, c, player]) => {
                result = GameEngine.makeMove(r, c, player);
            });
            
            // Then: Win should be detected, not draw
            expect(result.result.type).toBe('win');
            expect(result.result.winner).toBe('X');
        });
    });

    describe('Game State After End', () => {
        test('GIVEN a won game WHEN attempting any move THEN all moves should be prevented', () => {
            // Given: A game where X has won
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(0, 2, 'X'); // X wins
            
            // When: Trying to make moves on remaining empty cells
            const emptyCells = [[1,2], [2,0], [2,1], [2,2]];
            
            // Then: All moves should be rejected
            emptyCells.forEach(([row, col]) => {
                const result = GameEngine.makeMove(row, col, 'O');
                expect(result.valid).toBe(false);
                expect(result.gameEnded).toBe(true);
                expect(result.result.type).toBe('win');
                expect(result.result.winner).toBe('X');
            });
        });

        test('GIVEN a drawn game WHEN attempting any move THEN all moves should be prevented', () => {
            // Given: A game that ended in draw
            GameEngine.makeMove(0, 0, 'X'); // X
            GameEngine.makeMove(0, 1, 'O'); // O
            GameEngine.makeMove(0, 2, 'X'); // X
            GameEngine.makeMove(1, 0, 'O'); // O
            GameEngine.makeMove(1, 2, 'X'); // X
            GameEngine.makeMove(1, 1, 'O'); // O
            GameEngine.makeMove(2, 0, 'X'); // X
            GameEngine.makeMove(2, 2, 'O'); // O
            GameEngine.makeMove(2, 1, 'X'); // X - creates draw
            
            // When: Trying to make moves on any cell
            const allCells = [
                [0,0], [0,1], [0,2],
                [1,0], [1,1], [1,2],
                [2,0], [2,1], [2,2]
            ];
            
            // Then: All moves should be rejected
            allCells.forEach(([row, col]) => {
                const result = GameEngine.makeMove(row, col, 'X');
                expect(result.valid).toBe(false);
                expect(result.gameEnded).toBe(true);
                expect(result.result.type).toBe('draw');
            });
        });
    });

    describe('Reset Functionality', () => {
        test('GIVEN a game in any state WHEN resetting THEN fresh game state should be returned', () => {
            const scenarios = [
                // Reset from playing state
                () => {
                    GameEngine.makeMove(0, 0, 'X');
                    GameEngine.makeMove(1, 1, 'O');
                },
                // Reset from won state
                () => {
                    GameEngine.makeMove(0, 0, 'X');
                    GameEngine.makeMove(1, 0, 'O');
                    GameEngine.makeMove(0, 1, 'X');
                    GameEngine.makeMove(1, 1, 'O');
                    GameEngine.makeMove(0, 2, 'X'); // X wins
                },
                // Reset from draw state
                () => {
                    const moves = [
                        [0,0,'X'], [0,1,'O'], [0,2,'X'],
                        [1,0,'O'], [1,1,'X'], [1,2,'O'],
                        [2,0,'X'], [2,1,'X'], [2,2,'O']
                    ];
                    moves.forEach(([r, c, player]) => {
                        GameEngine.makeMove(r, c, player);
                    });
                }
            ];
            
            scenarios.forEach((setupScenario) => {
                // Given: A game in some state
                GameEngine.initializeGame();
                setupScenario();
                
                // When: Resetting the game
                const resetState = GameEngine.resetGame();
                
                // Then: Fresh state should be returned
                expect(resetState.board).toEqual([
                    ['', '', ''],
                    ['', '', ''],
                    ['', '', '']
                ]);
                expect(resetState.currentPlayer).toBe('X');
                expect(resetState.status).toBe('playing');
                expect(resetState.winner).toBeNull();
                expect(resetState.winningCells).toEqual([]);
                
                // And: Game should be playable after reset
                const moveResult = GameEngine.makeMove(1, 1, 'X');
                expect(moveResult.valid).toBe(true);
            });
        });
    });

    describe('Edge Cases and Error Handling', () => {
        test('GIVEN rapid successive moves WHEN all moves are valid THEN game state should remain consistent', () => {
            // Given: A sequence of rapid moves
            const moves = [
                [0, 0, 'X'], [0, 1, 'O'], [0, 2, 'X'],
                [1, 0, 'O'], [1, 1, 'X'], [1, 2, 'O']
            ];
            
            // When: Making all moves rapidly
            moves.forEach(([row, col, player]) => {
                const result = GameEngine.makeMove(row, col, player);
                expect(result.valid).toBe(true);
            });
            
            // Then: Final state should be consistent
            const finalState = GameEngine.getGameState();
            expect(finalState.currentPlayer).toBe('X');
        });

        test('GIVEN a sequence of moves WHEN some are valid and some invalid THEN state consistency should be maintained', () => {
            // Given: A mixed sequence of valid and invalid moves
            const moves = [
                [1, 1, 'X'], [0, 0, 'O'], [0, 1, 'X'], 
                [2, 1, 'O'], [2, 2, 'X'], [0, 2, 'O']
            ];
            
            // When: Making moves and checking state consistency
            moves.forEach(([row, col, player], index) => {
                const stateBefore = GameEngine.getGameState();
                const result = GameEngine.makeMove(row, col, player);
                const stateAfter = GameEngine.getGameState();
                
                // Then: State should be consistent based on move validity
                if (result.valid) {
                    expect(stateAfter.board[row][col]).toBe(player);
                    if (!result.gameEnded) {
                        expect(stateAfter.currentPlayer).not.toBe(player);
                    }
                } else {
                    expect(stateAfter).toEqual(stateBefore);
                }
            });
        });

        test('GIVEN an empty board WHEN checking win condition THEN no win should be detected', () => {
            // Given: An empty board
            const emptyBoard = [
                ['', '', ''],
                ['', '', ''],
                ['', '', '']
            ];
            
            // When: Checking for win condition
            const result = GameEngine.checkWinCondition(emptyBoard);
            
            // Then: No win should be detected
            expect(result.hasWin).toBe(false);
            expect(result.winner).toBeNull();
            expect(result.winningCells).toEqual([]);
        });

        test('GIVEN an empty board WHEN checking draw condition THEN no draw should be detected', () => {
            // Given: An empty board
            const emptyBoard = [
                ['', '', ''],
                ['', '', ''],
                ['', '', '']
            ];
            
            // When: Checking for draw condition
            const result = GameEngine.checkDrawCondition(emptyBoard);
            
            // Then: No draw should be detected
            expect(result).toBe(false);
        });

        test('GIVEN a partially filled board WHEN checking draw condition THEN no draw should be detected', () => {
            // Given: A partially filled board
            const partialBoard = [
                ['X', 'O', ''],
                ['', 'X', 'O'],
                ['', '', '']
            ];
            
            // When: Checking for draw condition
            const result = GameEngine.checkDrawCondition(partialBoard);
            
            // Then: No draw should be detected
            expect(result).toBe(false);
        });
    });

    describe('Session Score Management', () => {
        beforeEach(() => {
            GameEngine.resetSessionScore();
        });

        test('GIVEN a new session WHEN getting session score THEN empty score should be returned', () => {
            // Given: A new session
            // When: Getting the session score
            const sessionScore = GameEngine.getSessionScore();
            
            // Then: Empty score should be returned
            expect(sessionScore.playerX).toBe(0);
            expect(sessionScore.playerO).toBe(0);
            expect(sessionScore.draws).toBe(0);
            expect(sessionScore.gamesPlayed).toBe(0);
            expect(sessionScore.gameHistory).toEqual([]);
        });

        test('GIVEN a game WHEN X wins THEN X score should be incremented', () => {
            // Given: A new game
            // When: X wins the game
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(0, 2, 'X'); // X wins
            
            // Then: X score should be incremented
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(1);
            expect(sessionScore.playerO).toBe(0);
            expect(sessionScore.draws).toBe(0);
            expect(sessionScore.gamesPlayed).toBe(1);
            expect(sessionScore.gameHistory).toHaveLength(1);
            expect(sessionScore.gameHistory[0].winner).toBe('X');
        });

        test('GIVEN a game WHEN O wins THEN O score should be incremented', () => {
            // Given: A new game
            // When: O wins the game
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(2, 0, 'X');
            GameEngine.makeMove(1, 2, 'O'); // O wins
            
            // Then: O score should be incremented
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(0);
            expect(sessionScore.playerO).toBe(1);
            expect(sessionScore.draws).toBe(0);
            expect(sessionScore.gamesPlayed).toBe(1);
            expect(sessionScore.gameHistory[0].winner).toBe('O');
        });

        test('GIVEN a game WHEN game ends in draw THEN draw count should be incremented', () => {
            // Given: A new game
            // When: Game ends in draw
            GameEngine.makeMove(0, 0, 'X'); // X
            GameEngine.makeMove(0, 1, 'O'); // O
            GameEngine.makeMove(0, 2, 'X'); // X
            GameEngine.makeMove(1, 0, 'O'); // O
            GameEngine.makeMove(1, 2, 'X'); // X
            GameEngine.makeMove(1, 1, 'O'); // O
            GameEngine.makeMove(2, 0, 'X'); // X
            GameEngine.makeMove(2, 2, 'O'); // O
            const result = GameEngine.makeMove(2, 1, 'X'); // X - final move
            
            // Then: Draw count should be incremented
            expect(result.valid).toBe(true);
            expect(result.gameEnded).toBe(true);
            expect(result.result.type).toBe('draw');
            
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(0);
            expect(sessionScore.playerO).toBe(0);
            expect(sessionScore.draws).toBe(1);
            expect(sessionScore.gamesPlayed).toBe(1);
            expect(sessionScore.gameHistory[0].winner).toBeNull();
        });

        test('GIVEN multiple games WHEN games are played THEN all scores should be tracked correctly', () => {
            // Given: Multiple games to be played
            // When: Playing Game 1 - X wins
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(0, 2, 'X');
            
            // Game 2 - O wins
            GameEngine.initializeGame();
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(2, 0, 'X');
            GameEngine.makeMove(1, 2, 'O');
            
            // Game 3 - Draw
            GameEngine.initializeGame();
            GameEngine.makeMove(0, 0, 'X'); // X
            GameEngine.makeMove(0, 1, 'O'); // O
            GameEngine.makeMove(0, 2, 'X'); // X
            GameEngine.makeMove(1, 0, 'O'); // O
            GameEngine.makeMove(1, 2, 'X'); // X
            GameEngine.makeMove(1, 1, 'O'); // O
            GameEngine.makeMove(2, 0, 'X'); // X
            GameEngine.makeMove(2, 2, 'O'); // O
            GameEngine.makeMove(2, 1, 'X'); // X - creates draw
            
            // Then: All scores should be tracked correctly
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(1);
            expect(sessionScore.playerO).toBe(1);
            expect(sessionScore.draws).toBe(1);
            expect(sessionScore.gamesPlayed).toBe(3);
            expect(sessionScore.gameHistory).toHaveLength(3);
        });

        test('GIVEN many games played WHEN checking game history THEN only last 5 games should be kept', () => {
            // Given: 7 games to be played
            // When: Playing 7 games where X wins each time
            for (let i = 0; i < 7; i++) {
                GameEngine.initializeGame();
                GameEngine.makeMove(0, 0, 'X');
                GameEngine.makeMove(1, 0, 'O');
                GameEngine.makeMove(0, 1, 'X');
                GameEngine.makeMove(1, 1, 'O');
                GameEngine.makeMove(0, 2, 'X'); // X wins each time
            }
            
            // Then: Only last 5 games should be in history
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.gamesPlayed).toBe(7);
            expect(sessionScore.playerX).toBe(7);
            expect(sessionScore.gameHistory).toHaveLength(5); // Only last 5 games
            
            // And: History should contain games 3-7
            expect(sessionScore.gameHistory[0].gameNumber).toBe(3);
            expect(sessionScore.gameHistory[4].gameNumber).toBe(7);
        });

        test('GIVEN a completed game WHEN checking game history THEN timestamp should be included', () => {
            // Given: A game to be completed
            // When: X wins the game
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(0, 2, 'X'); // X wins
            
            // Then: Game record should include timestamp
            const sessionScore = GameEngine.getSessionScore();
            const gameRecord = sessionScore.gameHistory[0];
            
            expect(gameRecord).toHaveProperty('gameNumber');
            expect(gameRecord).toHaveProperty('winner');
            expect(gameRecord).toHaveProperty('timestamp');
            expect(typeof gameRecord.timestamp).toBe('string');
            expect(gameRecord.gameNumber).toBe(1);
            expect(gameRecord.winner).toBe('X');
        });

        test('GIVEN a session with games played WHEN resetting session score THEN all scores should be cleared', () => {
            // Given: A session with some games played
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(0, 2, 'X'); // X wins
            
            GameEngine.initializeGame();
            GameEngine.makeMove(0, 0, 'X');
            GameEngine.makeMove(1, 0, 'O');
            GameEngine.makeMove(0, 1, 'X');
            GameEngine.makeMove(1, 1, 'O');
            GameEngine.makeMove(2, 0, 'X');
            GameEngine.makeMove(1, 2, 'O'); // O wins
            
            // When: Resetting session score
            GameEngine.resetSessionScore();
            
            // Then: All scores should be cleared
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(0);
            expect(sessionScore.playerO).toBe(0);
            expect(sessionScore.draws).toBe(0);
            expect(sessionScore.gamesPlayed).toBe(0);
            expect(sessionScore.gameHistory).toEqual([]);
        });

        test('GIVEN session score calls WHEN getting score multiple times THEN immutable copies should be returned', () => {
            // Given: Session score is available
            // When: Getting session score multiple times
            const score1 = GameEngine.getSessionScore();
            const score2 = GameEngine.getSessionScore();
            
            // Then: Should be different objects with same content
            expect(score1).not.toBe(score2);
            expect(score1.gameHistory).not.toBe(score2.gameHistory);
            expect(score1).toEqual(score2);
            
            // And: Modifying one shouldn't affect the other
            score1.playerX = 999;
            score1.gameHistory.push({ test: 'data' });
            
            expect(score2.playerX).toBe(0);
            expect(score2.gameHistory).toEqual([]);
        });

        test('GIVEN manual score updates WHEN updating session score THEN scores should be tracked correctly', () => {
            // Given: Manual score updates needed
            // When: Manually updating session scores
            GameEngine.updateSessionScore('X');
            GameEngine.updateSessionScore('O');
            GameEngine.updateSessionScore(null); // Draw
            
            // Then: Scores should be tracked correctly
            const sessionScore = GameEngine.getSessionScore();
            expect(sessionScore.playerX).toBe(1);
            expect(sessionScore.playerO).toBe(1);
            expect(sessionScore.draws).toBe(1);
            expect(sessionScore.gamesPlayed).toBe(3);
            expect(sessionScore.gameHistory).toHaveLength(3);
        });
    });
});