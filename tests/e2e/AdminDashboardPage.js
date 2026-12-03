import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage.js';

export class AdminDashboardPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.nameInput = By.id('product-name');
    this.priceInput = By.id('product-price');
    this.categorySelect = By.id('product-category');
    this.sizeInput = By.id('product-size');
    this.stockInput = By.id('product-stock');
    this.imageInput = By.id('product-image');
    this.descriptionInput = By.id('product-description');
    this.submitButton = By.id('product-submit');
  }

  async open() {
    await this.navigate('/admin/products');
    await this.waitForVisible(this.nameInput);
  }

  async createProduct({
    name,
    price,
    category = 'ropa',
    size = 'M',
    stock = '10',
    image = '',
    description = 'Prenda de prueba automatizada E2E',
  }) {
    await this.typeText(this.nameInput, name);
    await this.typeText(this.priceInput, String(price));
    const selectEl = await this.waitForVisible(this.categorySelect);
    await selectEl.sendKeys(category);
    await this.typeText(this.sizeInput, size);
    await this.typeText(this.stockInput, String(stock));
    if (image) {
      await this.typeText(this.imageInput, image);
    }
    await this.typeText(this.descriptionInput, description);
    await this.clickElement(this.submitButton);
  }

  async verifyInventorySummaryVisible() {
    await this.waitForVisible(By.xpath("//*[contains(text(), 'Resumen de inventario')]"));
    const text = await this.bodyText();
    return text.includes('Total de productos') && text.includes('Unidades en inventario');
  }

  async openAndVerifyUserManagement() {
    const btn = await this.waitForVisible(
      By.xpath("//button[contains(text(), 'Administrar usuarios')]")
    );
    await btn.click();
    await this.waitForVisible(By.xpath("//*[contains(text(), 'Gestión de usuarios y roles')]"));
    const searchInput = await this.waitForVisible(By.css('input[aria-label="Buscar usuarios"]'));
    await searchInput.clear();
    await searchInput.sendKeys('faviangrisale@gmail.com');
    await this.driver.wait(async () => {
      const t = await this.bodyText();
      return t.includes('faviangrisale@gmail.com');
    }, 10000);
    return true;
  }

  async deleteProductByName(name) {
    const row = await this.waitForVisible(By.xpath(`//tr[contains(., "${name}")]`));
    const deleteBtn = await row.findElement(By.xpath(".//button[contains(text(), 'Eliminar')]"));
    await deleteBtn.click();
    await this.driver.wait(async () => {
      const t = await this.bodyText();
      return !t.includes(name);
    }, 15000);
  }
}
