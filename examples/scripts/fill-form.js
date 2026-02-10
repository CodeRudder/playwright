/**
 * 表单填充脚本 - 支持动态表单数据
 *
 * 使用方式：
 * {
 *   "name": "browser_run_script_file",
 *   "arguments": {
 *     "filePath": "./examples/scripts/fill-form.js",
 *     "params": {
 *       "formData": {
 *         "#name": "John Doe",
 *         "#email": "john@example.com",
 *         "#phone": "1234567890"
 *       },
 *       "submitButton": "#submit",
 *       "waitForResult": true
 *     }
 *   }
 * }
 */

async (page, params) => {
  const helpers = require('./utils/playwright-helpers');

  const {
    formData = {},
    submitButton = null,
    waitForResult = false,
    resultSelector = '#result',
    screenshotOnComplete = false,
  } = params || {};

  try {
    console.log('Filling form with data:', formData);

    // 1. 填充表单
    await helpers.fillForm(page, formData);

    // 2. 如果指定了提交按钮，则点击
    if (submitButton) {
      console.log(`Clicking submit button: ${submitButton}`);
      await helpers.clickElement(page, submitButton);
    }

    // 3. 如果需要等待结果
    let resultText = null;
    if (waitForResult && resultSelector) {
      console.log(`Waiting for result: ${resultSelector}`);
      await helpers.waitForElement(page, resultSelector);
      resultText = await helpers.getElementText(page, resultSelector);
    }

    // 4. 如果需要截图
    let screenshotPath = null;
    if (screenshotOnComplete) {
      screenshotPath = await helpers.takeScreenshot(page, 'form-complete');
      console.log(`Screenshot saved: ${screenshotPath}`);
    }

    return {
      success: true,
      formData,
      resultText,
      screenshotPath,
      message: 'Form filled successfully',
    };
  } catch (error) {
    console.error('Form filling failed:', error.message);
    return {
      success: false,
      error: error.message,
      formData,
    };
  }
}
