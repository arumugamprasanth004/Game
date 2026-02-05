# Design Document: Tic Tac Toe Game

## Overview

The Tic Tac Toe game is implemented as a client-side web application using vanilla JavaScript, HTML, and CSS. The architecture follows a clear separation of concerns with a game engine handling business logic and a UI controller managing user interactions and display updates.

The system uses a modular approach where the core game logic is independent of the presentation layer, making it testable and maintainable. The game state is managed through a centralized state object that tracks the board configuration, current player, and game status.

## Implementation Status

**Completed Components:**
- **Game Engine Module**: Fully implemented with comprehensive functionality
  - Game state initialization and management
  - Move validation and placement logic with move count tracking
  - Win detection for all patterns (rows, columns, diagonals)
  - Draw detection and game completion states
  - Session score tracking with game history
  - Player turn management and state transitions
  - Comprehensive unit test coverage

- **UI Controller Module**: Fully implemented with visual enhancements
  - DOM manipulation and event handling
  - Board rendering with winning cell highlighting
  - Player display updates and move count tracking
  - Game result display with celebration popups
  - Session scorecard management and history display
  - Visual feedback for invalid moves (shake animation)
  - Celebration popup system with auto-close functionality

- **CSS Styling System**: Complete visual design implementation
  - Responsive grid layout with mobile/desktop breakpoints
  - Player mark styling (X in red, O in blue)
  - Winning cell highlighting with pulse animation
  - Celebration popup styling with overlay and animations
  - Session scorecard styling with game history
  - Shake animation for invalid move feedback
  - Modern gradient design with smooth transitions

**Remaining Components:**
- Property-based testing suite (partially implemented, needs completion)
- Main application integration testing

## Architecture

The application follows a Model-View-Controller (MVC) pattern adapted for client-side JavaScript:

```mermaid
graph TD
    A[HTML Interface] --> B[UI Controller]
    B --> C[Game Engine]
    C --> D[Game State]
    D --> C
    C --> B
    B --> A
    
    E[CSS Styles] --> A
    F[Event Handlers] --> B
```

**Core Components:**
- **Game Engine**: Pure JavaScript module containing all game logic
- **UI Controller**: Manages DOM interactions and visual updates
- **Game State**: Centralized state management for board and game status
- **Event System**: Handles user clicks and game events

## Components and Interfaces

### Game Engine Module

The Game Engine is the core business logic component that manages game rules and state transitions.

**Key Functions:**
```javascript
// Core game logic interface
const GameEngine = {
    initializeGame(): GameState
    makeMove(row: number, col: number, player: string): MoveResult
    checkWinCondition(board: Array<Array<string>>): WinResult
    checkDrawCondition(board: Array<Array<string>>): boolean
    resetGame(): GameState
    getCurrentPlayer(): string
    getGameState(): GameState
    getMoveCount(): number
    getSessionScore(): SessionScore
    updateSessionScore(winner: string|null): void
    resetSessionScore(): void
}
```

**State Management:**
- Maintains 3x3 board as a 2D array
- Tracks current player (X or O)
- Manages game status (playing, won, draw)
- Stores winning combination when applicable
- Maintains session scorecard with player wins, draws, and game history
- Tracks total number of moves made in the current game

### UI Controller Module

The UI Controller handles all DOM manipulation and user interaction.

**Key Functions:**
```javascript
const UIController = {
    initializeElements(): void
    renderBoard(gameState: GameState): void
    updatePlayerDisplay(currentPlayer: string): void
    updateMoveCountDisplay(moveCount: number): void
    displayGameResult(result: GameResult): void
    highlightWinningCells(winningCells: Array<Position>): void
    attachEventListeners(onCellClick: Function, onResetClick: Function): void
    resetDisplay(): void
    showError(message: string): void
    getCellElement(row: number, col: number): Element|null
    showInvalidMoveEffect(row: number, col: number): void
    showCelebrationPopup(winner: string): void
    displaySessionScore(sessionScore: SessionScore): void
    updateSessionScoreDisplay(sessionScore: SessionScore): void
}
```

