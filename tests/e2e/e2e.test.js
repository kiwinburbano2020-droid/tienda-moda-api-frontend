import assert from 'node:assert/strict';
import { createDriver } from './BasePage.js';
import { LoginPage } from './LoginPage.js';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';
const USER_EMAIL = process.env.E2E_USER_EMAIL || 'faviangrisale@gmail.com';
const USER_PASSWORD = process.env.E2E_USER_PASSWORD || 'Popo12345';

async function run() {
  console.log('Abriendo navegador para', BASE_URL);
  const driver = await createDriver();
  try {
    const loginPage = new LoginPage(driver, BASE_URL);
    console.log('Entrando a /login e ingresando correo y clave...');
    await loginPage.open();
    await loginPage.login(USER_EMAIL, USER_PASSWORD);
    await driver.sleep(2000);
    const currentUrl = await driver.getCurrentUrl();
    console.log('Login correcto, URL actual:', currentUrl);
    assert.notEqual(currentUrl, `${BASE_URL}/login`);
  } finally {
    await driver.quit();
  }
}

run().catch((err) => {
  console.error('ERROR E2E:', err);
  process.exit(1);
});