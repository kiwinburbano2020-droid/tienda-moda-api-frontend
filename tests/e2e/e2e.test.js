import assert from 'node:assert/strict';
import { By } from 'selenium-webdriver';
import { createDriver } from './BasePage.js';
import { LoginPage } from './LoginPage.js';
import { AdminDashboardPage } from './AdminDashboardPage.js';
import { ClientDashboardPage } from './ClientDashboardPage.js';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'admin1@tiendamoda.com';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'admin123456789';

async function run() {
  const driver = await createDriver();
  try {
    const loginPage = new LoginPage(driver, BASE_URL);
    const adminPage = new AdminDashboardPage(driver, BASE_URL);
    const clientPage = new ClientDashboardPage(driver, BASE_URL);

    console.log('1. Abriendo /login...');
    await loginPage.open();

    console.log('2. Iniciando sesión como admin...');
    await loginPage.login(ADMIN_EMAIL, ADMIN_PASSWORD);

    console.log('3. Abriendo /admin/products y creando producto...');
    await adminPage.open();
    const uniqueName = `Producto E2E ${Date.now()}`;
    await adminPage.createProduct({
      name: uniqueName,
      price: 150000,
      category: 'ropa',
      size: 'M',
      stock: 10,
      description: 'Descripción de prueba E2E para Tienda Moda',
    });

    await driver.sleep(2000);

    console.log('4. Verificando producto en el catálogo...');
    await clientPage.open();

    await driver.wait(async () => {
      const text = await driver.findElement(By.tagName('body')).getText();
      return text.includes(uniqueName);
    }, 15000, `No apareció "${uniqueName}" en el catálogo dentro del tiempo esperado`);

    const bodyText = await driver.findElement(By.tagName('body')).getText();
    assert.ok(bodyText.includes(uniqueName), 'El producto creado debe aparecer en el catálogo');

    console.log('E2E OK - Producto creado y verificado:', uniqueName);
  } finally {
    await driver.quit();
  }
}

run().catch((err) => {
  console.error('Error en E2E:', err);
  process.exit(1);
});
