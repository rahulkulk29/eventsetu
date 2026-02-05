const puppeteer = require('puppeteer');
const admin = require('firebase-admin');
const cron = require('node-cron');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function scrapeIITDHEvents() {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto('https://www.iitdh.ac.in/events', { waitUntil: 'networkidle2' });

    const events = await page.evaluate(() => {
      const data = [];
      const rows = document.querySelectorAll('.views-row');

      rows.forEach(row => {
        const title = row.querySelector('.title a')?.innerText.trim();
        const link = row.querySelector('.title a')?.getAttribute('href');
        const image = row.querySelector('img')?.getAttribute('src');
        const dates = row.querySelector('.field_date_ran')?.innerText.trim();

        if (title && dates && link) {
          data.push({
            title,
            date: dates,
            link: link.startsWith('http') ? link : `https://www.iitdh.ac.in${link}`,
            image: image ? `https://www.iitdh.ac.in${image}` : null,
            college: 'IIT Dharwad',
            location: 'Dharwad',
            tags: ['IIT', 'Conference', 'Seminar']
          });
        }
      });

      return data;
    });

    if (events.length === 0) {
      console.log("⚠️ No events found on IIT Dharwad page.");
    }

    for (const event of events) {
      await db.collection('events').add(event);
      console.log(`✅ Added: ${event.title}`);
    }

  } catch (error) {
    console.error("❌ Scraping Failed:", error.message);
  } finally {
    await browser.close();
  }
}

// 🔁 Schedule it to run daily at 8 AM
cron.schedule('0 8 * * *', () => {
  console.log('🕗 Running scheduled IIT Dharwad scraper...');
  scrapeIITDHEvents();
});

// Or, you can run once immediately for testing
// scrapeIITDHEvents();
