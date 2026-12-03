import { Builder, until } from 'selenium-webdriver';

export class BasePage {
  constructor(driver, baseUrl = 'http://localhost:5173') {
    this.driver = driver;
    this.baseUrl = baseUrl;
  }

  async navigate(path = '/') {
    await this.driver.get(`${this.baseUrl}${path}`);
  }

  async waitForElement(locator, timeout = 15000) {
    return this.driver.wait(until.elementLocated(locator), timeout);
  }

  async waitForVisible(locator, timeout = 15000) {
    const el = await this.waitForElement(locator, timeout);
    await this.driver.wait(until.elementIsVisible(el), timeout);
    return el;
  }

  async typeText(locator, text) {
    const el = await this.waitForVisible(locator);
    await el.clear();
    await el.sendKeys(String(text));
    return el;
  }

  async clickElement(locator) {
    const el = await this.waitForVisible(locator);
    await this.driver.wait(until.elementIsEnabled(el), 15000);
    await el.click();
    return el;
  }
}

export async function createDriver() {
  return new Builder().forBrowser('chrome').build();
}