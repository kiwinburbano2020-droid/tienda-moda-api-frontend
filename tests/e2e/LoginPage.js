import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage.js';

export class LoginPage extends BasePage {
  constructor(driver, baseUrl) {
    super(driver, baseUrl);
    this.emailInput = By.id('login-email');
    this.passwordInput = By.id('login-password');
    this.submitButton = By.id('login-submit');
  }

  async open() {
    await this.navigate('/login');
    await this.waitForVisible(this.emailInput);
    await this.waitForVisible(this.passwordInput);
  }

  async login(email, password) {
    await this.typeText(this.emailInput, email);
    await this.driver.sleep(600);
    await this.typeText(this.passwordInput, password);
    await this.driver.sleep(600);
    await this.clickElement(this.submitButton);
    await this.driver.wait(
      async () => (await this.driver.getCurrentUrl()) !== `${this.baseUrl}/login`,
      15000,
      'No redirigió tras iniciar sesión (revisa credenciales o conexión con el backend)'
    );
  }
}