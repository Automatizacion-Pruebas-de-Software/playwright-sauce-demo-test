const { test, expect } = require('@playwright/test');

// Datos de prueba
const validUser = {
  username: 'standard_user',
  password: 'secret_sauce'
};

const invalidUser = {
  username: 'invalid_user',
  password: 'wrong_password'
};

const lockedUser = {
  username: 'locked_out_user',
  password: 'secret_sauce'
};

// Test Suite: Funcionalidades de SauceDemo
test.describe('SauceDemo Tests', () => {

  // Test Case 1: Login exitoso
  test('debe realizar login exitoso con credenciales válidas', async ({ page }) => {
    // Navegar a la página de login
    await page.goto('/');
    
    // Verificar que estamos en la página correcta
    await expect(page).toHaveTitle(/Swag Labs/);
    
    // Llenar formulario de login
    await page.fill('#user-name', validUser.username);
    await page.fill('#password', validUser.password);
    
    // Hacer clic en el botón de login
    await page.click('#login-button');
    
    // Verificar que el login fue exitoso
    await expect(page.locator('.title')).toHaveText('Products');
    await expect(page.url()).toContain('/inventory.html');
    
    // Verificar que se muestra el carrito
    await expect(page.locator('.shopping_cart_link')).toBeVisible();
  });

  // Test Case 2: Login fallido con credenciales inválidas
  test('debe mostrar error con credenciales inválidas', async ({ page }) => {
    await page.goto('/');
    
    // Llenar formulario con credenciales incorrectas
    await page.fill('#user-name', invalidUser.username);
    await page.fill('#password', invalidUser.password);
    await page.click('#login-button');
    
    // Verificar mensaje de error
    await expect(page.locator('[data-test="error"]')).toContainText(
      'Username and password do not match any user in this service'
    );
  });

  // Test Case 3: Usuario bloqueado
  test('debe mostrar error cuando el usuario está bloqueado', async ({ page }) => {
    await page.goto('/');
    
    // Intentar login con usuario bloqueado
    await page.fill('#user-name', lockedUser.username);
    await page.fill('#password', lockedUser.password);
    await page.click('#login-button');
    
    // Verificar mensaje de usuario bloqueado
    await expect(page.locator('[data-test="error"]')).toContainText(
      'Sorry, this user has been locked out'
    );
  });

  // Test Case 4: Agregar producto al carrito
  test('debe agregar producto al carrito exitosamente', async ({ page }) => {
    // Realizar login primero
    await page.goto('/');
    await page.fill('#user-name', validUser.username);
    await page.fill('#password', validUser.password);
    await page.click('#login-button');
    
    // Agregar primer producto al carrito
    await page.click('#add-to-cart-sauce-labs-backpack');
    
    // Verificar que el botón cambió a "Remove"
    await expect(page.locator('#remove-sauce-labs-backpack')).toHaveText('Remove');
    
    // Verificar que el carrito muestra 1 item
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
  });

  // Test Case 5: Flujo completo de compra
  test('debe completar el flujo de compra exitosamente', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.fill('#user-name', validUser.username);
    await page.fill('#password', validUser.password);
    await page.click('#login-button');
    
    // Agregar producto al carrito
    await page.click('#add-to-cart-sauce-labs-backpack');
    
    // Ir al carrito
    await page.click('.shopping_cart_link');
    
    // Verificar que estamos en el carrito
    await expect(page.locator('.title')).toHaveText('Your Cart');
    await expect(page.locator('.cart_item')).toHaveCount(1);
    
    // Proceder al checkout
    await page.click('#checkout');
    
    // Llenar información de envío
    await page.fill('#first-name', 'Juan');
    await page.fill('#last-name', 'Pérez');
    await page.fill('#postal-code', '12345');
    await page.click('#continue');
    
    // Verificar resumen de compra
    await expect(page.locator('.title')).toHaveText('Checkout: Overview');
    
    // Finalizar compra
    await page.click('#finish');
    
    // Verificar confirmación
    await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  });

  // Test Case 6: Cerrar sesión
  test('debe cerrar sesión exitosamente', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.fill('#user-name', validUser.username);
    await page.fill('#password', validUser.password);
    await page.click('#login-button');
    
    // Abrir menú y cerrar sesión
    await page.click('#react-burger-menu-btn');
    await page.click('#logout_sidebar_link');
    
    // Verificar que volvimos a la página de login
    await expect(page.locator('#login-button')).toBeVisible();
    await expect(page.url()).toBe('https://www.saucedemo.com/');
  });

  // Test Case 7: Ordenar productos por precio (de mayor a menor)
  test('debe ordenar productos por precio de mayor a menor', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.fill('#user-name', validUser.username);
    await page.fill('#password', validUser.password);
    await page.click('#login-button');
    
    // Seleccionar ordenamiento por precio (high to low)
    await page.selectOption('.product_sort_container', 'hilo');
    
    // Obtener precios de los primeros productos
    const prices = await page.locator('.inventory_item_price').allTextContents();
    
    // Verificar que los precios están ordenados correctamente
    const numericPrices = prices.map(price => parseFloat(price.replace('$', '')));
    
    for (let i = 0; i < numericPrices.length - 1; i++) {
      expect(numericPrices[i]).toBeGreaterThanOrEqual(numericPrices[i + 1]);
    }
  });

  // TEST QUE FALLARÁ INTENCIONALMENTE
  // Test Case 8: Este test fallará - Verificar elemento que no existe
  test('debe fallar al buscar elemento inexistente', async ({ page }) => {
    await page.goto('/');
    
    // Esto fallará porque el elemento no existe en la página
    await expect(page.locator('#elemento-que-no-existe')).toBeVisible();
  });
});