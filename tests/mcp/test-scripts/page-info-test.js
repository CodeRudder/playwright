async (page) => {
  const url = page.url();
  const title = await page.title();
  const content = await page.content();
  return {
    url,
    title,
    hasContent: content.length > 0
  };
}