**Responsibilities:**
- Initializes and caches DOM element references
- Renders game board to DOM with dynamic cell generation
- Handles click events on cells with coordinate mapping
- Updates player turn display
- Shows game results and winning combinations
- Manages reset button functionality
- Provides visual feedback for invalid moves (shake animation)
- Displays celebration popup with emojis for wins
- Handles error display and logging
- Manages CSS animations and dynamic styling
- Displays and updates session score information
- Shows game history and statistics

### Event Handling System

**Cell Click Handler:**
```javascript
function handleCellClick(row: number, col: number) {
    const moveResult = GameEngine.makeMove(row, col, GameEngine.getCurrentPlayer())
    if (moveResult.valid) {
        UIController.renderBoard(GameEngine.getGameState())
        UIController.updatePlayerDisplay(GameEngine.getCurrentPlayer())
        
        if (moveResult.gameEnded) {
            UIController.displayGameResult(moveResult.result)
            if (moveResult.winningCells) {
                UIController.highlightWinningCells(moveResult.winningCells)
            }
        }
    }
}
```

## Data Models

### GameState Interface
```javascript
interface GameState {
    board: string[][]           // 3x3 array of 'X', 'O', or ''
    currentPlayer: 'X' | 'O'    // Current player's turn
    status: 'playing' | 'won' | 'draw'  // Game status
    winner: 'X' | 'O' | null    // Winner if game is won
    winningCells: Position[]    // Positions of winning combination
    moveCount: number           // Total number of moves made in current game
}
```

### Position Interface
```javascript
interface Position {
    row: number    // 0-2
    col: number    // 0-2
}
```

### MoveResult Interface
```javascript
interface MoveResult {
    valid: boolean              // Whether move was valid
    gameEnded: boolean          // Whether game ended after move
    result: GameResult | null   // Game result if ended
    winningCells: Position[]    // Winning cells if won
}
```

### GameResult Interface
```javascript
interface GameResult {
    type: 'win' | 'draw'
    winner: 'X' | 'O' | null
    message: string
}
```

### SessionScore Interface
```javascript
interface SessionScore {
    playerX: number            // Number of wins for player X
    playerO: number            // Number of wins for player O
    draws: number              // Number of draw games
    gamesPlayed: number        // Total games played in session
    gameHistory: GameRecord[]  // Last 5 games with details
}
```

### GameRecord Interface
```javascript
interface GameRecord {
    gameNumber: number         // Sequential game number
    winner: 'X' | 'O' | null  // Winner of the game (null for draw)
    timestamp: string          // Time when game ended
}
```

## HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tic Tac Toe</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="game-container">
        <h1>Tic Tac Toe</h1>
        <div class="session-score" id="session-score">
            <div class="score-item">
                <span class="score-label">Player X:</span>
                <span class="score-value" id="score-x">0</span>
            </div>
            <div class="score-item">
                <span class="score-label">Player O:</span>
                <span class="score-value" id="score-o">0</span>
            </div>
            <div class="score-item">
                <span class="score-label">Draws:</span>
                <span class="score-value" id="score-draws">0</span>
            </div>
        </div>
        <div class="player-display">
            <span id="current-player">Player X's Turn</span>
        </div>
        <div class="game-board" id="game-board">
            <!-- 3x3 grid of cells generated by JavaScript -->
        </div>
        <div class="game-result" id="game-result"></div>
        <div class="game-controls">
            <button class="reset-button" id="reset-button">New Game</button>
            <button class="reset-session-button" id="reset-session-button">Reset Session</button>
        </div>
    </div>
    
    <script src="gameEngine.js"></script>
    <script src="uiController.js"></script>
    <script src="main.js"></script>
</body>
</html>
```

## CSS Design System

**Visual Design Approach:**
The game uses a clean, modern design with a solid darkviolet background that provides strong contrast for the white game container. This creates a focused, distraction-free gaming environment.

**Layout Structure:**
```css
body {
    font-family: 'Arial', sans-serif;
    background: darkviolet;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
}

