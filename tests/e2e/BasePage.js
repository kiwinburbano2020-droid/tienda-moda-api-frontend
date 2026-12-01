import { Builder, until } from 'selenium-webdriver';

export class BasePage {
  constructor(driver, baseUrl = 'http://localhost:5173') {
    this.driver = driver;
    this.baseUrl = baseUrl;
  }

  async navigate(path = '/') {
    await this.driver.get(`${this.baseUrl}${path}`);
  }

  async waitForElement(locator, timeout = 10000) {
    return this.driver.wait(until.elementLocated(locator), timeout);
  }

  async waitForVisible(locator, timeout = 10000) {
    const el = await this.waitForElement(locator, timeout);
    await this.driver.wait(until.elementIsVisible(el), timeout);
    return el;
  }

  async typeText(locator, text) {
    const el = await this.waitForVisible(locator);
    await el.clear();
    await el.sendKeys(text);
    return el;
  }

  async clickElement(locator) {
    const el = await this.waitForVisible(locator);
    await this.driver.wait(until.elementIsEnabled(el), 10000);
    await el.click();
    return el;
  }
}

export async function createDriver() {
  const builder = new Builder().forBrowser('chrome');
  return builder.build();
}
