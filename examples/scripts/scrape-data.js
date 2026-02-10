/**
 * Example main script that uses local helper modules.
 *
 * This script demonstrates the recommended approach:
 * - Keep main script simple and focused on Playwright operations
 * - Extract complex logic to helper modules
 * - Helper modules can use any Node.js modules
 * - No configuration needed!
 *
 * Usage:
 *   browser_run_script_file({
 *     filePath: './examples/scripts/scrape-data.js',
 *     params: {
 *       url: 'https://example.com',
 *       selector: '#data-table'
 *     }
 *   })
 */

async (page, params) => {
  // Import local helpers - always allowed, no configuration needed
  const helpers = require('./utils/helpers');

  // Navigate to the page
  await page.goto(params.url);

  // Wait for the data to load
  await page.waitForSelector(params.selector);

  // Extract data from the page
  const rawData = await page.evaluate((selector) => {
    const element = document.querySelector(selector);
    return element ? element.textContent : '';
  }, params.selector);

  // Process the data using helper functions
  const parsedData = helpers.parseCSV(rawData);
  const formattedData = parsedData.map(row => ({
    ...row,
    date: helpers.formatDate(row.date)
  }));

  // Save the results
  const timestamp = Date.now();
  helpers.writeData(`scrape-${timestamp}.json`, formattedData);

  return {
    success: true,
    recordCount: formattedData.length,
    outputFile: `scrape-${timestamp}.json`
  };
}