.game-container {
    background: white;
    border-radius: 20px;
    padding: 2rem;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    max-width: 400px;
}
```

**Responsive Grid Layout:**
```css
.game-board {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(3, 1fr);
    gap: 8px;
    max-width: 300px;
    margin: 0 auto;
    background: #e2e8f0;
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
```

**Session Score Styling:**
```css
.session-score {
    display: flex;
    justify-content: space-around;
    background: #f7fafc;
    border-radius: 10px;
    padding: 1rem;
    margin-bottom: 1rem;
    border: 2px solid #e2e8f0;
}

.score-item {
    text-align: center;
}

.score-label {
    display: block;
    font-size: 0.875rem;
    color: #4a5568;
    margin-bottom: 0.25rem;
}

.score-value {
    display: block;
    font-size: 1.5rem;
    font-weight: bold;
    color: #2d3748;
}

.game-controls {
    display: flex;
    gap: 1rem;
    justify-content: center;
    margin-top: 1rem;
}

.reset-session-button {
    background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 10px;
    cursor: pointer;
    font-weight: bold;
    transition: all 0.2s ease;
}

.reset-session-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
```

**Responsive Breakpoints:**
- Mobile: < 480px (smaller grid, adjusted font sizes)
- Tablet: 480px - 768px (medium grid)
- Desktop: > 768px (full-size grid)

**Celebration Popup Styling:**
```css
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
    max-width: 300px;
    transform: scale(0.8);
    opacity: 0;
    transition: all 0.3s ease;
}

.celebration-popup.celebration-animate {
    transform: scale(1);
    opacity: 1;
}

.celebration-emoji {
    font-size: 4rem;
    margin-bottom: 1rem;
}

.celebration-title {
    font-size: 1.5rem;
    font-weight: bold;
    color: #4a5568;
    margin-bottom: 0.5rem;
}

.celebration-winner {
    font-size: 1.2rem;
    color: #667eea;
    margin-bottom: 1rem;
}

.celebration-emojis {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
}

.celebration-close {
    background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
    color: white;
    border: none;
    padding: 0.5rem 1.5rem;
    border-radius: 10px;
    cursor: pointer;
    font-weight: bold;
}
```

**Animation Keyframes:**
```css
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis and property reflection, the following properties capture the essential correctness requirements for the Tic Tac Toe game:

### Property 1: Valid Move Placement
*For any* empty cell on the game board and any current player, making a move should place that player's mark in the specified cell and the move should be accepted as valid.
**Validates: Requirements 1.2**

### Property 2: Invalid Move Rejection  
*For any* occupied cell on the game board, attempting to make a move should be rejected and the board state should remain unchanged.
**Validates: Requirements 1.3**

### Property 3: Player Turn Switching
*For any* valid move made by the current player, the game should switch to the other player for the next turn.
**Validates: Requirements 2.2**

### Property 4: Invalid Move Player Persistence
*For any* invalid move attempt, the current player should remain unchanged.
**Validates: Requirements 2.3**

### Property 5: Comprehensive Win Detection
*For any* board configuration where three identical marks (X or O) appear in a row, column, or diagonal, the game should detect a win condition and declare that player the winner.
**Validates: Requirements 3.1, 3.2, 3.3**

### Property 6: Win State Move Prevention
*For any* game state where a win has been detected, all subsequent move attempts should be rejected and the board should remain unchanged.
**Validates: Requirements 3.5**

### Property 7: Draw Detection
*For any* board configuration where all nine cells are filled and no win condition exists, the game should detect and declare a draw.
**Validates: Requirements 4.1**

### Property 8: Draw State Move Prevention
*For any* game state where a draw has been detected, all subsequent move attempts should be rejected and the board should remain unchanged.
**Validates: Requirements 4.3**

### Property 9: Comprehensive Game Reset
*For any* game state (playing, won, or draw), triggering a reset should clear all marks from the board, set the current player to X, set the game status to playing, and clear any result messages.
**Validates: Requirements 5.2, 5.3, 5.4, 5.5**

### Property 10: UI State Consistency
*For any* game state, the UI should accurately reflect the current board configuration, current player, and game status.
**Validates: Requirements 1.4, 2.1**

### Property 11: Game Result Display
*For any* completed game (win or draw), the UI should display the appropriate result message with correct winner information.
**Validates: Requirements 6.1, 6.2**

### Property 12: Winning Combination Highlighting
*For any* win condition, the UI should highlight the specific cells that form the winning combination.
**Validates: Requirements 3.4**

