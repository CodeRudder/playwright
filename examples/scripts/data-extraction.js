// 示例 3: 数据提取
async (page) => {
  // 创建一个包含产品列表的页面
  await page.setContent(`
    <html>
      <body>
        <h1>Product List</h1>
        <div class="products">
          <div class="product">
            <h2 class="name">Laptop</h2>
            <p class="price">$999</p>
            <p class="stock">In Stock</p>
          </div>
          <div class="product">
            <h2 class="name">Mouse</h2>
            <p class="price">$29</p>
            <p class="stock">In Stock</p>
          </div>
          <div class="product">
            <h2 class="name">Keyboard</h2>
            <p class="price">$79</p>
            <p class="stock">Out of Stock</p>
          </div>
        </div>
      </body>
    </html>
  `);

  // 提取产品数据
  const products = await page.$$eval('.product', items => {
    return items.map(item => ({
      name: item.querySelector('.name').textContent,
      price: item.querySelector('.price').textContent,
      stock: item.querySelector('.stock').textContent,
    }));
  });

  // 统计信息
  const inStock = products.filter(p => p.stock === 'In Stock').length;
  const outOfStock = products.filter(p => p.stock === 'Out of Stock').length;

  return {
    totalProducts: products.length,
    inStock,
    outOfStock,
    products,
    message: 'Data extracted successfully'
  };
}
