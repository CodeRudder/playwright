# Script Examples - Best Practices

This directory demonstrates the recommended approach for organizing Playwright scripts.

## Project Structure

```
examples/scripts/
  ├── scrape-data.js          # Main script (simple, focused on Playwright)
  ├── utils/
  │   └── helpers.js          # Helper functions (can use any Node.js modules)
  ├── config/
  │   └── settings.json       # Configuration files
  └── output/                 # Generated output files
```

## Key Principles

### 1. Keep Main Scripts Simple

Main scripts should focus on Playwright operations:
- Page navigation
- Element interaction
- Data extraction
- Calling helper functions

### 2. Extract Complex Logic to Helper Modules

Helper modules handle:
- File I/O operations
- Data processing
- API calls
- Complex calculations

### 3. No Configuration Needed

- Local files (relative paths) are always allowed
- Helper modules can use any Node.js modules
- No need to configure `allowedModules`

## Example Usage

```javascript
// Main script: scrape-data.js
async (page, params) => {
  // Import helpers - always allowed!
  const helpers = require('./utils/helpers');

  // Use Playwright
  await page.goto(params.url);
  const data = await page.textContent('#data');

  // Use helpers for complex logic
  const processed = helpers.parseCSV(data);
  helpers.writeData('output.json', processed);

  return { success: true };
}
```

## Benefits

1. **Security**: Main script has minimal privileges
2. **Organization**: Clear separation of concerns
3. **Reusability**: Helper modules can be shared
4. **Testability**: Helper functions are easy to test
5. **No Configuration**: Works out of the box

## When to Use allowedModules

Only use `allowedModules` configuration if:
- You cannot extract logic to local files
- You need a specific npm package in the main script
- You're prototyping and need quick access to modules

Even then, consider refactoring to use local files for production.
