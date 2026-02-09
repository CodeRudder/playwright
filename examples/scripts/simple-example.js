// 示例 1: 简单的页面内容设置
async (page) => {
  await page.setContent(`
    <html>
      <head><title>Test Page</title></head>
      <body>
        <h1>Hello from Script File!</h1>
        <p>This content was set by a local JavaScript file.</p>
      </body>
    </html>
  `);

  const title = await page.title();
  const heading = await page.textContent('h1');

  return {
    title,
    heading,
    message: 'Page content set successfully'
  };
}
