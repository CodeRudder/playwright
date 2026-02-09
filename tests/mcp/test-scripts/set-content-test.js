async (page) => {
  await page.setContent('<h1 id="test">Hello from script file!</h1>');
  const text = await page.textContent('#test');
  return { text, success: true };
}
