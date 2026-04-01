import { chromium } from 'playwright';
import repl from 'repl';

(async () => {
    try {
        const browser = await chromium.launch({ headless: false });
        const context = await browser.newContext({ storageState: 'storageState.json' });
        const page = await context.newPage();

        await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list?filters=%7B%22return_created_at%22%3A%7B%22type%22%3A%22date_range_picker%22%2C%22operator%22%3A%22is_between%22%2C%22values%22%3A%5B%222026-01-26T18%3A30%3A00.000Z%22%2C%222026-02-24T18%3A30%3A00.000Z%22%5D%7D%7D&activeViewID=%22aab4e9b4b9b04d15a86a43053a9163b5%22');
        console.log('READY');

        const r = repl.start('> ');
        // Inject page so we can drive it interactively
        r.context.page = page;
        r.context.browser = browser;

        // Let's resolve promises from REPL easily
        r.eval = async (cmd, context, filename, callback) => {
            try {
                // Remove the trailing newline
                const code = cmd.trim();
                if (!code) return callback(null);
                // Wrap in async function to support await
                const result = await eval(`(async () => { return ${code}; })()`);
                callback(null, result);
            } catch (e) {
                callback(e);
            }
        };

        r.on('exit', () => browser.close());
    } catch (err) {
        console.error('Error starting browser:', err);
    }
})();
