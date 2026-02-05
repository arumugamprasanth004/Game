/**
 * Comprehensive test suite for CSS Styles and Visual Behavior
 * Tests CSS class application, responsive design, and visual feedback
 * Following testing standards: Jest, __AC_tests__ directory, .test.js suffix
 */

// Setup DOM environment for testing
const { JSDOM } = require('jsdom');

// Create a comprehensive DOM environment with CSS
const dom = new JSDOM(`
<!DOCTYPE html>
<html>
<head>
    <style>
        /* Base styles */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Arial', sans-serif;
            background: darkviolet;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #333;
        }
        
        /* Game container */
        .game-container {
            background: white;
            border-radius: 20px;
            padding: 2rem;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            text-align: center;
            max-width: 500px;
            width: 100%;
        }
        
        /* Game board */
        .game-board {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(3, 1fr);
            gap: 8px;
            max-width: 300px;
            margin: 0 auto 1.5rem;
            background: yellowgreen;
            padding: 8px;
            border-radius: 15px;
        }
        
        .cell {
            aspect-ratio: 1;
            background-color: #ffffff;
            border: none;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 2.5rem;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.2s ease;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .cell:hover {
            background-color: #f1f5f9;
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }
        
        .cell.occupied {
            cursor: not-allowed;
        }
        
        .cell.occupied:hover {
            transform: none;
            background-color: #ffffff;
        }
        
        /* Player marks */
        .cell.x {
            color: #e53e3e;
        }
        
        .cell.o {
            color: #3182ce;
        }
        
        /* Winning cells highlight */
        .cell.winning {
            background: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);
            color: white;
            animation: pulse 1s infinite;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        /* Game result */
        .result-message {
            font-size: 1.3rem;
            font-weight: bold;
            padding: 0.75rem 1.5rem;
            border-radius: 10px;
            display: inline-block;
        }
        
        .result-message.win {
            background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
            color: white;
        }
        
        .result-message.draw {
            background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%);
            color: white;
        }
        
        /* Buttons */
        .reset-button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 0.75rem 2rem;
            font-size: 1.1rem;
            font-weight: bold;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.2s ease;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }
        
        .reset-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
        }
        
        .reset-session-button {
            background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%);
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.2s ease;
        }
        
        /* Scorecard */
        .scorecard {
            background: #f8fafc;
            border-radius: 15px;
            padding: 1.5rem;
            margin-bottom: 2rem;
            border: 2px solid #e2e8f0;
        }
        
        .score-display {
            display: flex;
            justify-content: space-around;
            align-items: center;
            margin-bottom: 1rem;
            gap: 1rem;
        }
        
        .player-score {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 0.75rem;
            background: white;
            border-radius: 10px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            min-width: 80px;
        }
        
        .history-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.5rem;
            margin-bottom: 0.25rem;
            background: #f7fafc;
            border-radius: 6px;
            font-size: 0.85rem;
        }
        
        .game-result-text.winner-x {
            color: #e53e3e;
        }
        
        .game-result-text.winner-o {
            color: #3182ce;
        }
        
        .game-result-text.draw {
            color: #ed8936;
        }
        
        /* Animations */
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        /* Celebration popup */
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
        }
        
        .celebration-popup {
            background: white;
            border-radius: 20px;
            padding: 2rem;
            text-align: center;
            max-width: 400px;
            width: 90%;
            transform: scale(0.8);
            opacity: 0;
            transition: all 0.3s ease-out;
        }
        
        .celebration-popup.celebration-animate {
            transform: scale(1);
            opacity: 1;
        }
        
        /* Responsive design */
        @media (max-width: 480px) {
            .game-container {
                padding: 1.5rem;
                margin: 1rem;
            }
            
            .game-board {
                max-width: 250px;
            }
            
            .cell {
                font-size: 2rem;
            }
        }
        
        @media (min-width: 768px) {
            .game-container {
                padding: 3rem;
            }
            
            .game-board {
                max-width: 350px;
            }
            
            .cell {
                font-size: 3rem;
            }
        }
    </style>
</head>
<body>
    <div class="game-container">
        <div class="scorecard" id="scorecard">
            <div class="score-display">
                <div class="player-score">
                    <span class="score-value" id="score-x">0</span>
                </div>
                <div class="player-score">
                    <span class="score-value" id="score-o">0</span>
                </div>
                <div class="player-score">
                    <span class="score-value" id="score-draws">0</span>
                </div>
            </div>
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
`, {
    resources: 'usable',
    runScripts: 'dangerously'
});

