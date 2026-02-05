/**
 * Jest setup file for Tic Tac Toe tests
 * Configures testing environment and global utilities
 */

// Add TextEncoder/TextDecoder polyfills for Node.js compatibility
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock DOM elements for testing
global.document = {
    getElementById: jest.fn(),
    createElement: jest.fn(),
    querySelector: jest.fn(),
    querySelectorAll: jest.fn(),
    addEventListener: jest.fn(),
    head: {
        appendChild: jest.fn()
    },
    readyState: 'complete'
};

global.window = {
    addEventListener: jest.fn()
};

// Console setup for cleaner test output
global.console = {
    ...console,
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn()
};

// Test utilities
global.createMockElement = function(tagName = 'div') {
    return {
        tagName: tagName.toUpperCase(),
        className: '',
        textContent: '',
        innerHTML: '',
        dataset: {},
        style: {},
        classList: {
            add: jest.fn(),
            remove: jest.fn(),
            contains: jest.fn(() => false),
            toggle: jest.fn()
        },
        addEventListener: jest.fn(),
        appendChild: jest.fn(),
        querySelector: jest.fn(),
        querySelectorAll: jest.fn(() => [])
    };
};

// Reset mocks before each test
beforeEach(() => {
    jest.clearAllMocks();
});