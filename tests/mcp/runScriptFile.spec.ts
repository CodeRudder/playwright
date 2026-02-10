import { test, expect, parseResponse } from './fixtures';
import fs from 'fs';
import path from 'path';
import os from 'os';

// ============================================================================
// Unit Tests - Basic Functionality
// ============================================================================

test('should execute a simple script file', async ({ client }) => {
    // Create a temporary script file
    const tmpDir = os.tmpdir();
    const scriptPath = path.join(tmpDir, 'test-script.js');
    const scriptContent = `async (page) => {
      await page.setContent('<h1>Hello from script</h1>');
      return 'Script executed successfully';
    }`;
    fs.writeFileSync(scriptPath, scriptContent);

    try {
      // Call the tool
      const result = await client.callTool({
        name: 'browser_run_script_file',
        arguments: {
          filePath: scriptPath,
        },
      });

      expect(result.isError).toBeFalsy();
      expect(result.content[0]?.text).toContain('Script executed successfully');
    } finally {
      // Clean up
      fs.unlinkSync(scriptPath);
    }
});

test('should handle script that returns data', async ({ client }) => {
    const tmpDir = os.tmpdir();
    const scriptPath = path.join(tmpDir, 'test-script-data.js');
    const scriptContent = `async (page) => {
      const title = await page.title();
      return { title, url: page.url() };
    }`;
    fs.writeFileSync(scriptPath, scriptContent);

    try {
      const result = await client.callTool({
        name: 'browser_run_script_file',
        arguments: {
          filePath: scriptPath,
        },
      });

      expect(result.isError).toBeFalsy();
      expect(result.content[0]?.text).toBeTruthy();
    } finally {
      fs.unlinkSync(scriptPath);
    }
});

test('should handle non-existent file', async ({ client }) => {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: '/non/existent/file.js',
      },
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('File not found');
});

test('should handle script with errors', async ({ client }) => {
    const tmpDir = os.tmpdir();
    const scriptPath = path.join(tmpDir, 'test-script-error.js');
    const scriptContent = `async (page) => {
      throw new Error('Intentional error');
    }`;
    fs.writeFileSync(scriptPath, scriptContent);

    try {
      const result = await client.callTool({
        name: 'browser_run_script_file',
        arguments: {
          filePath: scriptPath,
        },
      });

      expect(result.isError).toBe(true);
      expect(result.content[0]?.text).toContain('Failed to execute script file');
    } finally {
      fs.unlinkSync(scriptPath);
    }
});

test('should execute script with Playwright operations', async ({ client }) => {
    const tmpDir = os.tmpdir();
    const scriptPath = path.join(tmpDir, 'test-script-playwright.js');
    const scriptContent = `async (page) => {
      await page.setContent(\`
        <button id="myButton">Click me</button>
        <div id="result"></div>
        <script>
          document.getElementById('myButton').addEventListener('click', () => {
            document.getElementById('result').textContent = 'Clicked!';
          });
        </script>
      \`);

      await page.click('#myButton');
      const resultText = await page.textContent('#result');
      return resultText;
    }`;
    fs.writeFileSync(scriptPath, scriptContent);

    try {
      const result = await client.callTool({
        name: 'browser_run_script_file',
        arguments: {
          filePath: scriptPath,
        },
      });

      expect(result.isError).toBeFalsy();
      expect(result.content[0]?.text).toContain('Clicked!');
    } finally {
      fs.unlinkSync(scriptPath);
    }
});

// ============================================================================
// Unit Tests - Parameter Passing
// ============================================================================

