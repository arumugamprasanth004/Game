# Technology Stack

## Core Technologies

- **Frontend**: Vanilla JavaScript (ES5/ES6), HTML5, CSS3
- **Testing**: Jest with jsdom environment, fast-check for property-based testing
- **Build System**: None (static files served directly)
- **Package Management**: npm

## Development Dependencies

```json
{
  "jest": "^29.7.0",
  "fast-check": "^3.15.0", 
  "@jest/globals": "^29.7.0"
}
```

## Common Commands

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode  
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Development Server
```bash
# Start local development server (Python required)
npm run serve
# Opens server at http://localhost:8000
```

### File Structure
- Static HTML/CSS/JS files served directly
- No build process or compilation required
- Tests run in Node.js environment with jsdom

## Testing Configuration

- **Test Environment**: jsdom for DOM simulation
- **Setup**: `tests/setup.js` provides mocks and utilities
- **Coverage**: Excludes `main.js` and test files
- **Property-Based Testing**: Uses fast-check for comprehensive input validation

## Browser Compatibility

- Modern browsers supporting ES6 features
- CSS Grid and Flexbox support required
- No polyfills or transpilation currently used