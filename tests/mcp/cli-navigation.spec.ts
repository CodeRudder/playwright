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

import { test, expect } from './cli-fixtures';

test('go-back', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  await cli('goto', server.PREFIX);
  const { output } = await cli('go-back');
  expect(output).toContain(`### Page
- Page URL: ${server.HELLO_WORLD}
- Page Title: Title`);
});

test('go-forward', async ({ cli, server }) => {
  await cli('open', server.PREFIX);
  await cli('goto', server.HELLO_WORLD);
  await cli('go-back');
  const { output } = await cli('go-forward');
  expect(output).toContain(`### Page
- Page URL: ${server.HELLO_WORLD}
- Page Title: Title`);
});

test('run-code', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const { output } = await cli('run-code', '() => page.title()');
  expect(output).toContain('"Title"');
});

test('run-script-file simple', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/simple-test.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain('"Title"');
});

test('run-script-file with page manipulation', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/set-content-test.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain('Hello from script file!');
  expect(output).toContain('"success":true');
});

test('run-script-file returns page info', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/page-info-test.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain(server.HELLO_WORLD);
  expect(output).toContain('"title":"Title"');
  expect(output).toContain('"hasContent":true');
});

test('run-script-file with non-existent file', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/non-existent.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain('File not found');
});

test('run-script-file complex form interaction', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/complex-form-test.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain('"success":true');
  expect(output).toContain('testuser123');
  expect(output).toContain('test@example.com');
  expect(output).toContain('"agreedToTerms":true');
  expect(output).toContain('表单填充和提交成功');
});

test('run-script-file interactive elements', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/interactive-elements-test.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain('"success":true');
  expect(output).toContain('Playwright测试');
  expect(output).toContain('"finalCounterValue":0');
  expect(output).toContain('"finalItemCount":3');
  expect(output).toContain('"selectedColor":"blue"');
});

test('run-script-file element collection', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/element-collection-test.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain('"success":true');
  expect(output).toContain('元素采集完成');
  expect(output).toContain('element-collection.json');
  expect(output).toContain('"totalElements"');
  expect(output).toContain('position');
  expect(output).toContain('size');

  // 从输出中提取文件路径
  const outputMatch = output.match(/"outputFile":"([^"]+)"/);
  expect(outputMatch).toBeTruthy();

  const fs = require('fs');
  const outputFile = outputMatch[1];
  expect(fs.existsSync(outputFile)).toBe(true);

  // 读取并验证 JSON 文件内容
  const jsonData = JSON.parse(fs.readFileSync(outputFile, 'utf-8'));
  expect(jsonData.totalElements).toBeGreaterThan(0);
  expect(jsonData.elements).toBeDefined();
  expect(Array.isArray(jsonData.elements)).toBe(true);
  expect(jsonData.elements[0]).toHaveProperty('position');
  expect(jsonData.elements[0]).toHaveProperty('size');
  expect(jsonData.elements[0]).toHaveProperty('boundingBox');
});

test('run-script-file business elements collection', async ({ cli, server }) => {
  await cli('open', server.HELLO_WORLD);
  const scriptPath = require('path').resolve(__dirname, 'test-scripts/business-elements-collection.js');
  const { output } = await cli('run-script-file', scriptPath);
  expect(output).toContain('"success":true');
  expect(output).toContain('业务元素采集完成');
  expect(output).toContain('business-elements-collection.json');

  // 验证返回的数据结构
  expect(output).toContain('navigation');
  expect(output).toContain('actionButtons');
  expect(output).toContain('inputs');
  expect(output).toContain('layout');

  // 从输出中提取文件路径
  const outputMatch = output.match(/"outputFile":"([^"]+)"/);
  expect(outputMatch).toBeTruthy();

  const fs = require('fs');
  const outputFile = outputMatch[1];
  expect(fs.existsSync(outputFile)).toBe(true);

  // 读取并验证业务元素数据
  const jsonData = JSON.parse(fs.readFileSync(outputFile, 'utf-8'));
  expect(jsonData.summary.totalElements).toBeGreaterThan(0);
  expect(jsonData.elements).toHaveProperty('navigation');
  expect(jsonData.elements).toHaveProperty('actionButtons');
  expect(jsonData.elements).toHaveProperty('inputs');
  expect(jsonData.elements).toHaveProperty('layout');

  // 验证元素包含位置和尺寸信息
  const firstCategory = Object.values(jsonData.elements)[0];
  const firstElement = Object.values(firstCategory)[0];
  expect(firstElement.elements[0]).toHaveProperty('position');
  expect(firstElement.elements[0]).toHaveProperty('size');
  expect(firstElement.elements[0]).toHaveProperty('center');
  expect(firstElement.elements[0]).toHaveProperty('state');
});
