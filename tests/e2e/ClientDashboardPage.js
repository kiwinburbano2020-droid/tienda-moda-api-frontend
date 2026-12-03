import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage.js';

export class ClientDashboardPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.searchInput = By.css('input[placeholder*="Nombre o descripción"]');
    this.inStockCheckbox = By.id('filter-in-stock');
    this.favoritesCheckbox = By.id('filter-favorites');
  }

  async open() {
    await this.navigate('/');
    await this.waitForVisible(By.id('catalogo-seccion'));
  }

  async filterByCategory(categoryLabel) {
    const btn = await this.waitForVisible(
      By.xpath(`//button[contains(translate(text(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${categoryLabel.toLowerCase()}')]`)
    );
    await btn.click();
  }

  async searchProduct(term) {
    await this.typeText(this.searchInput, term);
  }

  async toggleFavoriteForProduct(productName) {
    const card = await this.waitForVisible(
      By.xpath(`//*[contains(@class, 'card')][contains(., "${productName}")]`)
    );
    const favBtn = await card.findElement(
      By.xpath(".//button[@title='Guardar en favoritos' or @title='Quitar de favoritos']")
    );
    await favBtn.click();
  }

  async addProductToBag(productName) {
    const card = await this.waitForVisible(
      By.xpath(`//*[contains(@class, 'card')][contains(., "${productName}")]`)
    );
    const addBtn = await card.findElement(By.xpath(".//button[contains(text(), 'Agregar a la bolsa')]"));
    await addBtn.click();
  }

  async openOrdersAndVerifyHistory() {
    await this.navigate('/orders');
    await this.waitForVisible(By.xpath("//*[contains(text(), 'Historial de Órdenes')]"));
    const text = await this.bodyText();
    return text.includes('Historial de Órdenes');
  }
}
