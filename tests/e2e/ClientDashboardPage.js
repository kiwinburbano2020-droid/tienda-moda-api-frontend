import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage.js';

export class ClientDashboardPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
  }

  async open() {
    await this.navigate('/');
  }

  async filterByCategory(categoryLabel) {
    const btn = await this.waitForVisible(
      By.xpath(`//button[contains(translate(text(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${categoryLabel.toLowerCase()}')]`)
    );
    await btn.click();
  }
}
