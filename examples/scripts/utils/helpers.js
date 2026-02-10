const fs = require('fs');
const path = require('path');

/**
 * Helper functions that can use any Node.js modules.
 * This file is imported by main scripts using relative paths.
 */

module.exports = {
  /**
   * Read a configuration file
   */
  readConfig(filename) {
    const configPath = path.join(__dirname, '..', 'config', filename);
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  },

  /**
   * Write data to a file
   */
  writeData(filename, data) {
    const outputPath = path.join(__dirname, '..', 'output', filename);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
  },

  /**
   * Format a date string
   */
  formatDate(date) {
    return new Date(date).toISOString().split('T')[0];
  },

  /**
   * Parse CSV data
   */
  parseCSV(csvString) {
    const lines = csvString.trim().split('\n');
    const headers = lines[0].split(',');
    return lines.slice(1).map(line => {
      const values = line.split(',');
      return headers.reduce((obj, header, index) => {
        obj[header.trim()] = values[index]?.trim();
        return obj;
      }, {});
    });
  }
};
