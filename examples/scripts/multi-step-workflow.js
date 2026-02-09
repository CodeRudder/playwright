// 示例 4: 复杂的用户交互流程
async (page) => {
  const log = [];

  try {
    // 步骤 1: 创建测试页面
    log.push('Creating test page...');
    await page.setContent(`
      <html>
        <body>
          <div id="app">
            <div id="step1" class="step active">
              <h2>Step 1: Enter Name</h2>
              <input type="text" id="userName" placeholder="Your name" />
              <button id="nextStep1">Next</button>
            </div>
            <div id="step2" class="step hidden">
              <h2>Step 2: Choose Option</h2>
              <select id="option">
                <option value="">Select...</option>
                <option value="option1">Option 1</option>
                <option value="option2">Option 2</option>
                <option value="option3">Option 3</option>
              </select>
              <button id="nextStep2">Next</button>
            </div>
            <div id="step3" class="step hidden">
              <h2>Step 3: Confirm</h2>
              <p id="summary"></p>
              <button id="confirm">Confirm</button>
            </div>
            <div id="result" class="hidden"></div>
          </div>
          <style>
            .hidden { display: none; }
            .step { padding: 20px; }
          </style>
          <script>
            let userData = {};

            document.getElementById('nextStep1').addEventListener('click', () => {
              const name = document.getElementById('userName').value;
              if (name) {
                userData.name = name;
                document.getElementById('step1').classList.add('hidden');
                document.getElementById('step2').classList.remove('hidden');
              }
            });

            document.getElementById('nextStep2').addEventListener('click', () => {
              const option = document.getElementById('option').value;
              if (option) {
                userData.option = option;
                document.getElementById('step2').classList.add('hidden');
                document.getElementById('step3').classList.remove('hidden');
                document.getElementById('summary').textContent =
                  \`Name: \${userData.name}, Option: \${userData.option}\`;
              }
            });

            document.getElementById('confirm').addEventListener('click', () => {
              document.getElementById('step3').classList.add('hidden');
              document.getElementById('result').classList.remove('hidden');
              document.getElementById('result').textContent =
                \`Success! Data: \${JSON.stringify(userData)}\`;
            });
          </script>
        </body>
      </html>
    `);
    log.push('Test page created');

    // 步骤 2: 填写名字
    log.push('Filling name...');
    await page.fill('#userName', 'Test User');
    await page.click('#nextStep1');
    await page.waitForSelector('#step2:not(.hidden)');
    log.push('Name filled and moved to step 2');

    // 步骤 3: 选择选项
    log.push('Selecting option...');
    await page.selectOption('#option', 'option2');
    await page.click('#nextStep2');
    await page.waitForSelector('#step3:not(.hidden)');
    log.push('Option selected and moved to step 3');

    // 步骤 4: 确认
    log.push('Confirming...');
    await page.click('#confirm');
    await page.waitForSelector('#result:not(.hidden)');
    log.push('Confirmed');

    // 步骤 5: 获取结果
    const resultText = await page.textContent('#result');
    log.push('Result retrieved');

    return {
      success: true,
      result: resultText,
      steps: log,
      message: 'Multi-step workflow completed successfully'
    };
  } catch (error) {
    log.push(`Error: ${error.message}`);
    return {
      success: false,
      error: error.message,
      steps: log
    };
  }
}