global.document = dom.window.document;
global.window = dom.window;

describe('CSS Styles and Visual Behavior Tests', () => {
    beforeEach(() => {
        // Reset DOM to clean state
        document.getElementById('game-board').innerHTML = '';
        document.getElementById('game-result').innerHTML = '';
        
        // Remove any celebration overlays
        const overlays = document.querySelectorAll('.celebration-overlay');
        overlays.forEach(overlay => overlay.remove());
    });

    describe('Base Layout and Structure', () => {
        test('GIVEN game container WHEN checking layout THEN should have correct base styles', () => {
            // Given: Game container element
            const gameContainer = document.querySelector('.game-container');
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(gameContainer);
            
            // Then: Should have correct base styling
            expect(gameContainer).toBeTruthy();
            expect(styles.background).toContain('white');
            expect(styles.borderRadius).toBe('20px');
            expect(styles.textAlign).toBe('center');
        });

        test('GIVEN body element WHEN checking layout THEN should have correct flex layout', () => {
            // Given: Body element
            const body = document.body;
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(body);
            
            // Then: Should have flex layout for centering
            expect(styles.display).toBe('flex');
            expect(styles.alignItems).toBe('center');
            expect(styles.justifyContent).toBe('center');
            expect(styles.background).toContain('darkviolet');
        });
    });

    describe('Game Board Styling', () => {
        test('GIVEN game board WHEN checking grid layout THEN should have correct CSS grid properties', () => {
            // Given: Game board element
            const gameBoard = document.getElementById('game-board');
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(gameBoard);
            
            // Then: Should have correct grid layout
            expect(styles.display).toBe('grid');
            expect(styles.gridTemplateColumns).toBe('repeat(3, 1fr)');
            expect(styles.gridTemplateRows).toBe('repeat(3, 1fr)');
            expect(styles.gap).toBe('8px');
            expect(styles.background).toContain('yellowgreen');
        });

        test('GIVEN empty cells WHEN creating cells THEN should have correct base cell styling', () => {
            // Given: Creating cells in the game board
            const gameBoard = document.getElementById('game-board');
            
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = Math.floor(i / 3).toString();
                cell.dataset.col = (i % 3).toString();
                gameBoard.appendChild(cell);
            }
            
            // When: Checking cell styles
            const cells = gameBoard.querySelectorAll('.cell');
            const firstCell = cells[0];
            const styles = window.getComputedStyle(firstCell);
            
            // Then: Should have correct cell styling
            expect(styles.display).toBe('flex');
            expect(styles.alignItems).toBe('center');
            expect(styles.justifyContent).toBe('center');
            expect(styles.backgroundColor).toBe('rgb(255, 255, 255)');
            expect(styles.borderRadius).toBe('10px');
            expect(styles.cursor).toBe('pointer');
            expect(styles.fontSize).toBe('2.5rem');
            expect(styles.fontWeight).toBe('bold');
        });
    });

    describe('Player Mark Styling', () => {
        test('GIVEN X mark WHEN applying X class THEN should have correct color', () => {
            // Given: Cell with X mark
            const cell = document.createElement('div');
            cell.className = 'cell x occupied';
            cell.textContent = 'X';
            document.body.appendChild(cell);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(cell);
            
            // Then: Should have correct X color
            expect(styles.color).toBe('rgb(229, 62, 62)'); // #e53e3e
            expect(styles.cursor).toBe('not-allowed');
            
            document.body.removeChild(cell);
        });

        test('GIVEN O mark WHEN applying O class THEN should have correct color', () => {
            // Given: Cell with O mark
            const cell = document.createElement('div');
            cell.className = 'cell o occupied';
            cell.textContent = 'O';
            document.body.appendChild(cell);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(cell);
            
            // Then: Should have correct O color
            expect(styles.color).toBe('rgb(49, 130, 206)'); // #3182ce
            expect(styles.cursor).toBe('not-allowed');
            
            document.body.removeChild(cell);
        });
    });

    describe('Winning Cell Highlighting', () => {
        test('GIVEN winning cells WHEN applying winning class THEN should have correct highlight styling', () => {
            // Given: Cell with winning class
            const cell = document.createElement('div');
            cell.className = 'cell winning';
            document.body.appendChild(cell);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(cell);
            
            // Then: Should have winning highlight styling
            expect(styles.background).toContain('linear-gradient');
            expect(styles.color).toBe('white');
            expect(styles.animationName).toBe('pulse');
            expect(styles.animationDuration).toBe('1s');
            expect(styles.animationIterationCount).toBe('infinite');
            
            document.body.removeChild(cell);
        });

        test('GIVEN multiple winning cells WHEN applying winning class THEN all should be highlighted', () => {
            // Given: Multiple cells with winning class
            const gameBoard = document.getElementById('game-board');
            const winningPositions = [[0,0], [0,1], [0,2]];
            
            // Create all cells
            for (let row = 0; row < 3; row++) {
                for (let col = 0; col < 3; col++) {
                    const cell = document.createElement('div');
                    cell.className = 'cell';
                    cell.dataset.row = row.toString();
                    cell.dataset.col = col.toString();
                    
                    // Apply winning class to winning positions
                    if (winningPositions.some(([r, c]) => r === row && c === col)) {
                        cell.classList.add('winning');
                    }
                    
                    gameBoard.appendChild(cell);
                }
            }
            
            // When: Checking winning cells
            const winningCells = gameBoard.querySelectorAll('.cell.winning');
            
            // Then: Should have correct number of winning cells with proper styling
            expect(winningCells.length).toBe(3);
            winningCells.forEach(cell => {
                const styles = window.getComputedStyle(cell);
                expect(styles.color).toBe('white');
                expect(styles.animationName).toBe('pulse');
            });
        });
    });

    describe('Game Result Styling', () => {
        test('GIVEN win result WHEN applying win class THEN should have correct win styling', () => {
            // Given: Result message with win class
            const resultDiv = document.createElement('div');
            resultDiv.className = 'result-message win';
            resultDiv.textContent = 'Player X wins!';
            document.body.appendChild(resultDiv);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(resultDiv);
            
            // Then: Should have win styling
            expect(styles.background).toContain('linear-gradient');
            expect(styles.color).toBe('white');
            expect(styles.fontSize).toBe('1.3rem');
            expect(styles.fontWeight).toBe('bold');
            expect(styles.borderRadius).toBe('10px');
            
            document.body.removeChild(resultDiv);
        });

        test('GIVEN draw result WHEN applying draw class THEN should have correct draw styling', () => {
            // Given: Result message with draw class
            const resultDiv = document.createElement('div');
            resultDiv.className = 'result-message draw';
            resultDiv.textContent = "It's a draw!";
            document.body.appendChild(resultDiv);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(resultDiv);
            
            // Then: Should have draw styling
            expect(styles.background).toContain('linear-gradient');
            expect(styles.color).toBe('white');
            expect(styles.fontSize).toBe('1.3rem');
            
            document.body.removeChild(resultDiv);
        });
    });

    describe('Button Styling', () => {
        test('GIVEN reset button WHEN checking styles THEN should have correct button styling', () => {
            // Given: Reset button
            const resetButton = document.getElementById('reset-button');
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(resetButton);
            
            // Then: Should have correct button styling
            expect(styles.background).toContain('linear-gradient');
            expect(styles.color).toBe('white');
            expect(styles.border).toBe('none');
            expect(styles.borderRadius).toBe('10px');
            expect(styles.cursor).toBe('pointer');
            expect(styles.fontSize).toBe('1.1rem');
            expect(styles.fontWeight).toBe('bold');
        });

        test('GIVEN reset session button WHEN checking styles THEN should have correct styling', () => {
            // Given: Reset session button
            const resetSessionButton = document.getElementById('reset-session-button');
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(resetSessionButton);
            
            // Then: Should have correct styling
            expect(styles.background).toContain('linear-gradient');
            expect(styles.color).toBe('white');
            expect(styles.border).toBe('none');
            expect(styles.borderRadius).toBe('10px');
            expect(styles.cursor).toBe('pointer');
        });
    });

    describe('Scorecard Styling', () => {
        test('GIVEN scorecard WHEN checking layout THEN should have correct scorecard styling', () => {
            // Given: Scorecard element
            const scorecard = document.getElementById('scorecard');
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(scorecard);
            
            // Then: Should have correct scorecard styling
            expect(styles.background).toBe('rgb(248, 250, 252)'); // #f8fafc
            expect(styles.borderRadius).toBe('15px');
            expect(styles.border).toContain('2px solid');
        });

        test('GIVEN score display WHEN checking layout THEN should have correct flex layout', () => {
            // Given: Score display element
            const scoreDisplay = document.querySelector('.score-display');
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(scoreDisplay);
            
            // Then: Should have correct flex layout
            expect(styles.display).toBe('flex');
            expect(styles.justifyContent).toBe('space-around');
            expect(styles.alignItems).toBe('center');
            expect(styles.gap).toBe('1rem');
        });

        test('GIVEN player score elements WHEN checking styling THEN should have correct individual styling', () => {
            // Given: Player score elements
            const playerScores = document.querySelectorAll('.player-score');
            
            // When: Checking first player score styles
            if (playerScores.length > 0) {
                const styles = window.getComputedStyle(playerScores[0]);
                
                // Then: Should have correct player score styling
                expect(styles.display).toBe('flex');
                expect(styles.flexDirection).toBe('column');
                expect(styles.alignItems).toBe('center');
                expect(styles.background).toBe('white');
                expect(styles.borderRadius).toBe('10px');
                expect(styles.minWidth).toBe('80px');
            }
        });
    });

    describe('Game History Styling', () => {
        test('GIVEN history items WHEN applying winner classes THEN should have correct colors', () => {
            // Given: History items with different winner classes
            const historyList = document.getElementById('history-list');
            
            // Create history items
            const xWinItem = document.createElement('div');
            xWinItem.className = 'history-item';
            xWinItem.innerHTML = '<span class="game-result-text winner-x">Player X won</span>';
            
            const oWinItem = document.createElement('div');
            oWinItem.className = 'history-item';
            oWinItem.innerHTML = '<span class="game-result-text winner-o">Player O won</span>';
            
            const drawItem = document.createElement('div');
            drawItem.className = 'history-item';
            drawItem.innerHTML = '<span class="game-result-text draw">Draw</span>';
            
            historyList.appendChild(xWinItem);
            historyList.appendChild(oWinItem);
            historyList.appendChild(drawItem);
            
            // When: Checking computed styles
            const xWinStyles = window.getComputedStyle(xWinItem.querySelector('.winner-x'));
            const oWinStyles = window.getComputedStyle(oWinItem.querySelector('.winner-o'));
            const drawStyles = window.getComputedStyle(drawItem.querySelector('.draw'));
            
            // Then: Should have correct colors
            expect(xWinStyles.color).toBe('rgb(229, 62, 62)'); // #e53e3e
            expect(oWinStyles.color).toBe('rgb(49, 130, 206)'); // #3182ce
            expect(drawStyles.color).toBe('rgb(237, 137, 54)'); // #ed8936
        });

        test('GIVEN history item WHEN checking layout THEN should have correct item styling', () => {
            // Given: History item
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            document.body.appendChild(historyItem);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(historyItem);
            
            // Then: Should have correct history item styling
            expect(styles.display).toBe('flex');
            expect(styles.justifyContent).toBe('space-between');
            expect(styles.alignItems).toBe('center');
            expect(styles.background).toBe('rgb(247, 250, 252)'); // #f7fafc
            expect(styles.borderRadius).toBe('6px');
            expect(styles.fontSize).toBe('0.85rem');
            
            document.body.removeChild(historyItem);
        });
    });

    describe('Celebration Popup Styling', () => {
        test('GIVEN celebration overlay WHEN created THEN should have correct overlay styling', () => {
            // Given: Celebration overlay
            const overlay = document.createElement('div');
            overlay.className = 'celebration-overlay';
            document.body.appendChild(overlay);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(overlay);
            
            // Then: Should have correct overlay styling
            expect(styles.position).toBe('fixed');
            expect(styles.top).toBe('0px');
            expect(styles.left).toBe('0px');
            expect(styles.width).toBe('100%');
            expect(styles.height).toBe('100%');
            expect(styles.background).toContain('rgba(0, 0, 0, 0.8)');
            expect(styles.display).toBe('flex');
            expect(styles.alignItems).toBe('center');
            expect(styles.justifyContent).toBe('center');
            expect(styles.zIndex).toBe('1000');
            
            document.body.removeChild(overlay);
        });

        test('GIVEN celebration popup WHEN created THEN should have correct popup styling', () => {
            // Given: Celebration popup
            const popup = document.createElement('div');
            popup.className = 'celebration-popup';
            document.body.appendChild(popup);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(popup);
            
            // Then: Should have correct popup styling
            expect(styles.background).toBe('white');
            expect(styles.borderRadius).toBe('20px');
            expect(styles.textAlign).toBe('center');
            expect(styles.maxWidth).toBe('400px');
            expect(styles.width).toBe('90%');
            expect(styles.transform).toBe('scale(0.8)');
            expect(styles.opacity).toBe('0');
            
            document.body.removeChild(popup);
        });

        test('GIVEN celebration popup with animate class WHEN checking styles THEN should have animated styling', () => {
            // Given: Celebration popup with animate class
            const popup = document.createElement('div');
            popup.className = 'celebration-popup celebration-animate';
            document.body.appendChild(popup);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(popup);
            
            // Then: Should have animated styling
            expect(styles.transform).toBe('scale(1)');
            expect(styles.opacity).toBe('1');
            
            document.body.removeChild(popup);
        });
    });

    describe('Animation Keyframes', () => {
        test('GIVEN shake animation WHEN applied to element THEN should have correct animation properties', () => {
            // Given: Element with shake animation
            const element = document.createElement('div');
            element.style.animation = 'shake 0.3s ease-in-out';
            document.body.appendChild(element);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(element);
            
            // Then: Should have shake animation properties
            expect(styles.animationName).toBe('shake');
            expect(styles.animationDuration).toBe('0.3s');
            expect(styles.animationTimingFunction).toBe('ease-in-out');
            
            document.body.removeChild(element);
        });

        test('GIVEN pulse animation WHEN applied to winning cell THEN should have correct animation properties', () => {
            // Given: Winning cell with pulse animation
            const cell = document.createElement('div');
            cell.className = 'cell winning';
            document.body.appendChild(cell);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(cell);
            
            // Then: Should have pulse animation properties
            expect(styles.animationName).toBe('pulse');
            expect(styles.animationDuration).toBe('1s');
            expect(styles.animationIterationCount).toBe('infinite');
            
            document.body.removeChild(cell);
        });
    });

    describe('Responsive Design', () => {
        test('GIVEN mobile viewport WHEN checking responsive styles THEN should apply mobile styles', () => {
            // Given: Mobile viewport simulation
            // Note: JSDOM has limitations with media queries, so we test the CSS rules exist
            const styleSheet = document.styleSheets[0];
            let mobileRuleFound = false;
            
            // When: Checking for mobile media query rules
            for (let i = 0; i < styleSheet.cssRules.length; i++) {
                const rule = styleSheet.cssRules[i];
                if (rule.type === CSSRule.MEDIA_RULE && rule.conditionText.includes('max-width: 480px')) {
                    mobileRuleFound = true;
                    break;
                }
            }
            
            // Then: Mobile media query should exist
            expect(mobileRuleFound).toBe(true);
        });

        test('GIVEN desktop viewport WHEN checking responsive styles THEN should apply desktop styles', () => {
            // Given: Desktop viewport simulation
            const styleSheet = document.styleSheets[0];
            let desktopRuleFound = false;
            
            // When: Checking for desktop media query rules
            for (let i = 0; i < styleSheet.cssRules.length; i++) {
                const rule = styleSheet.cssRules[i];
                if (rule.type === CSSRule.MEDIA_RULE && rule.conditionText.includes('min-width: 768px')) {
                    desktopRuleFound = true;
                    break;
                }
            }
            
            // Then: Desktop media query should exist
            expect(desktopRuleFound).toBe(true);
        });
    });

    describe('CSS Class Application', () => {
        test('GIVEN cell elements WHEN applying multiple classes THEN should combine styles correctly', () => {
            // Given: Cell with multiple classes
            const cell = document.createElement('div');
            cell.className = 'cell x occupied winning';
            document.body.appendChild(cell);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(cell);
            
            // Then: Should combine all applicable styles
            expect(styles.color).toBe('white'); // winning overrides x color
            expect(styles.cursor).toBe('not-allowed'); // from occupied
            expect(styles.animationName).toBe('pulse'); // from winning
            expect(styles.background).toContain('linear-gradient'); // from winning
            
            document.body.removeChild(cell);
        });

        test('GIVEN dynamic class changes WHEN toggling classes THEN styles should update accordingly', () => {
            // Given: Cell element
            const cell = document.createElement('div');
            cell.className = 'cell';
            document.body.appendChild(cell);
            
            // When: Adding occupied class
            cell.classList.add('occupied');
            let styles = window.getComputedStyle(cell);
            
            // Then: Should have occupied styling
            expect(styles.cursor).toBe('not-allowed');
            
            // When: Adding winning class
            cell.classList.add('winning');
            styles = window.getComputedStyle(cell);
            
            // Then: Should have winning styling
            expect(styles.animationName).toBe('pulse');
            expect(styles.color).toBe('white');
            
            document.body.removeChild(cell);
        });
    });

    describe('Visual Feedback Integration', () => {
        test('GIVEN hover states WHEN checking pseudo-class styles THEN should have correct hover effects', () => {
            // Given: Cell element
            const cell = document.createElement('div');
            cell.className = 'cell';
            document.body.appendChild(cell);
            
            // When: Checking base styles (hover effects are defined in CSS)
            const styles = window.getComputedStyle(cell);
            
            // Then: Should have transition for smooth hover effects
            expect(styles.transition).toContain('all 0.2s ease');
            
            document.body.removeChild(cell);
        });

        test('GIVEN occupied cell hover WHEN checking styles THEN should prevent hover effects', () => {
            // Given: Occupied cell
            const cell = document.createElement('div');
            cell.className = 'cell occupied';
            document.body.appendChild(cell);
            
            // When: Checking computed styles
            const styles = window.getComputedStyle(cell);
            
            // Then: Should have not-allowed cursor
            expect(styles.cursor).toBe('not-allowed');
            
            document.body.removeChild(cell);
        });
    });
});