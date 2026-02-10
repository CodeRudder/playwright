/**
 * Test helper utilities for runScriptFile tests
 */

module.exports = {
  /**
   * Simple greeting function
   */
  greet: (name) => {
    return `Hello, ${name}!`;
  },

  /**
   * Add two numbers
   */
  add: (a, b) => {
    return a + b;
  },

  /**
   * Format user data
   */
  formatUser: (user) => {
    return `${user.name} (${user.email})`;
  },

  /**
   * Async operation
   */
  asyncOperation: async (value) => {
    return new Promise(resolve => {
      setTimeout(() => resolve(value * 2), 10);
    });
  },
};
