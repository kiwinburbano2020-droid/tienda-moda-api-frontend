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
}
