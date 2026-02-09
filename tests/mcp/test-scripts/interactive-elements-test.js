async (page) => {
  // 设置一个包含多个按钮和交互元素的页面
  await page.setContent(`
    <html>
      <head>
        <title>Interactive Page</title>
        <style>
          .button { padding: 10px; margin: 5px; cursor: pointer; }
          .hidden { display: none; }
          .highlight { background-color: yellow; }
        </style>
      </head>
      <body>
        <h1>交互测试页面</h1>

        <!-- 搜索区域 -->
        <div id="searchArea">
          <input type="text" id="searchInput" placeholder="输入搜索关键词" />
          <button id="searchBtn" class="button">搜索</button>
          <div id="searchResults" class="hidden"></div>
        </div>

        <!-- 计数器 -->
        <div id="counterArea">
          <p>计数: <span id="counter">0</span></p>
          <button id="incrementBtn" class="button">增加</button>
          <button id="decrementBtn" class="button">减少</button>
          <button id="resetBtn" class="button">重置</button>
        </div>

        <!-- 动态列表 -->
        <div id="listArea">
          <button id="addItemBtn" class="button">添加项目</button>
          <ul id="itemList"></ul>
        </div>

        <!-- 下拉选择 -->
        <div id="selectArea">
          <select id="colorSelect">
            <option value="">选择颜色</option>
            <option value="red">红色</option>
            <option value="green">绿色</option>
            <option value="blue">蓝色</option>
          </select>
          <div id="colorDisplay" style="width: 100px; height: 100px; border: 1px solid black;"></div>
        </div>

        <script>
          let counter = 0;
          let itemCount = 0;

          // 搜索功能
          document.getElementById('searchBtn').addEventListener('click', () => {
            const query = document.getElementById('searchInput').value;
            const results = document.getElementById('searchResults');
            results.className = '';
            results.innerHTML = \`搜索结果: "\${query}"\`;
          });

          // 计数器功能
          document.getElementById('incrementBtn').addEventListener('click', () => {
            counter++;
            document.getElementById('counter').textContent = counter;
          });

          document.getElementById('decrementBtn').addEventListener('click', () => {
            counter--;
            document.getElementById('counter').textContent = counter;
          });

          document.getElementById('resetBtn').addEventListener('click', () => {
            counter = 0;
            document.getElementById('counter').textContent = counter;
          });

          // 列表功能
          document.getElementById('addItemBtn').addEventListener('click', () => {
            itemCount++;
            const li = document.createElement('li');
            li.textContent = \`项目 \${itemCount}\`;
            li.id = \`item-\${itemCount}\`;
            document.getElementById('itemList').appendChild(li);
          });

          // 颜色选择
          document.getElementById('colorSelect').addEventListener('change', (e) => {
            document.getElementById('colorDisplay').style.backgroundColor = e.target.value;
          });
        </script>
      </body>
    </html>
  `);

  const actions = [];

  // 1. 测试搜索功能
  await page.locator('#searchInput').fill('Playwright测试');
  await page.locator('#searchBtn').click();
  await page.waitForSelector('#searchResults:not(.hidden)');
  const searchResult = await page.locator('#searchResults').textContent();
  actions.push({ action: '搜索', result: searchResult });

  // 2. 测试计数器 - 增加
  await page.locator('#incrementBtn').click();
  await page.locator('#incrementBtn').click();
  await page.locator('#incrementBtn').click();
  let counterValue = await page.locator('#counter').textContent();
  actions.push({ action: '增加计数3次', result: `计数: ${counterValue}` });

  // 3. 测试计数器 - 减少
  await page.locator('#decrementBtn').click();
  counterValue = await page.locator('#counter').textContent();
  actions.push({ action: '减少计数1次', result: `计数: ${counterValue}` });

  // 4. 测试计数器 - 重置
  await page.locator('#resetBtn').click();
  counterValue = await page.locator('#counter').textContent();
  actions.push({ action: '重置计数', result: `计数: ${counterValue}` });

  // 5. 测试动态列表 - 添加多个项目
  await page.locator('#addItemBtn').click();
  await page.locator('#addItemBtn').click();
  await page.locator('#addItemBtn').click();
  const itemCount = await page.locator('#itemList li').count();
  const items = await page.locator('#itemList li').allTextContents();
  actions.push({ action: '添加列表项', result: `添加了${itemCount}个项目: ${items.join(', ')}` });

  // 6. 测试下拉选择
  await page.locator('#colorSelect').selectOption('blue');
  const selectedColor = await page.locator('#colorSelect').inputValue();
  const bgColor = await page.locator('#colorDisplay').evaluate(el => el.style.backgroundColor);
  actions.push({ action: '选择颜色', result: `选择了${selectedColor}, 背景色: ${bgColor}` });

  // 7. 验证所有按钮都可以找到
  const buttons = await page.locator('button').count();
  const buttonTexts = await page.locator('button').allTextContents();

  return {
    success: true,
    totalActions: actions.length,
    actions: actions,
    buttonsFound: buttons,
    buttonLabels: buttonTexts,
    summary: {
      searchTested: true,
      counterTested: true,
      listTested: true,
      selectTested: true,
      finalCounterValue: parseInt(counterValue),
      finalItemCount: itemCount,
      selectedColor: selectedColor
    }
  };
}
