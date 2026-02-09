# Playwright MCP Script Examples

这个目录包含了用于 `browser_run_script_file` MCP 工具的示例脚本。

## 示例列表

### 1. simple-example.js
**功能**: 简单的页面内容设置和读取

**用法**:
```json
{
  "name": "browser_run_script_file",
  "arguments": {
    "filePath": "./examples/scripts/simple-example.js"
  }
}
```

**返回**:
```json
{
  "title": "Test Page",
  "heading": "Hello from Script File!",
  "message": "Page content set successfully"
}
```

### 2. form-interaction.js
**功能**: 表单填充和提交

**用法**:
```json
{
  "name": "browser_run_script_file",
  "arguments": {
    "filePath": "./examples/scripts/form-interaction.js"
  }
}
```

**返回**:
```json
{
  "result": "Submitted: John Doe (john@example.com)",
  "message": "Form submitted successfully"
}
```

### 3. data-extraction.js
**功能**: 从页面提取结构化数据

**用法**:
```json
{
  "name": "browser_run_script_file",
  "arguments": {
    "filePath": "./examples/scripts/data-extraction.js"
  }
}
```

**返回**:
```json
{
  "totalProducts": 3,
  "inStock": 2,
  "outOfStock": 1,
  "products": [
    { "name": "Laptop", "price": "$999", "stock": "In Stock" },
    { "name": "Mouse", "price": "$29", "stock": "In Stock" },
    { "name": "Keyboard", "price": "$79", "stock": "Out of Stock" }
  ],
  "message": "Data extracted successfully"
}
```

### 4. multi-step-workflow.js
**功能**: 复杂的多步骤用户交互流程

**用法**:
```json
{
  "name": "browser_run_script_file",
  "arguments": {
    "filePath": "./examples/scripts/multi-step-workflow.js"
  }
}
```

**返回**:
```json
{
  "success": true,
  "result": "Success! Data: {\"name\":\"Test User\",\"option\":\"option2\"}",
  "steps": [
    "Creating test page...",
    "Test page created",
    "Filling name...",
    "Name filled and moved to step 2",
    "Selecting option...",
    "Option selected and moved to step 3",
    "Confirming...",
    "Confirmed",
    "Result retrieved"
  ],
  "message": "Multi-step workflow completed successfully"
}
```

## 脚本编写规范

所有脚本文件应该遵循以下格式：

```javascript
async (page) => {
  // 你的 Playwright 代码
  // page 对象已经可用

  // 返回结果（可选）
  return {
    // 你的返回数据
  };
}
```

## 运行示例

### 使用 MCP 客户端

```javascript
const result = await client.callTool({
  name: 'browser_run_script_file',
  arguments: {
    filePath: './examples/scripts/simple-example.js'
  }
});

console.log(result);
```

### 使用命令行

```bash
# 假设你有一个 MCP CLI 工具
mcp-cli call browser_run_script_file --filePath ./examples/scripts/simple-example.js
```

## 创建自己的脚本

1. 创建一个新的 `.js` 文件
2. 使用上面的脚本格式
3. 编写你的 Playwright 代码
4. 通过 `browser_run_script_file` 工具执行

### 示例模板

```javascript
async (page) => {
  try {
    // 1. 导航或设置页面内容
    await page.goto('https://example.com');
    // 或
    // await page.setContent('<html>...</html>');

    // 2. 执行操作
    await page.click('#button');
    await page.fill('#input', 'value');

    // 3. 等待和验证
    await page.waitForSelector('.result');

    // 4. 提取数据
    const data = await page.textContent('.result');

    // 5. 返回结果
    return {
      success: true,
      data,
      message: 'Operation completed'
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}
```

## 调试技巧

### 1. 添加日志

```javascript
async (page) => {
  console.log('Step 1: Starting...');
  await page.goto('https://example.com');
  console.log('Step 2: Page loaded');
  // ...
}
```

### 2. 使用截图

```javascript
async (page) => {
  await page.screenshot({ path: 'debug-1.png' });
  await page.click('#button');
  await page.screenshot({ path: 'debug-2.png' });
}
```

### 3. 返回详细信息

```javascript
async (page) => {
  const steps = [];

  steps.push('Starting...');
  await page.goto('https://example.com');

  steps.push('Clicking button...');
  await page.click('#button');

  return {
    success: true,
    steps,
    url: page.url(),
    title: await page.title()
  };
}
```

## 最佳实践

1. **错误处理**: 始终使用 try-catch 包装你的代码
2. **返回有用信息**: 返回结构化的数据，包含成功/失败状态
3. **添加日志**: 在关键步骤添加日志，便于调试
4. **等待元素**: 使用 `waitForSelector` 确保元素存在
5. **清晰的返回值**: 返回清晰、结构化的数据

## 常见问题

### Q: 脚本中可以使用哪些 API？

A: 你可以使用所有 Playwright Page API。参考 [Playwright 文档](https://playwright.dev/docs/api/class-page)。

### Q: 如何处理异步操作？

A: 脚本函数本身就是 async 的，直接使用 await 即可。

### Q: 可以访问外部模块吗？

A: 脚本在沙箱环境中运行，只能访问传入的 `page` 对象。

### Q: 如何返回复杂数据？

A: 返回的数据会被 JSON.stringify，所以可以返回对象、数组等可序列化的数据。

## 更多资源

- [Playwright 文档](https://playwright.dev)
- [browser_run_script_file 使用指南](../../ai-docs/guides/browser_run_script_file使用指南.md)
- [MCP 工具开发指南](../../ai-docs/guides/添加新MCP方法.md)
