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

import { ManualPromise } from 'playwright-core/lib/utils';

import { z } from 'playwright-core/lib/mcpBundle';
import { defineTabTool } from './tool';

const scriptFileSchema = z.object({
  filePath: z.string().describe('The absolute or relative path to the JavaScript file to execute. The file should export a function that takes a page object as parameter, e.g., `async (page) => { await page.click("button"); return "done"; }`'),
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

      // Add code reference
      response.addCode(`// Executing script from: ${resolvedPath}\nawait (${fileContent})(page);`);

      // Execute the script
      const __end__ = new ManualPromise<void>();
      const context = {
        page: tab.page,
        __end__,
        require: require, // Add require to the context
        console: console, // Add console for debugging
        process: process, // Add process for cwd, etc.
      };
      vm.createContext(context);

      await tab.waitForCompletion(async () => {
        const snippet = `(async () => {
          try {
            const scriptFunction = ${fileContent};
            const result = await scriptFunction(page);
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
