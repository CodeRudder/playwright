/**
 * 登录脚本 - 支持参数传递
 *
 * 使用方式：
 * {
 *   "name": "browser_run_script_file",
 *   "arguments": {
 *     "filePath": "./examples/scripts/login.js",
 *     "params": {
 *       "username": "testuser",
 *       "password": "password123",
 *       "loginUrl": "https://example.com/login"
 *     }
 *   }
 * }
 */

async (page, params) => {
  // 导入工具类
  const helpers = require('./utils/playwright-helpers');

  // 获取参数，提供默认值
  const {
    username = 'defaultUser',
    password = 'defaultPass',
    loginUrl = 'https://example.com/login',
    usernameSelector = '#username',
    passwordSelector = '#password',
    submitSelector = '#submit',
    timeout = 10000,
  } = params || {};

  try {
    // 1. 导航到登录页面
    console.log(`Navigating to: ${loginUrl}`);
    await page.goto(loginUrl);
    await helpers.waitForPageLoad(page);

    // 2. 填充登录表单
    console.log(`Filling login form for user: ${username}`);
    await helpers.fillForm(page, {
      [usernameSelector]: username,
      [passwordSelector]: password,
    });

    // 3. 点击登录按钮
    console.log('Clicking submit button');
    await helpers.clickElement(page, submitSelector, { timeout });

    // 4. 等待登录完成（可以根据实际情况调整）
    await helpers.waitForPageLoad(page, 'networkidle');

    // 5. 验证登录是否成功（示例：检查是否跳转或出现特定元素）
    const currentUrl = page.url();
    const isLoginPage = currentUrl.includes('login');

    return {
      success: !isLoginPage,
      username,
      currentUrl,
      message: isLoginPage ? 'Login may have failed - still on login page' : 'Login successful',
    };
  } catch (error) {
    console.error('Login failed:', error.message);
    return {
      success: false,
      error: error.message,
      username,
    };
  }
}
