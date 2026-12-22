const {test, expect} = require('@playwright/test');
const {execFileSync} = require('node:child_process');
const {readdirSync, readFileSync} = require('node:fs');
const path = require('node:path');

// Browser-only candidate evaluation. This never edits or publishes a source file.
const root = path.resolve(__dirname, '..');
const tags = execFileSync('python3', ['scripts/security_policy.py', '--print-meta'], {cwd: root, encoding: 'utf8'}).trim();
const candidate = tags.match(/content="([^"]*)"/)[1];
function pages(dir = root) {
  return readdirSync(dir, {withFileTypes: true}).flatMap(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && !['.git', 'node_modules', 'test-results', 'playwright-report', '_site'].includes(e.name)) return pages(p);
    return e.isFile() && e.name.endsWith('.html') && !/http-equiv=["']refresh["']/i.test(readFileSync(p, 'utf8')) ? [path.relative(root, p)] : [];
  });
}

for (const viewport of [{width:390,height:844},{width:1440,height:900}]) {
  test(`security policy compatibility ${viewport.width}x${viewport.height}`, async ({page, baseURL}) => {
    test.setTimeout(120000);
    await page.setViewportSize(viewport);
    const origin = new URL(baseURL).origin;
    const errors = [];
    page.on('console', m => {
      if (m.type() === 'error' && /content security policy|blocked by.*policy|violates.*directive/i.test(m.text())) errors.push(m.text());
    });
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      window.securityPolicyViolations = [];
      document.addEventListener('securitypolicyviolation', e => window.securityPolicyViolations.push(`${e.effectiveDirective}: ${e.blockedURI}`));
    });
    await page.route('**/*', async route => {
      const request = route.request();
      if (request.resourceType() !== 'document' || new URL(request.url()).origin !== origin) return route.continue();
      const response = await route.fetch();
      const contentType = response.headers()['content-type'] || '';
      if (!contentType.includes('text/html')) return route.fulfill({response});
      const body = await response.text();
      // Once the baseline is deployed, test its actual policy rather than inserting a second one.
      const next = /http-equiv=["']content-security-policy["']/i.test(body) ? body :
        body.replace(/<meta\b[^>]*\bcharset\s*=\s*["'][^"']+["'][^>]*>/i, '$&' + tags);
      await route.fulfill({response, body: next});
    });
    const verify = async (name) => {
      await expect(page.locator('meta[http-equiv="Content-Security-Policy" i]'), name).toHaveAttribute('content', candidate);
      await expect(page.locator('meta[name="referrer" i]'), name).toHaveAttribute('content', 'no-referrer');
      expect(await page.evaluate(() => window.securityPolicyViolations), name).toEqual([]);
    };
    for (const name of pages()) {
      const response = await page.goto('/' + name);
      expect(response.ok(), name).toBeTruthy();
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('h1'), name).toHaveCount(1);
      await verify(name);
      const failed = await page.evaluate(() => [...document.images].filter(img => img.loading !== 'lazy' && img.complete && !img.naturalWidth && img.getAttribute('src')).map(img => img.getAttribute('src')));
      expect(failed, name).toEqual([]);
    }
    await page.goto('/index.html');
    const theme = page.locator('.appearance-toggle');
    await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-appearance', /^(light|dark)$/);
    await page.locator('.interest-card').nth(3).focus();
    await expect(page.locator('.interest-counter')).toHaveText('4 of 6');
    expect(await page.locator('#interests').evaluate(e => e.style.getPropertyValue('--exhibition-height'))).not.toBe('');
    await verify('homepage interactions');
    await page.goto('/perspectives.html');
    await page.locator('#archive-query').fill('nothingness');
    await expect(page.locator('#search-count')).toHaveText('1 result');
    await verify('archive search');
    await page.goto('/press.html');
    // Press portrait downloads are intentionally available by individual permission request only.
    await expect(page.locator('.record-photo figcaption')).toHaveText('Portrait downloads available by individual permission request.');
    await expect(page.locator('.record-photo img, .photo-open')).toHaveCount(0);
    await verify('press portrait permissions');

    // Exercise the image viewer on the credited campaign artwork, not the withheld portrait.
    await page.goto('/experience.html#year-2026');
    const opener = page.locator('#year-2026 .record-photo .photo-open');
    await expect(opener).toHaveCount(1);
    await opener.click();
    const viewer = page.getByRole('dialog', {name:'Photograph viewer'});
    await expect(viewer).toBeVisible();
    await expect(viewer.locator('img')).toHaveAttribute('alt', 'Bring Back Cadets independent campaign artwork');
    await page.keyboard.press('Escape');
    await expect(viewer).not.toBeVisible();
    await expect(opener).toBeFocused();
    await verify('image dialog');
    await page.goto('/opportunities.html');
    let observed = false;
    await page.route('https://calendar.app.google/**', async route => {
      observed = true;
      const headers = await route.request().allHeaders();
      expect(headers.referer).toBeUndefined();
      await route.fulfill({status:200, contentType:'text/plain', body:'Intercepted test; no external visit.'});
    });
    await page.locator('main a[href^="https://calendar.app.google/"]').first().click();
    expect(observed).toBe(true);
    expect(errors).toEqual([]);
  });
}
