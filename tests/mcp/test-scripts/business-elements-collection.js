async (page) => {
  const fs = require('fs');
  const path = require('path');

  // 模拟一个真实的业务页面
  await page.setContent(`
    <html>
      <head>
        <title>企业管理系统</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; }

          /* 顶部导航栏 */
          .top-nav {
            height: 60px;
            background: #2c3e50;
            color: white;
            display: flex;
            align-items: center;
            padding: 0 20px;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 1000;
          }
          .logo { font-size: 20px; font-weight: bold; margin-right: 40px; }
          .nav-menu { display: flex; gap: 20px; }
          .nav-item { padding: 8px 16px; cursor: pointer; }
          .user-info { margin-left: auto; }

          /* 侧边栏 */
          .sidebar {
            width: 200px;
            background: #34495e;
            color: white;
            position: fixed;
            top: 60px;
            left: 0;
            bottom: 0;
            padding: 20px 0;
          }
          .menu-item {
            padding: 12px 20px;
            cursor: pointer;
            border-left: 3px solid transparent;
          }
          .menu-item:hover { background: #2c3e50; border-left-color: #3498db; }

          /* 主内容区 */
          .main-content {
            margin-left: 200px;
            margin-top: 60px;
            padding: 20px;
          }

          /* 操作栏 */
          .action-bar {
            background: white;
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 4px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            display: flex;
            gap: 10px;
          }

          /* 按钮样式 */
          .btn {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
          }
          .btn-primary { background: #3498db; color: white; }
          .btn-success { background: #2ecc71; color: white; }
          .btn-danger { background: #e74c3c; color: white; }
          .btn-warning { background: #f39c12; color: white; }

          /* 搜索框 */
          .search-box {
            display: flex;
            gap: 10px;
            margin-left: auto;
          }
          .search-input {
            padding: 8px 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
            width: 200px;
          }

          /* 数据表格 */
          .data-table {
            background: white;
            border-radius: 4px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            overflow: hidden;
          }
          .table-header {
            background: #ecf0f1;
            padding: 15px;
            font-weight: bold;
          }

          /* 表单区域 */
          .form-section {
            background: white;
            padding: 20px;
            border-radius: 4px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            margin-top: 20px;
          }
          .form-group {
            margin-bottom: 15px;
          }
          .form-label {
            display: block;
            margin-bottom: 5px;
            font-weight: 500;
          }
          .form-input {
            width: 100%;
            padding: 8px 12px;
            border: 1px solid #ddd;
            border-radius: 4px;
          }

          /* 底部操作栏 */
          .footer-actions {
            position: fixed;
            bottom: 0;
            left: 200px;
            right: 0;
            background: white;
            padding: 15px 20px;
            border-top: 1px solid #ddd;
            display: flex;
            gap: 10px;
            justify-content: flex-end;
          }
        </style>
      </head>
      <body>
        <!-- 顶部导航 -->
        <div class="top-nav" id="topNav">
          <div class="logo" id="appLogo">企业管理系统</div>
          <div class="nav-menu">
            <div class="nav-item" id="navDashboard">工作台</div>
            <div class="nav-item" id="navProjects">项目管理</div>
            <div class="nav-item" id="navUsers">用户管理</div>
            <div class="nav-item" id="navSettings">系统设置</div>
          </div>
          <div class="user-info" id="userInfo">
            <span id="userName">管理员</span>
            <button class="btn btn-primary" id="logoutBtn">退出</button>
          </div>
        </div>

        <!-- 侧边栏菜单 -->
        <div class="sidebar" id="sidebar">
          <div class="menu-item" id="menuOverview">概览</div>
          <div class="menu-item" id="menuList">列表管理</div>
          <div class="menu-item" id="menuCreate">新建项目</div>
          <div class="menu-item" id="menuReports">报表统计</div>
          <div class="menu-item" id="menuSettings">配置管理</div>
        </div>

        <!-- 主内容区 -->
        <div class="main-content" id="mainContent">
          <!-- 操作栏 -->
          <div class="action-bar" id="actionBar">
            <button class="btn btn-primary" id="btnCreate">新建</button>
            <button class="btn btn-success" id="btnImport">导入</button>
            <button class="btn btn-warning" id="btnExport">导出</button>
            <button class="btn btn-danger" id="btnDelete">删除</button>

            <div class="search-box">
              <input type="text" class="search-input" id="searchInput" placeholder="搜索..." />
              <button class="btn btn-primary" id="btnSearch">搜索</button>
            </div>
          </div>

          <!-- 数据表格 -->
          <div class="data-table" id="dataTable">
            <div class="table-header" id="tableHeader">项目列表</div>
          </div>

          <!-- 表单区域 -->
          <div class="form-section" id="formSection">
            <h3>项目信息</h3>
            <div class="form-group">
              <label class="form-label" for="projectName">项目名称</label>
              <input type="text" class="form-input" id="projectName" />
            </div>
            <div class="form-group">
              <label class="form-label" for="projectDesc">项目描述</label>
              <input type="text" class="form-input" id="projectDesc" />
            </div>
            <div class="form-group">
              <label class="form-label" for="projectOwner">负责人</label>
              <input type="text" class="form-input" id="projectOwner" />
            </div>
          </div>
        </div>

        <!-- 底部操作栏 -->
        <div class="footer-actions" id="footerActions">
          <button class="btn btn-primary" id="btnSave">保存</button>
          <button class="btn" id="btnCancel">取消</button>
        </div>
      </body>
    </html>
  `);

  // 定义业务元素配置
  const businessElements = {
    // 导航相关
    navigation: {
      topNav: '#topNav',
      logo: '#appLogo',
      navItems: '.nav-item',
      userInfo: '#userInfo',
      logoutBtn: '#logoutBtn',
      sidebar: '#sidebar',
      menuItems: '.menu-item'
    },
    // 操作按钮
    actionButtons: {
      createBtn: '#btnCreate',
      importBtn: '#btnImport',
      exportBtn: '#btnExport',
      deleteBtn: '#btnDelete',
      searchBtn: '#btnSearch',
      saveBtn: '#btnSave',
      cancelBtn: '#btnCancel'
    },
    // 输入框
    inputs: {
      searchInput: '#searchInput',
      projectName: '#projectName',
      projectDesc: '#projectDesc',
      projectOwner: '#projectOwner'
    },
    // 布局容器
    layout: {
      mainContent: '#mainContent',
      actionBar: '#actionBar',
      dataTable: '#dataTable',
      formSection: '#formSection',
      footerActions: '#footerActions'
    }
  };

  const collectedData = {
    pageInfo: {
      title: await page.title(),
      url: page.url(),
      viewport: await page.viewportSize(),
      collectionTime: new Date().toISOString()
    },
    elements: {}
  };

  // 采集每个业务元素类别
  for (const [category, selectors] of Object.entries(businessElements)) {
    collectedData.elements[category] = {};

    for (const [elementName, selector] of Object.entries(selectors)) {
      const elements = await page.locator(selector).all();
      const elementData = [];

      for (let i = 0; i < elements.length; i++) {
        const element = elements[i];
        const boundingBox = await element.boundingBox();

        if (boundingBox) {
          const tagName = await element.evaluate(el => el.tagName.toLowerCase());
          const id = await element.evaluate(el => el.id);
          const className = await element.evaluate(el => el.className);
          const text = await element.textContent();
          const isVisible = await element.isVisible();
          const isEnabled = await element.isEnabled();

          // 获取计算样式
          const computedStyle = await element.evaluate(el => {
            const style = window.getComputedStyle(el);
            return {
              display: style.display,
              position: style.position,
              zIndex: style.zIndex,
              backgroundColor: style.backgroundColor
            };
          });

          elementData.push({
            index: elements.length > 1 ? i : 0,
            tagName,
            id: id || null,
            className: className || null,
            text: text?.trim() || null,
            // 位置信息
            position: {
              x: Math.round(boundingBox.x),
              y: Math.round(boundingBox.y)
            },
            // 尺寸信息
            size: {
              width: Math.round(boundingBox.width),
              height: Math.round(boundingBox.height)
            },
            // 完整边界框
            boundingBox: {
              left: Math.round(boundingBox.x),
              top: Math.round(boundingBox.y),
              right: Math.round(boundingBox.x + boundingBox.width),
              bottom: Math.round(boundingBox.y + boundingBox.height)
            },
            // 中心点坐标
            center: {
              x: Math.round(boundingBox.x + boundingBox.width / 2),
              y: Math.round(boundingBox.y + boundingBox.height / 2)
            },
            // 状态信息
            state: {
              isVisible,
              isEnabled
            },
            // 样式信息
            style: computedStyle
          });
        }
      }

      if (elementData.length > 0) {
        collectedData.elements[category][elementName] = {
          selector,
          count: elementData.length,
          elements: elementData
        };
      }
    }
  }

  // 生成统计信息
  collectedData.summary = {
    totalCategories: Object.keys(collectedData.elements).length,
    totalElements: 0,
    byCategory: {}
  };

  for (const [category, elements] of Object.entries(collectedData.elements)) {
    let categoryCount = 0;
    for (const elementData of Object.values(elements)) {
      categoryCount += elementData.count;
    }
    collectedData.summary.byCategory[category] = categoryCount;
    collectedData.summary.totalElements += categoryCount;
  }

  // 保存到 JSON 文件
  const outputDir = path.resolve(process.cwd(), 'test-results');
  const outputFile = path.join(outputDir, 'business-elements-collection.json');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputFile, JSON.stringify(collectedData, null, 2), 'utf-8');

  return {
    success: true,
    message: '业务元素采集完成',
    outputFile: outputFile,
    summary: collectedData.summary,
    categories: Object.keys(collectedData.elements),
    sampleData: {
      navigation: collectedData.elements.navigation?.topNav?.elements[0] || null,
      actionButton: collectedData.elements.actionButtons?.createBtn?.elements[0] || null,
      input: collectedData.elements.inputs?.searchInput?.elements[0] || null,
      layout: collectedData.elements.layout?.mainContent?.elements[0] || null
    }
  };
}
