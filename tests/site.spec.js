const {test,expect}=require('@playwright/test');for(const viewport of [{width:390,height:844},{width:1440,height:900},{width:844,height:390}]){test('navigation and layout '+viewport.width+'x'+viewport.height,async({page})=>{test.setTimeout(90000);await page.setViewportSize(viewport);const errors=[];page.on('pageerror',e=>errors.push(e.message));for(const path of ["index.html","experience.html","perspectives.html","newsletter.html","press.html","shop.html","legal.html","nothingness.html","bring-back-cadets-lessons.html","accessible-institutions.html","cadet-leadership.html","leadership-without-title.html","404.html","projects.html","opportunities.html","speaking.html","media-kit/index.html","interests/music.html","interests/art.html","interests/philosophy.html","interests/exploration.html","interests/politics.html","interests/nature.html","interests/rugby.html","interests/body-mind.html"]){await page.goto('/'+path);await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('#site-nav a')).toHaveText(['About','Experience','Projects','Writing','Interests','Press','Shop','Connect']);await page.evaluate(()=>document.fonts.ready);const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+3&&!e.closest('.interest-window,.year-rail,.bookcase,.year-picker')}).slice(0,10).map(e=>e.tagName+'.'+String(e.className).slice(0,80))}));expect(layout.scroll, path+' '+JSON.stringify(layout)).toBeLessThanOrEqual(layout.width+3)}await page.goto('/index.html');await expect(page.locator('.physical-book')).toHaveCount(6);await page.locator('.shelf-notes a').first().click();await expect(page).toHaveURL(/cadet-leadership/);await page.goto('/experience.html#year-2026');await expect(page.locator('.year-panel')).toHaveCount(8);expect(errors).toEqual([])})}

test('mobile scroll progresses through every interest and reverses',async({browser})=>{const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await context.newPage();await page.goto('/index.html');await page.evaluate(()=>document.fonts.ready);const section=page.locator('#interests');await expect(section).toHaveClass(/page-exhibition/);for(const i of [0,1,2,3,4,5,3,0]){await page.evaluate(i=>{const s=document.querySelector('#interests'),c=[...s.querySelectorAll('.spatial-art')],top=parseFloat(s.style.getPropertyValue('--exhibition-top'))||0;window.scrollTo({top:s.getBoundingClientRect().top+scrollY-top+c[i].offsetLeft-c[0].offsetLeft,behavior:'instant'})},i);await expect(page.locator('.interest-counter')).toHaveText((i+1)+' of 6')}await context.close()});

test('archive keyword search, portrait permissions and image dialog',async({page})=>{
  await page.goto('/perspectives.html');
  await page.locator('#archive-query').fill('nothingness');
  await expect(page.locator('#search-count')).toHaveText('1 result');
  await expect(page.locator('#search-results li:visible')).toHaveCount(1);
  await page.goto('/press.html');
  await expect(page.locator('.record-photo figcaption')).toHaveText('Portrait downloads available by individual permission request.');
  await expect(page.locator('.record-photo img, .photo-open')).toHaveCount(0);
  await expect(page.getByRole('link',{name:'Media licensing'})).toHaveAttribute('href','legal.html#creative-rights');
  // Use the credited campaign artwork to test the working image viewer.
  await page.goto('/experience.html#year-2026');
  const opener=page.locator('#year-2026 .record-photo .photo-open');
  await expect(opener).toHaveCount(1);
  await opener.click();
  const viewer=page.getByRole('dialog',{name:'Photograph viewer'});
  await expect(viewer).toBeVisible();
  const photo=viewer.locator('img');
  await expect(photo).toHaveAttribute('alt','Bring Back Cadets independent campaign artwork');
  expect(await photo.evaluate(img=>img.decode().then(()=>img.naturalWidth))).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(opener).toBeFocused();
});


