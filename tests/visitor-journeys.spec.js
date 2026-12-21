const {test,expect}=require('@playwright/test');

test('narrow mobile routes do not overflow and navigation is keyboard-operable',async({page})=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:320,height:568});
  for (const path of ['index.html','interests/body-mind.html','experience.html','opportunities.html','press.html','media-kit/index.html','speaking.html','perspectives.html']){
    const response=await page.goto('/'+path);
    expect(response.ok(),path).toBeTruthy();
    await page.evaluate(()=>document.fonts.ready);
    await expect(page.locator('h1')).toHaveCount(1);
    const geometry=await page.evaluate(()=>({view:innerWidth,scroll:document.documentElement.scrollWidth}));
    expect(geometry.scroll,path+' '+JSON.stringify(geometry)).toBeLessThanOrEqual(geometry.view+3);
  }
  await page.goto('/index.html');
  await page.keyboard.press('Tab');
  const skip=page.getByRole('link',{name:'Skip to content'});
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.goto('/opportunities.html');
  const menu=page.getByRole('button',{name:'Open navigation'});
  await menu.press('Enter');
  await expect(page.getByRole('button',{name:'Close navigation'})).toBeFocused();
  await expect(page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Experience'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded','false');
});

test('reduced-motion deep link restores the gallery and supports native controls',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:320,height:568});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/index.html?interest=art');
  const section=page.locator('#interests');
  const rail=section.locator('.subjects');
  const count=section.locator('.interest-counter');
  await expect(section).toHaveClass(/fallback-exhibition/);
  await expect(section.getByRole('heading',{name:'Interests'})).toBeInViewport();
  await expect(count).toHaveText('2 of 6');
  await expect(section.locator('.interest-card').nth(1)).toBeInViewport();
  await expect(section.locator('.touch-hint')).toHaveText(/Swipe horizontally/i);

  await rail.press('End');
  await expect(count).toHaveText('6 of 6');
  await expect(section.getByRole('button',{name:'Next interest'})).toBeDisabled();
  await expect(section.locator('.interest-card').last()).toBeInViewport();
  await section.getByRole('button',{name:'Previous interest'}).click();
  await expect(count).toHaveText('5 of 6');
  await rail.press('Home');
  await expect(count).toHaveText('1 of 6');
  await expect(section.getByRole('button',{name:'Previous interest'})).toBeDisabled();
  await rail.press('ArrowRight');
  await expect(count).toHaveText('2 of 6');

  await section.getByRole('link',{name:'Skip interests'}).click();
  await expect(page).toHaveURL(/#experience-preview$/);
  await expect(page.locator('#experience-preview h2')).toBeInViewport();
});

test('carousel presentation tracks same-width height and motion preference changes',async({page})=>{
  await page.setViewportSize({width:844,height:844});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/index.html#interests');
  const section=page.locator('#interests');
  await expect(section).toHaveClass(/page-exhibition/);
  await page.setViewportSize({width:844,height:390});
  await expect(section).toHaveClass(/fallback-exhibition/);
  await page.setViewportSize({width:844,height:844});
  await expect(section).toHaveClass(/page-exhibition/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(section).toHaveClass(/fallback-exhibition/);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(section).toHaveClass(/page-exhibition/);
});

test('keyboard Home End and sequential Tab reveal the appropriate interest card',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/index.html#interests');
  const rail=page.locator('#interests .subjects');
  const cards=rail.locator('.interest-card');
  const count=page.locator('.interest-counter');
  await rail.press('End');
  await expect(count).toHaveText('6 of 6');
  await rail.press('Home');
  await expect(count).toHaveText('1 of 6');
  await rail.press('ArrowRight');
  await expect(count).toHaveText('2 of 6');
  await rail.focus();
  await page.keyboard.press('Tab');
  await expect(cards.first()).toBeFocused();
  await expect(cards.first()).toBeInViewport();
  await expect(count).toHaveText('1 of 6');
  await page.keyboard.press('Tab');
  await expect(cards.nth(1)).toBeFocused();
  await expect(cards.nth(1)).toBeInViewport();
  await expect(count).toHaveText('2 of 6');
});

test('journalist follows Press to media kit, speaking and source record',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/index.html');
  await page.locator('#site-nav').getByRole('link',{name:'Press',exact:true}).click();
  await expect(page).toHaveURL(/\/press\.html$/);
  await expect(page.locator('#coverage')).toBeVisible();
  await page.locator('main a[href="media-kit/index.html"]').first().click();
  await expect(page).toHaveURL(/\/media-kit\/index\.html$/);
  await expect(page.getByRole('heading',{level:1,name:'Media kit'})).toBeVisible();
  await page.getByRole('link',{name:'View the speaking page'}).click();
  await expect(page).toHaveURL(/\/speaking\.html$/);
  await expect(page.locator('main a[href="media-kit/"]').first()).toBeVisible();
  await page.locator('main a[href="media-kit/"]').first().click();
  await expect(page).toHaveURL(/\/media-kit\/(?:index\.html)?$/);
  await page.getByRole('link',{name:'View the complete press record'}).click();
  await expect(page).toHaveURL(/\/press\.html#coverage$/);
});

