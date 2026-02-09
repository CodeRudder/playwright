import { test, expect } from './fixtures';
import fs from 'fs';
import path from 'path';
import os from 'os';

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
