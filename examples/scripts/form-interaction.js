// 示例 2: 表单交互
async (page) => {
  // 创建一个包含表单的页面
  await page.setContent(`
    <html>
      <body>
        <form id="testForm">
          <input type="text" id="name" placeholder="Name" />
          <input type="email" id="email" placeholder="Email" />
          <button type="submit">Submit</button>
        </form>
        <div id="result"></div>
        <script>
          document.getElementById('testForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            document.getElementById('result').textContent =
              \`Submitted: \${name} (\${email})\`;
          });
        </script>
      </body>
    </html>
  `);

  // 填充表单
  await page.fill('#name', 'John Doe');
  await page.fill('#email', 'john@example.com');

  // 提交表单
  await page.click('button[type="submit"]');

  // 等待结果显示
  await page.waitForSelector('#result:not(:empty)');

  // 获取结果
  const result = await page.textContent('#result');

  return {
    result,
    message: 'Form submitted successfully'
  };
}