test('mentor follows Projects and the mentoring path back to project evidence',async({page})=>{
  await page.goto('/index.html');
  await page.locator('#site-nav').getByRole('link',{name:'Projects',exact:true}).click();
  await expect(page).toHaveURL(/\/projects\.html$/);
  await page.getByRole('link',{name:'Mentor a young entrepreneur'}).click();
  await expect(page).toHaveURL(/\/opportunities\.html#business$/);
  await expect(page.locator('#business h2')).toBeVisible();
  await page.locator('#business a[href="projects.html#apparel"]').click();
  await expect(page).toHaveURL(/\/projects\.html#apparel$/);
  await expect(page.locator('#apparel')).toBeVisible();
});

test('reader searches the writing archive, handles no results and opens a match',async({page})=>{
  await page.goto('/index.html');
  await page.locator('#site-nav').getByRole('link',{name:'Writing',exact:true}).click();
  await expect(page).toHaveURL(/\/perspectives\.html$/);
  const input=page.locator('#archive-query');
  const results=page.locator('#search-results li:visible');
  const initial=await results.count();
  expect(initial).toBeGreaterThan(1);
  await input.fill('no-matching-query-123456');
  await expect(page.locator('#search-count')).toHaveText(/0 results?/);
  await expect(results).toHaveCount(0);
  await input.fill('');
  await expect(results).toHaveCount(initial);
  await input.fill('nothingness');
  await expect(page.locator('#search-count')).toHaveText('1 result');
  await expect(results).toHaveCount(1);
  await results.first().getByRole('link').click();
  await expect(page).toHaveURL(/\/nothingness\.html$/);
  await expect(page.getByRole('heading',{level:1,name:/Nothingness/i})).toBeVisible();
  await page.getByRole('link',{name:'Return to the bookshelf'}).click();
  await expect(page).toHaveURL(/\/perspectives\.html$/);
});

for (const colorScheme of ['dark','light']) {
  test('media kit navigation and eyebrow meet ordinary-text contrast in '+colorScheme,async({page})=>{
    await page.emulateMedia({colorScheme});
    await page.goto('/media-kit/index.html');
    const inspect=()=>page.locator('.kit-nav a,.kit-eyebrow').evaluateAll(nodes=>{
      const srgb=value=>Number(value)/255;
      const linear=value=>{const x=srgb(value);return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
      const luminance=rgb=>rgb.reduce((sum,value,i)=>sum+[.2126,.7152,.0722][i]*linear(value),0);
      const components=value=>(value.match(/[\d.]+/g)||[]).map(Number);
      const contrast=(fg,bg)=>{const a=luminance(fg),b=luminance(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
      return nodes.map(node=>{
        let el=node,bg=[];
        while(el){const result=components(getComputedStyle(el).backgroundColor);if(result.length===3||result[3]===1){bg=result.slice(0,3);break}el=el.parentElement}
        const fg=components(getComputedStyle(node).color).slice(0,3);
        return {text:node.textContent.trim(),ratio:bg.length===3?contrast(fg,bg):0};
      });
    });
    const assertContrast=async()=>{
      const ratios=await inspect();
      expect(ratios.length).toBeGreaterThanOrEqual(2);
      for(const item of ratios)expect(item.ratio,item.text+' contrast: '+item.ratio).toBeGreaterThanOrEqual(4.5);
    };
    const background=()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor);
    const initialBackground=await background();
    await expect(page.locator('html')).toHaveAttribute('data-appearance',colorScheme);
    await assertContrast();
    const nextScheme=colorScheme==='dark'?'light':'dark';
    const toggle=page.getByRole('button',{name:nextScheme==='dark'?'Dark mode':'Light mode'});
    await expect(toggle).not.toHaveAttribute('aria-pressed',/true|false/);
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-appearance',nextScheme);
    await expect.poll(background).not.toBe(initialBackground);
    await assertContrast();
  });
}

test('legacy visitor URLs still resolve to their intended page or archive year',async({page})=>{
  test.setTimeout(60000);
  for(const year of [2019,2020,2021,2022,2023,2024,2025,2026]){
    await page.goto('/'+year+'.html',{waitUntil:'commit'});
    await expect(page).toHaveURL(new RegExp('/experience\\.html#year-'+year+'$'));
    await expect(page.locator('.year-picker a[href="#year-'+year+'"]')).toBeVisible();
  }
  for(const [oldPath,replacement] of [['collection/index.html','/shop.html'],['editorial.html','/legal.html'],['media.html','/legal.html#creative-rights']]){
    await page.goto('/'+oldPath,{waitUntil:'commit'});
    await expect(page).toHaveURL(new URL(replacement,page.url()).href);
  }
});

test('Connect gives employers a short route to hiring and evidence',async({page})=>{
  await page.goto('/index.html');
  await page.locator('#site-nav').getByRole('link',{name:'Connect',exact:true}).click();
  await expect(page).toHaveURL(/\/opportunities\.html$/);
  await page.getByRole('navigation',{name:'Opportunities'}).getByRole('link',{name:'Hiring',exact:true}).click();
  await expect(page).toHaveURL(/#talent$/);
  await page.locator('#talent a[href="experience.html#year-2026"]').click();
  await expect(page).toHaveURL(/\/experience\.html#year-2026$/);
  await expect(page.locator('#year-2026')).toBeVisible();
});

test('shop and correspondence provide honest, functional next steps',async({page})=>{
  await page.goto('/index.html');
  await page.locator('#site-nav').getByRole('link',{name:'Shop',exact:true}).click();
  await expect(page).toHaveURL(/\/shop\.html$/);
  await expect(page.getByRole('link',{name:'Shop the collection'})).toHaveAttribute('href','https://a-perspective-shop.fourthwall.com/en-cad');
  await expect(page.locator('main')).toContainText(/Fourthwall/);
  await page.locator('footer a[href="newsletter.html"]').click();
  await expect(page).toHaveURL(/\/newsletter\.html$/);
  await expect(page.locator('main')).toContainText(/Subscriptions are not yet open/);
  await page.getByRole('link',{name:'Read the essays'}).click();
  await expect(page).toHaveURL(/\/perspectives\.html$/);
});
