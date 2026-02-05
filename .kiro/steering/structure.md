# Project Structure

## File Organization

```
├── index.html              # Main HTML entry point
├── main.js                 # Application coordinator/bootstrap
├── gameEngine.js           # Core game logic module
├── uiController.js         # DOM manipulation and UI module  
├── styles.css              # All styling and animations
├── package.json            # Dependencies and scripts
├── tests/
│   ├── setup.js           # Jest configuration and mocks
│   └── unit/
│       └── gameEngine.test.js  # Unit tests for game logic
└── .kiro/
    ├── specs/             # Feature specifications
    └── steering/          # Project guidelines (this folder)
```

## Architecture Patterns

### Module Pattern
- **IIFE (Immediately Invoked Function Expression)** for encapsulation
- **Revealing Module Pattern** with public API exposure
- **Namespace objects** (GameEngine, UIController) to avoid global pollution

### Separation of Concerns
- **gameEngine.js**: Pure game logic, no DOM dependencies
- **uiController.js**: DOM manipulation, event handling, visual effects
- **main.js**: Coordination layer connecting engine and UI
- **styles.css**: All visual styling including animations

### File Naming Conventions
- **camelCase** for JavaScript files and functions
- **kebab-case** for CSS classes and IDs
- **PascalCase** for module namespaces (GameEngine, UIController)

## Code Organization Rules

### JavaScript Modules
- Each module should have a single responsibility
- Use strict mode (`'use strict';`) in all modules
- Export public API through return statement
- Keep internal state private within closures

### Testing Structure
- **Unit tests** in `tests/unit/` directory
- **Test files** follow `*.test.js` naming convention
- **Setup file** provides common mocks and utilities
- **Property-based tests** should be clearly marked with requirement links

### CSS Organization
- **Mobile-first** responsive design approach
- **Component-based** styling (game-container, game-board, cell, etc.)
- **Animation keyframes** defined at bottom of file
- **Media queries** for responsive breakpoints

## Dependencies
- **Minimal external dependencies** - prefer vanilla JavaScript
- **Testing libraries only** - no runtime dependencies
- **Static file serving** - no build process required