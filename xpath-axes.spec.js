// =============================================================
// Techies Magnifier Technologies - Automation Testing
// Topic : Parent & Sibling XPath (XPath Axes) with Playwright
// Run   : npx playwright test tests/xpath-axes.spec.js --headed
// =============================================================
const { test, expect } = require('@playwright/test');
const path = require('path');

const PAGE_URL = 'file://' + path.resolve(__dirname, '../xpath-demo.html');

test.describe('XPath Axes - Parent, Sibling, Ancestor', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE_URL);
  });

  // ---------------------------------------------------------
  // TC01 : PARENT  - go one level UP from a known element
  // ---------------------------------------------------------
  test('TC01 - Parent: get the full row of employee "Gomathi"', async ({ page }) => {
    // Start at <td>Gomathi</td>, move up to its parent <tr>
    const row = page.locator("//td[text()='Gomathi']/parent::tr");
    // Short form of parent:: is  ..  ->  //td[text()='Gomathi']/..

    await expect(row).toContainText('E101');
    await expect(row).toContainText('QA');
  });

  // ---------------------------------------------------------
  // TC02 : FOLLOWING-SIBLING - move RIGHT on the same level
  // ---------------------------------------------------------
  test('TC02 - Following-sibling: read Department & Salary of "Pradeepa"', async ({ page }) => {
    const dept   = page.locator("//td[text()='Pradeepa']/following-sibling::td[1]");
    const salary = page.locator("//td[text()='Pradeepa']/following-sibling::td[2]");

    await expect(dept).toHaveText('Data Analytics');
    await expect(salary).toHaveText('52000');
  });

  // ---------------------------------------------------------
  // TC03 : PRECEDING-SIBLING - move LEFT on the same level
  // ---------------------------------------------------------
  test('TC03 - Preceding-sibling: get Emp ID of "Arun"', async ({ page }) => {
    // preceding-sibling counts BACKWARDS: [1] = nearest cell to the left
    const empId = page.locator("//td[text()='Arun']/preceding-sibling::td[1]");
    await expect(empId).toHaveText('E103');
  });

  // ---------------------------------------------------------
  // TC04 : SIBLING + CHILD - click the Edit button in Arun's row
  // (Most asked real-time interview scenario: dynamic tables)
  // ---------------------------------------------------------
  test('TC04 - Click "Edit" for employee "Arun" using sibling axis', async ({ page }) => {
    await page.locator("//td[text()='Arun']/following-sibling::td/button[text()='Edit']").click();
    await expect(page.locator('#msg')).toHaveText('Editing Arun');
  });

  // ---------------------------------------------------------
  // TC05 : PARENT + CHILD - tick the checkbox of "Pradeepa"
  // ---------------------------------------------------------
  test('TC05 - Select checkbox of "Pradeepa" (go up to row, then down)', async ({ page }) => {
    const checkbox = page.locator("//td[text()='Pradeepa']/parent::tr//input[@type='checkbox']");
    await checkbox.check();

    await expect(checkbox).toBeChecked();
    // Other rows must stay unchecked
    await expect(page.locator("//td[text()='Gomathi']/..//input[@type='checkbox']")).not.toBeChecked();
  });

  // ---------------------------------------------------------
  // TC06 : SIBLING on a FORM - input has no id, label has no "for"
  // ---------------------------------------------------------
  test('TC06 - Login form: type using label -> following-sibling input', async ({ page }) => {
    const username = page.locator("//label[text()='Username']/following-sibling::input");
    const password = page.locator("//label[text()='Password']/following-sibling::input");

    await username.fill('techies_student');
    await password.fill('Test@123');

    await expect(username).toHaveValue('techies_student');
    await expect(password).toHaveValue('Test@123');

    await page.locator("//button[@id='loginBtn']").click();
    await expect(page.locator('#msg')).toHaveText('Login clicked');
  });

  // ---------------------------------------------------------
  // TC07 : ANCESTOR - go up MANY levels to a matching container
  // ---------------------------------------------------------
  test('TC07 - Ancestor: add "Mobile" to cart and verify its price', async ({ page }) => {
    // From the <h3>Mobile</h3> -> up to the card <div> -> down to the button
    const card = page.locator("//h3[text()='Mobile']/ancestor::div[@class='card']");

    await expect(card.locator("xpath=.//span[@class='price']")).toHaveText('Rs. 18,000');
    await card.locator("xpath=.//button[text()='Add to Cart']").click();

    await expect(page.locator('#msg')).toHaveText('Mobile added to cart');
  });

  // ---------------------------------------------------------
  // TC08 : Data-driven - loop through every employee row
  // ---------------------------------------------------------
  test('TC08 - Verify salary of every employee (data-driven)', async ({ page }) => {
    const expected = { Gomathi: '45000', Pradeepa: '52000', Arun: '60000' };

    for (const [name, salary] of Object.entries(expected)) {
      // Counting starts AFTER the Name cell: td[1]=Department, td[2]=Salary
      const salaryCell = page.locator(`//td[text()='${name}']/following-sibling::td[2]`);
      await expect(salaryCell, `Salary of ${name}`).toHaveText(salary);
    }
  });

  // ---------------------------------------------------------
  // TC09 : Playwright-native way (no XPath) - for comparison
  // ---------------------------------------------------------
  test('TC09 - Same as TC04 using Playwright filter (recommended style)', async ({ page }) => {
    await page.getByRole('row')
      .filter({ hasText: 'Arun' })
      .getByRole('button', { name: 'Edit' })
      .click();

    await expect(page.locator('#msg')).toHaveText('Editing Arun');
  });
});