// Exercise the new conversion paths at both desktop and mobile sizes.
// External bookings are checked by href, never submitted in automated tests.
for (const viewport of [{width:390,height:844},{width:1440,height:900}]) {
  test('opportunity and speaking journeys '+viewport.width+'x'+viewport.height, async ({page}) => {
    test.setTimeout(60000);
    await page.setViewportSize(viewport);
    await page.goto('/index.html');
    await page.locator('#contact a[href="opportunities.html"]').click();
    await expect(page).toHaveURL(/\/opportunities\.html$/);
    await expect(page.getByRole('heading',{level:1,name:/Work\s*with me/i})).toBeVisible();
    await expect(page.locator('.op-lead img')).toBeVisible();
    expect(await page.locator('.op-lead img').evaluate(img=>img.decode().then(()=>img.naturalWidth))).toBeGreaterThan(0);

    const jump = page.getByRole('navigation',{name:'Opportunities'});
    const sections = {Mentorship:'business',Hiring:'talent',Acting:'casting',Media:'media',Research:'research','Creative work':'collaboration'};
    await expect(jump.getByRole('link')).toHaveCount(Object.keys(sections).length);
    for (const [label,id] of Object.entries(sections)) {
      await jump.getByRole('link',{name:label,exact:true}).click();
      await expect(page).toHaveURL(new RegExp('/opportunities\\.html#'+id+'$'));
      await expect(page.locator('#'+id+' h2')).toBeInViewport();
    }

    const bookingLinks=page.locator('main a[href^="https://calendar.app.google/"]');
    await expect(bookingLinks).toHaveCount(7);
    for(const link of await bookingLinks.all()){
      await expect(link).toHaveAttribute('href','https://calendar.app.google/jscmE9PRqS9JRTWR7');
    }

    await page.locator('#media a[href="speaking.html"]').click();
    await expect(page).toHaveURL(/\/speaking\.html$/);
    await expect(page.getByRole('heading',{level:1,name:'Speaking'})).toBeVisible();
    await expect(page.getByRole('heading',{level:2,name:'Topics for schools and youth groups'})).toBeVisible();
    await expect(page.locator('main article')).toHaveCount(2);
    await expect(page.locator('main a[href^="https://calendar.app.google/"]')).toHaveCount(2);
    await expect(page.locator('main a[href="press.html"]').first()).toBeVisible();
    await page.getByRole('link',{name:'My summer at Blackdown'}).click();
    await expect(page).toHaveURL(/\/experience\.html#year-2026$/);
    await expect(page.locator('#year-2026')).toBeVisible();
  });
}

test('opportunities mobile menu supports keyboard dismissal', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/opportunities.html');
  const menu=page.getByRole('button',{name:'Open navigation'});
  const nav=page.getByRole('navigation',{name:'Main navigation',includeHidden:true});
  await expect(menu).toHaveAttribute('aria-expanded','false');
  await menu.click();
  const closeMenu=page.getByRole('button',{name:'Close navigation'});
  await expect(closeMenu).toHaveAttribute('aria-expanded','true');
  await expect(nav.getByRole('link',{name:'Experience'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded','false');
  await expect(menu).toBeFocused();
  await expect(nav).not.toBeVisible();
});

test('media kit provides accessible resources and working downloads', async ({page}) => {
  await page.goto('/media-kit/index.html');
  await expect(page.getByRole('heading',{level:1,name:'Media kit'})).toBeVisible();
  for(const id of ['biographies','experience','speaking','coverage','portraits','contact']){
    await expect(page.locator('#'+id+' h2')).toBeVisible();
  }
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/\bnoindex\b/);
  // Media portrait downloads require an individual permission request.
  await expect(page.locator('.kit-lead .record-photo figcaption')).toHaveText('Portrait downloads available by individual permission request.');
  await expect(page.locator('.kit-lead img, a[download][href$=".webp"], a[download][href$=".jpg"], a[download][href$=".png"]')).toHaveCount(0);
  await expect(page.getByRole('link',{name:'Read the media licensing policy'})).toHaveAttribute('href','../legal.html#creative-rights');

  const downloads=page.locator('a[download]');
  await expect(downloads).toHaveCount(4);
  for(const link of await downloads.all()){
    const href=await link.getAttribute('href');
    const url=new URL(href,page.url());
    expect(url.origin).toBe(new URL(page.url()).origin);
    expect(url.pathname).toMatch(/\/media-kit\/[^/]+\.txt$/);
    const response=await page.request.get(url.href);
    expect(response.ok()).toBeTruthy();
    expect((await response.text()).trim()).not.toBe('');
  }
  const [download]=await Promise.all([
    page.waitForEvent('download'),
    downloads.first().click()
  ]);
  expect(download.suggestedFilename()).toBe('biography-short.txt');
  expect(await download.failure()).toBeNull();

  await page.getByRole('navigation',{name:'Related resources'}).getByRole('link',{name:'Speaking'}).click();
  await expect(page).toHaveURL(/\/speaking\.html$/);
});

// Interest cards remain ordinary links; exercise focus and navigation on both screen sizes.
for (const viewport of [{width:390,height:844},{width:1440,height:900}]) {
  test('interest card links and keyboard focus '+viewport.width+'x'+viewport.height,async({page})=>{
    test.setTimeout(90000);
    await page.setViewportSize(viewport);
    const slugs=["music","art","philosophy","exploration","politics","body-mind"];
    for (let i=0;i<slugs.length;i++) {
      await page.goto('/index.html#interests');
      const cards=page.locator('.interest-card');
      await expect(cards).toHaveCount(slugs.length);
      const link=cards.nth(i);
      await expect(link).toHaveAttribute('href','interests/'+slugs[i]+'.html');
      await link.focus();
      await expect(page.locator('.interest-counter')).toHaveText((i+1)+' of '+slugs.length);
      await expect(link).toBeFocused();
      await link.press('Enter');
      await expect(page).toHaveURL(new RegExp('/interests/'+slugs[i]+'\\.html$'));
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.getByRole('heading',{name:'What I explore'})).toBeVisible();
      await expect(page.getByRole('link',{name:'All interests'})).toHaveAttribute('href','../index.html?interest='+slugs[i]);
    }
    await page.goto('/index.html#interests');
    await page.locator('.interest-card').first().click();
    await expect(page).toHaveURL(/\/interests\/music\.html$/);
    await page.getByRole('link',{name:'All interests'}).click();
    await expect(page.locator('.interest-counter')).toHaveText('1 of 6');
    await page.goto('/index.html?interest=art');
    await expect(page.locator('.interest-counter')).toHaveText('2 of 6');
  });
}

// Deeper topic pages remain available and return to the correct parent card.
test('grouped interests keep the detailed nature and rugby pages',async({page})=>{
  await page.goto('/interests/exploration.html');
  await expect(page.locator('h1')).toHaveText('Nature & travel');
  await page.getByRole('link',{name:'Nature — a closer look'}).click();
  await expect(page.locator('h1')).toHaveText('Nature');
  await page.getByRole('link',{name:'All interests'}).click();
  await expect(page.locator('.interest-counter')).toHaveText('4 of 6');
  await page.goto('/interests/body-mind.html');
  await page.getByRole('link',{name:'Rugby — a closer look'}).click();
  await expect(page.locator('h1')).toHaveText('Rugby');
  await page.getByRole('link',{name:'All interests'}).click();
  await expect(page.locator('.interest-counter')).toHaveText('6 of 6');
});

// Copyright range rolls forward without changing original publication dates.
test('copyright range automatically rolls into 2027', async ({page}) => {
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
  for(const route of ['index.html','legal.html','media-kit/index.html','interests/art.html']){
    await page.goto('/'+route);
    await expect(page.locator('[data-copyright-year]')).toHaveText('2026–2027');
  }
});
