/**
 * Copyright (c) Microsoft Corporation.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { createRequire } from 'module';
import { execSync } from 'child_process';

import { ManualPromise } from 'playwright-core/lib/utils';

import { z } from 'playwright-core/lib/mcpBundle';
import { defineTabTool } from './tool';

/**
 * Find the project root directory by looking for .git directory or package.json
 * Falls back to current working directory if not found
 */
function findProjectRoot(startDir: string): string {
  let currentDir = startDir;

  // Try to find .git directory (most reliable for git projects)
  while (currentDir !== path.dirname(currentDir)) {
    if (fs.existsSync(path.join(currentDir, '.git'))) {
      return currentDir;
    }
    currentDir = path.dirname(currentDir);
  }

  // Try git command as fallback
  try {
    const gitRoot = execSync('git rev-parse --show-toplevel', {
      cwd: startDir,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'ignore']
    }).trim();
    if (gitRoot && fs.existsSync(gitRoot)) {
      return gitRoot;
    }
  } catch {
    // Git command failed, continue to next method
  }

  // Try to find package.json
  currentDir = startDir;
  while (currentDir !== path.dirname(currentDir)) {
    if (fs.existsSync(path.join(currentDir, 'package.json'))) {
      return currentDir;
    }
    currentDir = path.dirname(currentDir);
  }

  // Fall back to current working directory
  return process.cwd();
}

/**
 * Resolve special variables in directory paths
 * ${scriptDir} -> directory containing the script file
 * ${projectRoot} -> project root directory
 */
function resolveDirectoryVariables(dir: string, scriptDir: string, projectRoot: string): string {
  return dir
    .replace('${scriptDir}', scriptDir)
    .replace('${projectRoot}', projectRoot);
}

/**
 * Check if a file path is within any of the allowed directories
 */
function isPathAllowed(filePath: string, allowedDirs: string[]): boolean {
  const normalizedPath = path.normalize(filePath);

  for (const allowedDir of allowedDirs) {
    const normalizedAllowedDir = path.normalize(allowedDir);
    const relativePath = path.relative(normalizedAllowedDir, normalizedPath);

    // Check if the file is within the allowed directory
    // relativePath should not start with '..' (going up) and should not be absolute
    if (!relativePath.startsWith('..') && !path.isAbsolute(relativePath)) {
      return true;
    }
  }

  return false;
}

const scriptFileSchema = z.object({
  filePath: z.string().describe('The absolute or relative path to the JavaScript file to execute. The file should export a function that takes a page object and optional params as parameters, e.g., `async (page, params) => { await page.click(params.selector); return "done"; }`'),
  params: z.record(z.string(), z.any()).optional().describe('Optional parameters object to pass to the script. Parameters must be JSON-serializable.'),
});

const runScriptFile = defineTabTool({
  capability: 'core',
  schema: {
    name: 'browser_run_script_file',
    title: 'Run local JavaScript file',
    description: 'Execute a local JavaScript file with Playwright page context',
    inputSchema: scriptFileSchema,
    type: 'action',
  },

  handle: async (tab, params, response) => {
    try {
      // Resolve the file path
      const resolvedPath = path.resolve(params.filePath);

      // Check if file exists
      if (!fs.existsSync(resolvedPath)) {
        response.addError(`File not found: ${resolvedPath}`);
        return;
      }

      // Read the file content
      const fileContent = fs.readFileSync(resolvedPath, 'utf-8');

      // Get script parameters (default to empty object)
      const scriptParams = params.params || {};

      // Format display: show relative path if possible, clearly separate file and params
      const cwd = process.cwd();
      const displayPath = resolvedPath.startsWith(cwd)
        ? './' + path.relative(cwd, resolvedPath)
        : resolvedPath;

      // Build display message with clear separation
      let displayMessage = `Script: ${displayPath}`;

      if (Object.keys(scriptParams).length > 0) {
        displayMessage += `\nParams:\n${JSON.stringify(scriptParams, null, 2)}`;
      }

      response.addCode(displayMessage);

      // Execute the script
      const __end__ = new ManualPromise<void>();

      // Create a require function scoped to the script file's directory
      const scriptRequire = createRequire(resolvedPath);

      // Get security config
      const allowedModules = tab.context.config.scriptExecution.allowedModules;
      const allowedDirectories = tab.context.config.scriptExecution.allowedDirectories;

      // Resolve directory variables
      const scriptDir = path.dirname(resolvedPath);
      const projectRoot = findProjectRoot(scriptDir);
      const resolvedAllowedDirs = allowedDirectories.map(dir =>
        resolveDirectoryVariables(dir, scriptDir, projectRoot)
      );

      // Create a secure require wrapper that checks against whitelist
      const secureRequire = (moduleName: string) => {
        // Check if it's a local file path (relative or absolute)
        if (moduleName.startsWith('./') || moduleName.startsWith('../') || moduleName.startsWith('/')) {
          // Resolve the module path
          const requestedPath = path.resolve(scriptDir, moduleName);

          // Security check: verify the path is within allowed directories
          if (!isPathAllowed(requestedPath, resolvedAllowedDirs)) {
            throw new Error(
              `Security: Cannot require modules outside allowed directories.\n` +
              `Requested: ${moduleName}\n\n` +
              `To allow this path, add its directory to your config:\n` +
              `  { "scriptExecution": { "allowedDirectories": ["\\${scriptDir}", "\\${projectRoot}", "${path.dirname(requestedPath)}"] } }`
            );
          }

          return scriptRequire(moduleName);
        }

        // Check if all modules are allowed
        if (allowedModules.includes('*')) {
          return scriptRequire(moduleName);
        }

        // Check if the specific module is allowed
        if (allowedModules.includes(moduleName)) {
          return scriptRequire(moduleName);
        }

        // Module not allowed - throw error with helpful message
        throw new Error(
          `Security: Module '${moduleName}' is not allowed.\n\n` +
          `To allow this module, add it to your config:\n` +
          `  { "scriptExecution": { "allowedModules": ["${moduleName}"] } }\n\n` +
          `Tip: Consider extracting logic to local files (./utils/helpers.js) instead.`
        );
      };

      const context = {
        page: tab.page,
        __end__,
        require: secureRequire, // Use secure require wrapper
        console: console, // Add console for debugging
        process: process, // Add process for cwd, etc.
        __dirname: path.dirname(resolvedPath), // Add __dirname for relative imports
        __filename: resolvedPath, // Add __filename
      };
      vm.createContext(context);

      await tab.waitForCompletion(async () => {
        const snippet = `(async () => {
          try {
            const scriptFunction = ${fileContent};
            const scriptParams = ${JSON.stringify(scriptParams)};
            const result = await scriptFunction(page, scriptParams);
            __end__.resolve(JSON.stringify(result));
          } catch (e) {
            __end__.reject(e);
          }
        })()`;

        await vm.runInContext(snippet, context);
        const result = await __end__;
        if (typeof result === 'string')
          response.addTextResult(result);
      });

      response.setIncludeSnapshot();
    } catch (error: any) {
      response.addError(`Failed to execute script file: ${error.message}`);
    }
  },
});

export default [
  runScriptFile,
];
