const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.text().includes('[Pricing Debug]')) {
      console.log('PAGE LOG:', msg.text());
    }
  });

  try {
    await page.goto('http://localhost:5009/hotels/RG:258b64f5-ce03-44d8-826c-b4b753a860cd?city=Rio%20de%20Janeiro%2CRio%20de%20Janeiro%2CBrazil&checkin=2026-07-10&checkout=2026-07-11&rooms=%5B%7B%22Adults%22%3A2%2C%22Children%22%3A0%7D%5D&destCode=GEO%3A-22.90684670%2C-43.17289650', { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 5000));
  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
