// Combine the rendered encounter with the actual visible health/rejection and stance-bank controls.
export async function renderHudFrame(d) {
  const data = await d.frame.evaluate(() => review.snapshot());
  const controls = d.frame.locator('details.mechanic-controls');
  const open = await controls.evaluate((el) => el.open);
  if (!open) await controls.locator('summary').press('Enter');
  const health = controls.locator('p[aria-live]');
  const bank = controls.locator('button[data-mechanic="stance"]');
  const strips = await Promise.all([health.screenshot(), bank.screenshot()]);
  if (!open) await controls.locator('summary').press('Enter');
  return d.page.evaluate(
    async (sources) => {
      const [scene, ...labels] = await Promise.all(
        sources.map(async (src) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          return img;
        }),
      );
      const canvas = document.createElement('canvas');
      canvas.width = scene.width;
      canvas.height = scene.height + labels.reduce((h, img) => h + img.height + 5, 10);
      const g = canvas.getContext('2d');
      g.fillStyle = '#10171d';
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.drawImage(scene, 0, 0);
      let y = scene.height + 5;
      for (const img of labels) {
        g.drawImage(img, 8, y);
        y += img.height + 5;
      }
      return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
    },
    [data, ...strips.map((buffer) => 'data:image/png;base64,' + buffer.toString('base64'))],
  );
}
