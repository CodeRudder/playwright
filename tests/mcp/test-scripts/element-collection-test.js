async (page) => {
  const fs = require('fs');
  const path = require('path');

  // 设置一个包含多个元素的测试页面
  await page.setContent(`
    <html>
      <head>
        <title>元素采集测试页面</title>
        <style>
          body { margin: 20px; font-family: Arial, sans-serif; }
          .container { padding: 20px; background: #f0f0f0; }
          .header { font-size: 24px; color: #333; margin-bottom: 20px; }
          .button {
            padding: 10px 20px;
            background: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            margin: 10px;
            cursor: pointer;
          }
          .input-field {
            padding: 8px;
            border: 1px solid #ccc;
            border-radius: 4px;
            width: 200px;
            margin: 10px;
          }
          .card {
            width: 300px;
            height: 200px;
            background: white;
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 20px;
            margin: 10px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1 class="header" id="pageTitle">元素采集示例</h1>

          <div id="buttonGroup">
            <button class="button" id="btn1">按钮 1</button>
            <button class="button" id="btn2">按钮 2</button>
            <button class="button" id="btn3">按钮 3</button>
          </div>

          <div id="inputGroup">
            <input type="text" class="input-field" id="input1" placeholder="输入框 1" />
            <input type="text" class="input-field" id="input2" placeholder="输入框 2" />
          </div>

          <div id="cardContainer">
            <div class="card" id="card1">
              <h3>卡片 1</h3>
              <p>这是第一个卡片的内容</p>
            </div>
            <div class="card" id="card2">
              <h3>卡片 2</h3>
              <p>这是第二个卡片的内容</p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `);

  // 定义要采集的元素选择器列表
  const selectors = [
    '#pageTitle',
    '#btn1',
    '#btn2',
    '#btn3',
    '#input1',
    '#input2',
    '#card1',
    '#card2',
    '.button',      // 采集所有按钮
    '.input-field', // 采集所有输入框
    '.card'         // 采集所有卡片
  ];

  const elementsData = [];

  // 采集每个选择器的元素信息
  for (const selector of selectors) {
    const elements = await page.locator(selector).all();

    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];

      // 获取元素的边界框信息
      const boundingBox = await element.boundingBox();

      if (boundingBox) {
        // 获取元素的其他属性
        const tagName = await element.evaluate(el => el.tagName.toLowerCase());
        const id = await element.evaluate(el => el.id);
        const className = await element.evaluate(el => el.className);
        const text = await element.textContent();
        const isVisible = await element.isVisible();

        elementsData.push({
          selector: selector,
          index: elements.length > 1 ? i : null,
          tagName: tagName,
          id: id || null,
          className: className || null,
          text: text?.trim().substring(0, 50) || null, // 限制文本长度
          position: {
            x: Math.round(boundingBox.x),
            y: Math.round(boundingBox.y)
          },
          size: {
            width: Math.round(boundingBox.width),
            height: Math.round(boundingBox.height)
          },
          boundingBox: {
            left: Math.round(boundingBox.x),
            top: Math.round(boundingBox.y),
            right: Math.round(boundingBox.x + boundingBox.width),
            bottom: Math.round(boundingBox.y + boundingBox.height)
          },
          isVisible: isVisible,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 准备保存的数据
  const outputData = {
    pageTitle: await page.title(),
    pageUrl: page.url(),
    viewport: await page.viewportSize(),
    collectionTime: new Date().toISOString(),
    totalElements: elementsData.length,
    elements: elementsData,
    summary: {
      bySelector: {}
    }
  };

  // 统计每个选择器的元素数量
  selectors.forEach(selector => {
    const count = elementsData.filter(e => e.selector === selector).length;
    if (count > 0) {
      outputData.summary.bySelector[selector] = count;
    }
  });

  // 保存到 JSON 文件
  const outputDir = path.resolve(process.cwd(), 'test-results');
  const outputFile = path.join(outputDir, 'element-collection.json');

  // 确保输出目录存在
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 写入文件
  fs.writeFileSync(outputFile, JSON.stringify(outputData, null, 2), 'utf-8');

  return {
    success: true,
    message: '元素采集完成',
    outputFile: outputFile,
    totalElements: elementsData.length,
    summary: outputData.summary,
    sampleElements: elementsData.slice(0, 3) // 返回前3个元素作为示例
  };
}
