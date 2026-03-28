const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const SPOTIFY_EMAIL = process.env.SPOTIFY_EMAIL;
const SPOTIFY_PASSWORD = process.env.SPOTIFY_PASSWORD;
const OUTPUT_PATH = process.env.OUTPUT_PATH || '/output/cookies.json';

if (!SPOTIFY_EMAIL || !SPOTIFY_PASSWORD) {
  console.error('Error: SPOTIFY_EMAIL and SPOTIFY_PASSWORD env vars are required');
  process.exit(1);
}

(async () => {
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    console.log('Navigating to Spotify login...');
    await page.goto('https://accounts.spotify.com/login', { waitUntil: 'networkidle2' });

    console.log('Filling in credentials...');
    await page.waitForSelector('#login-username', { timeout: 15000 });
    await page.type('#login-username', SPOTIFY_EMAIL);
    await page.type('#login-password', SPOTIFY_PASSWORD);
    await page.click('#login-button');

    console.log('Waiting for post-login redirect...');
    await page.waitForFunction(
      () => !window.location.href.includes('accounts.spotify.com/login'),
      { timeout: 30000 }
    );

    console.log(`Redirected to: ${page.url()}`);

    const cookies = await page.cookies();
    const spotifyCookies = cookies.filter(c => c.domain && c.domain.includes('spotify.com'));

    const spDc = spotifyCookies.find(c => c.name === 'sp_dc');
    const spT = spotifyCookies.find(c => c.name === 'sp_t');

    if (!spDc || !spT) {
      const foundNames = spotifyCookies.map(c => c.name).join(', ');
      console.error(`Error: Could not find sp_dc and/or sp_t cookies. Found: ${foundNames}`);
      process.exit(1);
    }

    const output = {
      sp_dc: spDc.value,
      sp_t: spT.value,
    };

    const outputDir = path.dirname(OUTPUT_PATH);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));
    console.log(`Cookies written to ${OUTPUT_PATH}`);

    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    if (browser) await browser.close();
    process.exit(1);
  }
})();
