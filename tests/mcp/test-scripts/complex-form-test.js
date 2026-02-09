async (page) => {
  // 设置一个包含表单的页面
  await page.setContent(`
    <html>
      <head><title>Test Form</title></head>
      <body>
        <h1>用户注册表单</h1>
        <form id="registerForm">
          <div>
            <label for="username">用户名:</label>
            <input type="text" id="username" name="username" />
          </div>
          <div>
            <label for="email">邮箱:</label>
            <input type="email" id="email" name="email" />
          </div>
          <div>
            <label for="password">密码:</label>
            <input type="password" id="password" name="password" />
          </div>
          <div>
            <input type="checkbox" id="agree" name="agree" />
            <label for="agree">我同意服务条款</label>
          </div>
          <button type="submit" id="submitBtn">提交注册</button>
        </form>
        <div id="result" style="display:none; margin-top: 20px;"></div>
        <script>
          document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const agree = document.getElementById('agree').checked;

            const result = document.getElementById('result');
            result.style.display = 'block';
            result.innerHTML = \`
              <h2>注册信息</h2>
              <p>用户名: \${username}</p>
              <p>邮箱: \${email}</p>
              <p>密码长度: \${password.length}</p>
              <p>同意条款: \${agree ? '是' : '否'}</p>
            \`;
          });
        </script>
      </body>
    </html>
  `);

  // 1. 查找并填充用户名输入框
  const usernameInput = await page.locator('#username');
  await usernameInput.fill('testuser123');

  // 2. 查找并填充邮箱输入框
  const emailInput = await page.locator('#email');
  await emailInput.fill('test@example.com');

  // 3. 查找并填充密码输入框
  const passwordInput = await page.locator('#password');
  await passwordInput.fill('SecurePass123!');

  // 4. 查找并勾选复选框
  const agreeCheckbox = await page.locator('#agree');
  await agreeCheckbox.check();

  // 5. 查找并点击提交按钮
  const submitButton = await page.locator('#submitBtn');
  await submitButton.click();

  // 6. 等待结果显示
  await page.waitForSelector('#result', { state: 'visible' });

  // 7. 提取结果信息
  const resultText = await page.locator('#result').textContent();

  // 8. 验证各个字段
  const usernameValue = await usernameInput.inputValue();
  const emailValue = await emailInput.inputValue();
  const passwordValue = await passwordInput.inputValue();
  const isChecked = await agreeCheckbox.isChecked();

  return {
    success: true,
    formData: {
      username: usernameValue,
      email: emailValue,
      passwordLength: passwordValue.length,
      agreedToTerms: isChecked
    },
    resultDisplayed: resultText.includes('注册信息'),
    message: '表单填充和提交成功'
  };
}
