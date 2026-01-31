const express = require('express');
const puppeteer = require('puppeteer');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const DEFAULT_EMAIL = "jessicamendesbarbosa5@gmail.com";
const DEFAULT_SENHA = "amovoced28";
const URL_LOGIN = "https://app.cotadorsimplificado.com.br/login";

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API Cotador Hapvida funcionando!' });
});

app.post('/cotar-hapvida', async (req, res) => {
  const email = req.body.email || DEFAULT_EMAIL;
  const senha = req.body.senha || DEFAULT_SENHA;

  console.log(`[${new Date().toISOString()}] Iniciando automação...`);

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
    });

    const page = await browser.newPage();
    page.setDefaultTimeout(30000);

    console.log('1. Acessando o site...');
    await page.goto(URL_LOGIN, { waitUntil: 'networkidle2' });

    console.log('2. Preenchendo credenciais...');
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 10000 });
    await page.type('input[type="email"], input[name="email"]', email, { delay: 50 });
    await page.type('input[type="password"], input[name="password"]', senha, { delay: 50 });

    console.log('3. Clicando no botão de login...');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }),
      page.click('button[type="submit"], button:has-text("Entrar")')
    ]);

    await page.waitForTimeout(2000);

    console.log('4. Procurando "Cotar Hapvida"...');
    await page.waitForSelector('text/Cotar Hapvida', { timeout: 15000 });

    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {}),
      page.click('text/Cotar Hapvida')
    ]);

    await page.waitForTimeout(2000);

    const currentUrl = page.url();
    const screenshot = await page.screenshot({ encoding: 'base64' });

    console.log('Automação concluída com sucesso!');
    await browser.close();

    res.json({
      success: true,
      message: 'Automação concluída! Clicou em "Cotar Hapvida".',
      currentUrl: currentUrl,
      screenshot: screenshot
    });

  } catch (error) {
    console.error('Erro na automação:', error.message);
    if (browser) await browser.close();
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`API Cotador Hapvida rodando na porta ${PORT}`);
});
