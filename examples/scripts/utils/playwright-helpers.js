/**
 * Playwright 工具函数库
 *
 * 提供常用的 Playwright 操作辅助函数
 */

module.exports = {
  /**
   * 等待元素出现
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 元素选择器
   * @param {object} options - 选项
   * @param {number} options.timeout - 超时时间（毫秒）
   */
  async waitForElement(page, selector, options = {}) {
    const timeout = options.timeout || 5000;
    await page.waitForSelector(selector, { timeout, ...options });
    return page.locator(selector);
  },

  /**
   * 批量填充表单
   * @param {Page} page - Playwright page 对象
   * @param {object} formData - 表单数据，键为选择器，值为要填充的值
   * @example
   * await fillForm(page, {
   *   '#username': 'testuser',
   *   '#email': 'test@example.com',
   *   '#password': 'password123'
   * });
   */
  async fillForm(page, formData) {
    for (const [selector, value] of Object.entries(formData)) {
      await page.fill(selector, value);
    }
  },

  /**
   * 生成测试数据
   * @param {string} prefix - 前缀
   * @returns {object} 测试数据对象
   */
  generateTestData(prefix = 'test') {
    const timestamp = Date.now();
    return {
      username: `${prefix}_user_${timestamp}`,
      email: `${prefix}_${timestamp}@example.com`,
      password: `Pass_${timestamp}!`,
      timestamp,
    };
  },

  /**
   * 等待并点击元素
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 元素选择器
   * @param {object} options - 选项
   */
  async clickElement(page, selector, options = {}) {
    await this.waitForElement(page, selector, options);
    await page.click(selector);
  },

  /**
   * 截图并返回路径
   * @param {Page} page - Playwright page 对象
   * @param {string} name - 截图名称
   * @param {string} outputDir - 输出目录
   */
  async takeScreenshot(page, name, outputDir = './screenshots') {
    const fs = require('fs');
    const path = require('path');

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const filename = `${name}_${Date.now()}.png`;
    const filepath = path.join(outputDir, filename);
    await page.screenshot({ path: filepath });
    return filepath;
  },

  /**
   * 等待页面加载完成
   * @param {Page} page - Playwright page 对象
   * @param {string} state - 加载状态：'load', 'domcontentloaded', 'networkidle'
   */
  async waitForPageLoad(page, state = 'networkidle') {
    await page.waitForLoadState(state);
  },

  /**
   * 获取元素文本内容
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 元素选择器
   * @returns {string} 元素文本内容
   */
  async getElementText(page, selector) {
    const element = await this.waitForElement(page, selector);
    return await element.textContent();
  },

  /**
   * 检查元素是否可见
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 元素选择器
   * @returns {boolean} 是否可见
   */
  async isElementVisible(page, selector) {
    try {
      const element = page.locator(selector);
      return await element.isVisible();
    } catch (error) {
      return false;
    }
  },

  /**
   * 滚动到元素位置
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 元素选择器
   */
  async scrollToElement(page, selector) {
    await page.locator(selector).scrollIntoViewIfNeeded();
  },

  /**
   * 等待并获取元素属性
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 元素选择器
   * @param {string} attribute - 属性名
   * @returns {string|null} 属性值
   */
  async getElementAttribute(page, selector, attribute) {
    const element = await this.waitForElement(page, selector);
    return await element.getAttribute(attribute);
  },

  /**
   * 选择下拉框选项
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 下拉框选择器
   * @param {string|string[]} value - 要选择的值
   */
  async selectOption(page, selector, value) {
    await page.selectOption(selector, value);
  },

  /**
   * 上传文件
   * @param {Page} page - Playwright page 对象
   * @param {string} selector - 文件输入框选择器
   * @param {string|string[]} filePath - 文件路径
   */
  async uploadFile(page, selector, filePath) {
    await page.setInputFiles(selector, filePath);
  },

  /**
   * 执行 JavaScript 代码
   * @param {Page} page - Playwright page 对象
   * @param {string|Function} script - 要执行的脚本
   * @param {any} arg - 传递给脚本的参数
   * @returns {any} 脚本执行结果
   */
  async evaluate(page, script, arg) {
    return await page.evaluate(script, arg);
  },

  /**
   * 等待指定时间
   * @param {number} ms - 等待时间（毫秒）
   */
  async sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  /**
   * 重试执行函数
   * @param {Function} fn - 要执行的函数
   * @param {object} options - 选项
   * @param {number} options.retries - 重试次数
   * @param {number} options.delay - 重试延迟（毫秒）
   */
  async retry(fn, options = {}) {
    const retries = options.retries || 3;
    const delay = options.delay || 1000;

    for (let i = 0; i < retries; i++) {
      try {
        return await fn();
      } catch (error) {
        if (i === retries - 1) throw error;
        await this.sleep(delay);
      }
    }
  },
};