### Property 13: Celebration Display
*For any* win condition, the UI should display a celebration popup with the winning player information.
**Validates: Requirements 8.1**

### Property 14: Invalid Move Visual Feedback
*For any* invalid move attempt on an occupied cell, the UI should provide visual feedback through animation.
**Validates: Requirements 8.2**

### Property 15: Session Score Tracking
*For any* completed game (win or draw), the session score should be updated to reflect the game outcome and maintain accurate counts of wins, draws, and total games played.
**Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5**

### Property 16: Session Score Immutability
*For any* session score retrieval, the returned score object should be immutable and modifications should not affect the internal session state.
**Validates: Requirements 7.6**

### Property 17: Game History Management
*For any* series of completed games, the game history should maintain the last 5 games with correct winner and timestamp information.
**Validates: Requirements 7.4**

### Property 18: Session Score Reset
*For any* session score state, triggering a reset should clear all scores, game counts, and history to initial empty state.
**Validates: Requirements 7.7**

## User Experience Enhancements

The implementation includes several user experience enhancements beyond the basic requirements:

**Celebration System:**
- Animated celebration popup appears when a player wins
- Random emoji selection from celebration set (🎉, 🏆, 🎊, ✨, 🥳)
- Auto-close after 5 seconds with manual close option
- Smooth animations and transitions

**Visual Feedback:**
- Shake animation for invalid move attempts
- Hover effects on clickable cells
- Smooth transitions for all interactive elements
- Color-coded player marks (X in red, O in blue)

**Enhanced Styling:**
- Dynamic CSS injection for animations
- Responsive design with multiple breakpoints
- Gradient backgrounds for result messages and buttons
- Pulse animation for winning cell combinations

**Error Handling:**
- Graceful handling of missing DOM elements
- Console error logging for debugging
- Fallback behaviors for edge cases

## Error Handling

The system handles errors gracefully through validation and state management:

**Input Validation:**
- Cell click coordinates are validated to be within 0-2 range
- Move attempts on occupied cells are rejected with clear feedback
- Move attempts on completed games are prevented

**State Consistency:**
- Game state transitions are atomic and consistent
- Invalid state transitions are prevented
- UI updates are synchronized with game state changes

**Edge Cases:**
- Empty board initialization
- Simultaneous win conditions (first detected wins)
- Rapid clicking prevention through state checks
- Browser compatibility for event handling

## Testing Strategy

The testing approach uses comprehensive unit testing with property-based testing planned for future implementation:

**Current Unit Testing Implementation:**
- Comprehensive test coverage in `__AC_tests__/gameEngine.test.js`
- Specific examples of game scenarios (opening moves, specific win patterns)
- Edge cases (corner moves, center moves, diagonal wins)
- Boundary condition testing for all coordinate inputs
- Player turn management and validation
- Win detection for all patterns (rows, columns, diagonals)
- Draw detection and game completion states
- Session score tracking and immutability
- Game history management with 5-game limit
- Error conditions and invalid inputs
- State consistency validation

**Property-Based Testing (Planned):**
- Universal properties to be tested across randomized inputs using Jest with fast-check library
- Minimum 100 iterations per property test to ensure thorough coverage
- Each property test will reference its corresponding design document property
- Tag format: **Feature: tic-tac-toe, Property {number}: {property_text}**
- Properties will validate core game logic invariants

**Test Configuration:**
```javascript
// Current unit test structure
describe('GameEngine Comprehensive Tests', () => {
    test('GIVEN valid coordinates WHEN making moves THEN all boundary positions should be accepted', () => {
        // Given-When-Then format for clarity
        // Comprehensive boundary testing
    });
});
```

**Testing Organization:**
- `__AC_tests__/gameEngine.test.js` - Comprehensive unit tests for game engine
- `__AC_tests__/` - All test files following Jest conventions
- Property-based tests to be added in future iterations
- Integration tests for UI components when implemented

**Coverage Requirements:**
- 100% coverage of game logic functions (achieved)
- All win/draw detection algorithms tested (achieved)
- All state transitions validated (achieved)
- Session score management and immutability tested (achieved)
- Game history tracking and limits validated (achieved)
- UI rendering and event handling (to be implemented)