test('should pass params to script', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-params.js');
  const scriptContent = `async (page, params) => {
    const { username, password } = params;
    return { username, password, received: true };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          username: 'testuser',
          password: 'testpass',
        },
      },
    });

    if (result.isError) {
      console.log('Error:', result.content[0]?.text);
    }
    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.username).toBe('testuser');
    expect(data.password).toBe('testpass');
    expect(data.received).toBe(true);
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('should handle script without params (backward compatibility)', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-no-params.js');
  const scriptContent = `async (page) => {
    return { message: 'No params needed' };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.message).toBe('No params needed');
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('should handle empty params object', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-empty-params.js');
  const scriptContent = `async (page, params) => {
    return { paramsReceived: params, isEmpty: Object.keys(params || {}).length === 0 };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {},
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.isEmpty).toBe(true);
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('should handle complex params object', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-complex-params.js');
  const scriptContent = `async (page, params) => {
    return {
      stringParam: params.name,
      numberParam: params.age,
      booleanParam: params.active,
      arrayParam: params.tags,
      objectParam: params.address,
    };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          name: 'John Doe',
          age: 30,
          active: true,
          tags: ['developer', 'tester'],
          address: { city: 'New York', zip: '10001' },
        },
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.stringParam).toBe('John Doe');
    expect(data.numberParam).toBe(30);
    expect(data.booleanParam).toBe(true);
    expect(data.arrayParam).toEqual(['developer', 'tester']);
    expect(data.objectParam).toEqual({ city: 'New York', zip: '10001' });
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('should use default values when params not provided', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-default-params.js');
  const scriptContent = `async (page, params) => {
    const { username = 'defaultUser', password = 'defaultPass' } = params || {};
    return { username, password };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.username).toBe('defaultUser');
    expect(data.password).toBe('defaultPass');
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

// ============================================================================
// Unit Tests - require() Support
// ============================================================================

test('should support require in script', async ({ client }) => {
  const tmpDir = os.tmpdir();

  // Create utils directory
  const utilsDir = path.join(tmpDir, 'utils');
  if (!fs.existsSync(utilsDir)) {
    fs.mkdirSync(utilsDir, { recursive: true });
  }

  // Create helper module
  const utilsPath = path.join(utilsDir, 'helpers.js');
  fs.writeFileSync(utilsPath, `
    module.exports = {
      greet: (name) => \`Hello, \${name}!\`,
      add: (a, b) => a + b,
    };
  `);

  // Create script that uses the helper
  const scriptPath = path.join(tmpDir, 'test-require.js');
  const scriptContent = `async (page, params) => {
    const helpers = require('./utils/helpers');
    return {
      greeting: helpers.greet(params.name),
      sum: helpers.add(params.a, params.b),
    };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: { name: 'World', a: 5, b: 3 },
      },
    });

    if (result.isError) {
      console.log('Error:', result.content[0]?.text);
    }
    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.greeting).toBe('Hello, World!');
    expect(data.sum).toBe(8);
  } finally {
    fs.unlinkSync(scriptPath);
    fs.unlinkSync(utilsPath);
    fs.rmSync(utilsDir, { recursive: true, force: true });
  }
});

test('should support __dirname and __filename', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-dirname.js');
  const scriptContent = `async (page, params) => {
    return {
      dirname: __dirname,
      filename: __filename,
      dirnameMatches: __dirname === '${tmpDir.replace(/\\/g, '\\\\')}',
      filenameMatches: __filename === '${scriptPath.replace(/\\/g, '\\\\')}',
    };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.dirnameMatches).toBe(true);
    expect(data.filenameMatches).toBe(true);
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('should support nested require with relative paths', async ({ client }) => {
  // Create unique temp directory for this test
  const testTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-test-'));

  // Create nested directory structure
  const utilsDir = path.join(testTmpDir, 'utils');
  const helpersDir = path.join(utilsDir, 'helpers');
  fs.mkdirSync(helpersDir, { recursive: true });

  // Create nested helper
  const mathHelperPath = path.join(helpersDir, 'math.js');
  fs.writeFileSync(mathHelperPath, `
    module.exports = {
      multiply: (a, b) => a * b,
    };
  `);

  // Create main helper that requires nested helper
  const mainHelperPath = path.join(utilsDir, 'main.js');
  fs.writeFileSync(mainHelperPath, `
    const math = require('./helpers/math');
    module.exports = {
      calculate: (a, b) => math.multiply(a, b) + 10,
    };
  `);

  // Create script
  const scriptPath = path.join(testTmpDir, 'test-nested-require.js');
  const scriptContent = `async (page, params) => {
    const main = require('./utils/main');
    return { result: main.calculate(params.a, params.b) };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: { a: 5, b: 3 },
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.result).toBe(25); // 5 * 3 + 10
  } finally {
    // Clean up the entire test directory
    fs.rmSync(testTmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// Integration Tests - Real-world Scenarios
// ============================================================================

test('integration: login script with params', async ({ client, server }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'login-script.js');
  const scriptContent = `async (page, params) => {
    const { username, password, loginUrl } = params;

    await page.goto(loginUrl);
    await page.fill('#username', username);
    await page.fill('#password', password);
    await page.click('#submit');

    return {
      success: true,
      username,
      currentUrl: page.url(),
    };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  // Setup test page
  server.setContent('/', `
    <form id="loginForm">
      <input type="text" id="username" />
      <input type="password" id="password" />
      <button id="submit" type="submit">Login</button>
    </form>
    <script>
      document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        window.location.href = '/dashboard';
      });
    </script>
  `, 'text/html');

  server.setContent('/dashboard', '<h1>Dashboard</h1>', 'text/html');

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          username: 'testuser',
          password: 'testpass',
          loginUrl: server.PREFIX,
        },
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.success).toBe(true);
    expect(data.username).toBe('testuser');
    expect(data.currentUrl).toContain('/dashboard');
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('integration: form filling with helper utils', async ({ client, server }) => {
  // Create unique temp directory for this test
  const testTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-test-'));

  // Create helper utils
  const utilsDir = path.join(testTmpDir, 'utils');
  fs.mkdirSync(utilsDir, { recursive: true });

  const helpersPath = path.join(utilsDir, 'form-helpers.js');
  fs.writeFileSync(helpersPath, `
    module.exports = {
      async fillForm(page, formData) {
        for (const [selector, value] of Object.entries(formData)) {
          await page.fill(selector, value);
        }
      },
      async submitForm(page, buttonSelector) {
        await page.click(buttonSelector);
      },
    };
  `);

  // Create script
  const scriptPath = path.join(testTmpDir, 'fill-form-script.js');
  const scriptContent = `async (page, params) => {
    const helpers = require('./utils/form-helpers');

    await page.goto(params.url);
    await helpers.fillForm(page, params.formData);
    await helpers.submitForm(page, params.submitButton);

    const resultText = await page.textContent('#result');
    return { success: true, result: resultText };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  // Setup test page
  server.setContent('/', `
    <form id="testForm">
      <input type="text" id="name" />
      <input type="email" id="email" />
      <button id="submit" type="submit">Submit</button>
    </form>
    <div id="result" style="display:none;"></div>
    <script>
      document.getElementById('testForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        document.getElementById('result').textContent = \`Submitted: \${name} (\${email})\`;
        document.getElementById('result').style.display = 'block';
      });
    </script>
  `, 'text/html');

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          url: server.PREFIX,
          formData: {
            '#name': 'John Doe',
            '#email': 'john@example.com',
          },
          submitButton: '#submit',
        },
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.success).toBe(true);
    expect(data.result).toContain('John Doe');
    expect(data.result).toContain('john@example.com');
  } finally {
    // Clean up the entire test directory
    fs.rmSync(testTmpDir, { recursive: true, force: true });
  }
});

test('integration: data scraping with params', async ({ client, server }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'scrape-script.js');
  const scriptContent = `async (page, params) => {
    await page.goto(params.url);

    const items = await page.$$eval(params.containerSelector, (containers, selectors) => {
      return containers.map(container => {
        const item = {};
        for (const [key, selector] of Object.entries(selectors)) {
          const element = container.querySelector(selector);
          item[key] = element ? element.textContent.trim() : null;
        }
        return item;
      });
    }, params.selectors);

    return { items, count: items.length };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  // Setup test page with items
  server.setContent('/', `
    <div class="item">
      <h2 class="title">Item 1</h2>
      <span class="price">$10</span>
    </div>
    <div class="item">
      <h2 class="title">Item 2</h2>
      <span class="price">$20</span>
    </div>
    <div class="item">
      <h2 class="title">Item 3</h2>
      <span class="price">$30</span>
    </div>
  `, 'text/html');

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          url: server.PREFIX,
          containerSelector: '.item',
          selectors: {
            title: '.title',
            price: '.price',
          },
        },
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.count).toBe(3);
    expect(data.items[0]).toEqual({ title: 'Item 1', price: '$10' });
    expect(data.items[1]).toEqual({ title: 'Item 2', price: '$20' });
    expect(data.items[2]).toEqual({ title: 'Item 3', price: '$30' });
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('integration: conditional execution based on params', async ({ client, server }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'conditional-script.js');
  const scriptContent = `async (page, params) => {
    await page.goto(params.url);

    const { action } = params;

    switch (action) {
      case 'click':
        await page.click(params.selector);
        return { action: 'click', selector: params.selector };

      case 'fill':
        await page.fill(params.selector, params.value);
        return { action: 'fill', selector: params.selector, value: params.value };

      case 'getText':
        const text = await page.textContent(params.selector);
        return { action: 'getText', selector: params.selector, text };

      default:
        throw new Error(\`Unknown action: \${action}\`);
    }
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  server.setContent('/', `
    <button id="btn">Click me</button>
    <input type="text" id="input" />
    <div id="text">Hello World</div>
  `, 'text/html');

  try {
    // Test click action
    const clickResult = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          url: server.PREFIX,
          action: 'click',
          selector: '#btn',
        },
      },
    });

    expect(clickResult.isError).toBeFalsy();
    const clickParsed = parseResponse(clickResult);
    const clickData = JSON.parse(clickParsed.result);
    expect(clickData.action).toBe('click');

    // Test fill action
    const fillResult = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          url: server.PREFIX,
          action: 'fill',
          selector: '#input',
          value: 'test value',
        },
      },
    });

    expect(fillResult.isError).toBeFalsy();
    const fillParsed = parseResponse(fillResult);
    const fillData = JSON.parse(fillParsed.result);
    expect(fillData.action).toBe('fill');
    expect(fillData.value).toBe('test value');

    // Test getText action
    const getTextResult = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
        params: {
          url: server.PREFIX,
          action: 'getText',
          selector: '#text',
        },
      },
    });

    expect(getTextResult.isError).toBeFalsy();
    const getTextParsed = parseResponse(getTextResult);
    const getTextData = JSON.parse(getTextParsed.result);
    expect(getTextData.action).toBe('getText');
    expect(getTextData.text).toBe('Hello World');
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('integration: using test-scripts directory helpers', async ({ client }) => {
  const helperSourcePath = path.join(__dirname, 'test-scripts', 'utils', 'test-helpers.js');

  // Verify the helper file exists
  expect(fs.existsSync(helperSourcePath)).toBe(true);

  // Create a temp directory for the script and copy helper file there
  const scriptDir = path.join(os.tmpdir(), 'playwright-test-' + Date.now());
  fs.mkdirSync(scriptDir, { recursive: true });

  const helperDestPath = path.join(scriptDir, 'test-helpers.js');
  fs.copyFileSync(helperSourcePath, helperDestPath);

  const testScriptPath = path.join(scriptDir, 'use-test-helpers.js');
  const scriptContent = `async (page, params) => {
    const helpers = require('./test-helpers.js');

    return {
      greeting: helpers.greet(params.name),
      sum: helpers.add(params.a, params.b),
      formatted: helpers.formatUser(params.user),
      doubled: await helpers.asyncOperation(params.value),
    };
  }`;
  fs.writeFileSync(testScriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: testScriptPath,
        params: {
          name: 'Tester',
          a: 10,
          b: 20,
          user: { name: 'John', email: 'john@test.com' },
          value: 5,
        },
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.greeting).toBe('Hello, Tester!');
    expect(data.sum).toBe(30);
    expect(data.formatted).toBe('John (john@test.com)');
    expect(data.doubled).toBe(10);
  } finally {
    fs.unlinkSync(testScriptPath);
    fs.unlinkSync(helperDestPath);
    fs.rmdirSync(scriptDir);
  }
});

// ============================================================================
// Security Tests - require() Whitelist
// ============================================================================

test('security: should block require() by default', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-blocked-require.js');
  const scriptContent = `async (page) => {
    const fs = require('fs');
    return { success: true };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    // Should fail because fs is not in the whitelist
    expect(result.isError).toBeTruthy();
    expect(result.content[0]?.text).toContain('Security');
    expect(result.content[0]?.text).toContain('fs');
    expect(result.content[0]?.text).toContain('not in the allowed modules list');
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('security: should allow whitelisted modules', async ({ startClient }) => {
  // Start client with custom config that allows 'path' module
  const { client } = await startClient({
    config: {
      scriptExecution: {
        allowedModules: ['path'],
      },
    },
  });

  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-allowed-require.js');
  const scriptContent = `async (page) => {
    const path = require('path');
    return { result: path.join('a', 'b', 'c') };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.result).toBe(path.join('a', 'b', 'c'));
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('security: should allow all modules with wildcard', async ({ startClient }) => {
  // Start client with wildcard to allow all modules
  const { client } = await startClient({
    config: {
      scriptExecution: {
        allowedModules: ['*'],
      },
    },
  });

  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-wildcard-require.js');
  const scriptContent = `async (page) => {
    const fs = require('fs');
    const path = require('path');
    const os = require('os');
    return {
      hasFs: typeof fs.readFileSync === 'function',
      hasPath: typeof path.join === 'function',
      hasOs: typeof os.tmpdir === 'function',
    };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.hasFs).toBe(true);
    expect(data.hasPath).toBe(true);
    expect(data.hasOs).toBe(true);
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('security: should allow multiple whitelisted modules', async ({ startClient }) => {
  // Start client with multiple allowed modules
  const { client } = await startClient({
    config: {
      scriptExecution: {
        allowedModules: ['path', 'os'],
      },
    },
  });

  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-multiple-allowed.js');
  const scriptContent = `async (page) => {
    const path = require('path');
    const os = require('os');
    return {
      pathResult: path.basename('/foo/bar/baz.txt'),
      osResult: os.platform(),
    };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.pathResult).toBe('baz.txt');
    expect(data.osResult).toBe(os.platform());
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('security: should block non-whitelisted module when others are allowed', async ({ startClient }) => {
  // Start client with only 'path' allowed
  const { client } = await startClient({
    config: {
      scriptExecution: {
        allowedModules: ['path'],
      },
    },
  });

  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-blocked-with-whitelist.js');
  const scriptContent = `async (page) => {
    const path = require('path');  // This should work
    const fs = require('fs');      // This should fail
    return { success: true };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    // Should fail because fs is not in the whitelist
    expect(result.isError).toBeTruthy();
    expect(result.content[0]?.text).toContain('Security');
    expect(result.content[0]?.text).toContain('fs');
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

// ============================================================================
// Security Tests - Path Traversal Protection
// ============================================================================

test('security: should block path traversal attacks', async ({ client }) => {
  const tmpDir = os.tmpdir();
  const scriptPath = path.join(tmpDir, 'test-path-traversal.js');
  const scriptContent = `async (page) => {
    // Try to access a file outside the script directory
    const secrets = require('../../../etc/passwd');
    return { success: true };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    // Should fail due to path traversal protection
    expect(result.isError).toBeTruthy();
    expect(result.content[0]?.text).toContain('Security');
    expect(result.content[0]?.text).toContain('outside allowed directories');
  } finally {
    fs.unlinkSync(scriptPath);
  }
});

test('security: should allow files in subdirectories', async ({ client }) => {
  // Create unique temp directory for this test
  const testTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-test-'));
  const utilsDir = path.join(testTmpDir, 'utils');
  fs.mkdirSync(utilsDir, { recursive: true });

  const helperPath = path.join(utilsDir, 'helper.js');
  fs.writeFileSync(helperPath, `
    module.exports = {
      getValue: () => 'helper-value'
    };
  `);

  const scriptPath = path.join(testTmpDir, 'test-subdirectory.js');
  const scriptContent = `async (page) => {
    const helper = require('./utils/helper');
    return { value: helper.getValue() };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    expect(result.isError).toBeFalsy();
    const parsed = parseResponse(result);
    const data = JSON.parse(parsed.result);
    expect(data.value).toBe('helper-value');
  } finally {
    fs.rmSync(testTmpDir, { recursive: true, force: true });
  }
});

test('security: should block access to parent directory files', async ({ client }) => {
  // Create directory structure:
  // tmpDir/
  //   sensitive.txt
  //   scripts/
  //     test-script.js (tries to access ../sensitive.txt)
  const testTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-test-'));
  const scriptsDir = path.join(testTmpDir, 'scripts');
  fs.mkdirSync(scriptsDir, { recursive: true });

  // Create a "sensitive" file in parent directory
  const sensitivePath = path.join(testTmpDir, 'sensitive.js');
  fs.writeFileSync(sensitivePath, `
    module.exports = { secret: 'should-not-access' };
  `);

  const scriptPath = path.join(scriptsDir, 'test-parent-access.js');
  const scriptContent = `async (page) => {
    // Try to access file in parent directory
    const sensitive = require('../sensitive');
    return { secret: sensitive.secret };
  }`;
  fs.writeFileSync(scriptPath, scriptContent);

  try {
    const result = await client.callTool({
      name: 'browser_run_script_file',
      arguments: {
        filePath: scriptPath,
      },
    });

    // Should fail due to path traversal protection
    expect(result.isError).toBeTruthy();
    expect(result.content[0]?.text).toContain('Security');
    expect(result.content[0]?.text).toContain('outside allowed directories');
  } finally {
    fs.rmSync(testTmpDir, { recursive: true, force: true });
  }
});
