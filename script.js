(() => {
  const cartStorageKey = 'korka-cart-v1';
  const themeStorageKey = 'korka-theme-v1';
  const storedTheme = localStorage.getItem(themeStorageKey) || 'light';
  document.documentElement.dataset.theme = storedTheme;
  const paintThemeControls = () => document.querySelectorAll('[data-theme]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.theme === document.documentElement.dataset.theme));
  });
  document.querySelectorAll('[data-theme]').forEach((button) => button.addEventListener('click', () => {
    document.documentElement.dataset.theme = button.dataset.theme;
    localStorage.setItem(themeStorageKey, button.dataset.theme);
    paintThemeControls();
  }));
  paintThemeControls();
  const setupAuthDialog = () => {
    const header = document.querySelector('.design-header-inner, .header-inner');
    const cartButton = header?.querySelector('.cart-button');
    if (!header || !cartButton || document.querySelector('#auth-dialog')) return;

    const openButton = document.createElement('button');
    openButton.className = 'auth-open-button';
    openButton.type = 'button';
    openButton.textContent = 'Войти';
    openButton.setAttribute('aria-haspopup', 'dialog');
    openButton.setAttribute('aria-controls', 'auth-dialog');
    header.insertBefore(openButton, cartButton);

    const dialog = document.createElement('dialog');
    dialog.className = 'auth-dialog';
    dialog.id = 'auth-dialog';
    dialog.setAttribute('aria-labelledby', 'auth-title');
    dialog.innerHTML = `
      <button class="auth-close" type="button" aria-label="Закрыть окно">×</button>
      <header class="auth-heading">
        <h2 id="auth-title">Войти</h2>
        <p id="auth-subtitle">Войдите, чтобы заказывать быстрее.</p>
      </header>
      <form class="auth-form" id="auth-login-form">
        <label class="auth-field">
          <span>Телефон или почта</span>
          <input class="auth-input" name="credential" type="text" autocomplete="username" placeholder="example@mail.ru или +7 900 000-00-00" required>
        </label>
        <label class="auth-field">
          <span>Пароль</span>
          <input class="auth-input" name="password" type="password" autocomplete="current-password" placeholder="Введите пароль" minlength="8" required>
        </label>
        <button class="auth-submit" type="submit">Войти</button>
        <p class="auth-status" id="auth-login-status" role="status" aria-live="polite" hidden></p>
        <p class="auth-switch">Впервые у нас? <button type="button" data-auth-mode="register">Создать аккаунт</button></p>
      </form>
      <form class="auth-form" id="auth-register-form" hidden>
        <label class="auth-field">
          <span>Имя</span>
          <input class="auth-input" name="name" type="text" autocomplete="name" placeholder="Как к вам обращаться" minlength="2" required>
        </label>
        <label class="auth-field">
          <span>Телефон</span>
          <input class="auth-input" name="phone" type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required>
        </label>
        <label class="auth-field">
          <span>Электронная почта</span>
          <input class="auth-input" name="email" type="email" autocomplete="email" placeholder="example@mail.ru" required>
        </label>
        <label class="auth-field">
          <span>Пароль</span>
          <input class="auth-input" name="password" type="password" autocomplete="new-password" placeholder="Не менее 8 символов" minlength="8" required>
        </label>
        <label class="auth-consent">
          <input name="consent" type="checkbox" required>
          <span>Согласен на обработку персональных данных по <a href="personal-data-consent.html">тексту согласия</a>.</span>
        </label>
        <button class="auth-submit" type="submit">Зарегистрироваться</button>
        <p class="auth-status" id="auth-register-status" role="status" aria-live="polite" hidden></p>
        <p class="auth-switch">Уже зарегистрированы? <button type="button" data-auth-mode="login">Войти</button></p>
      </form>`;
    document.body.append(dialog);

    const loginForm = dialog.querySelector('#auth-login-form');
    const registerForm = dialog.querySelector('#auth-register-form');
    const heading = dialog.querySelector('#auth-title');
    const subtitle = dialog.querySelector('#auth-subtitle');
    const clearStatuses = () => dialog.querySelectorAll('.auth-status').forEach((status) => {
      status.hidden = true;
      status.textContent = '';
    });
    const setMode = (mode) => {
      const registering = mode === 'register';
      loginForm.hidden = registering;
      registerForm.hidden = !registering;
      heading.textContent = registering ? 'Создать аккаунт' : 'Войти';
      subtitle.textContent = registering
        ? 'Сохраните адрес и оформляйте заказ быстрее.'
        : 'Войдите, чтобы заказывать быстрее.';
      clearStatuses();
      requestAnimationFrame(() => (registering ? registerForm : loginForm).querySelector('input:not([type="checkbox"])')?.focus());
    };

    openButton.addEventListener('click', () => {
      setMode('login');
      dialog.showModal();
    });
    dialog.querySelector('.auth-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.querySelectorAll('[data-auth-mode]').forEach((button) => {
      button.addEventListener('click', () => setMode(button.dataset.authMode));
    });
    dialog.addEventListener('input', (event) => {
      if (event.target instanceof HTMLInputElement) {
        event.target.setCustomValidity('');
        clearStatuses();
      }
    });
    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearStatuses();
      const credential = loginForm.elements.namedItem('credential');
      const value = credential.value.trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const digitsInPhone = value.replace(/\D/g, '').length;
      const validPhone = /^\+?[\d ()-]+$/.test(value) && digitsInPhone >= 10 && digitsInPhone <= 15;
      credential.setCustomValidity(validEmail || validPhone ? '' : 'Введите корректную почту или номер телефона.');
      if (!loginForm.reportValidity()) return;
      const status = dialog.querySelector('#auth-login-status');
      status.textContent = 'Поля заполнены. В демо-версии вход не подключён, данные никуда не отправляются.';
      status.dataset.state = 'success';
      status.hidden = false;
    });
    registerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearStatuses();
      const phone = registerForm.elements.namedItem('phone');
      const phoneValue = phone.value.trim();
      const phoneDigits = phoneValue.replace(/\D/g, '').length;
      const validPhone = /^\+?[\d ()-]+$/.test(phoneValue) && phoneDigits >= 10 && phoneDigits <= 15;
      phone.setCustomValidity(validPhone ? '' : 'Введите корректный номер телефона.');
      if (!registerForm.reportValidity()) return;
      const status = dialog.querySelector('#auth-register-status');
      status.textContent = 'Форма заполнена. В демо-версии аккаунт не создаётся, данные никуда не отправляются.';
      status.dataset.state = 'success';
      status.hidden = false;
    });
  };

  setupAuthDialog();

  const readCart = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(cartStorageKey) || '[]');
      return new Map(saved.filter((entry) => Array.isArray(entry) && entry.length === 2)
        .map(([name, item]) => [String(name), {
          price: Number(item.price),
          quantity: Number(item.quantity)
        }]).filter(([, item]) => Number.isFinite(item.price) && item.price >= 0 && Number.isInteger(item.quantity) && item.quantity > 0));
    } catch {
      return new Map();
    }
  };
  const cart = readCart();
  if (location.pathname.endsWith('/cart.html') && cart.size === 0 && localStorage.getItem('korka-cart-seeded-v1') !== '1') {
    cart.set('Пепперони', { price: 620, quantity: 1 });
    cart.set('Чесночный хлеб', { price: 240, quantity: 1 });
    localStorage.setItem('korka-cart-seeded-v1', '1');
  }
  const cartButton = document.querySelector('.cart-button');
  const cartDialog = document.querySelector('#cart-dialog');
  const cartItems = document.querySelector('.cart-items');
  const cartPageItems = document.querySelector('#cart-page-items');
  const checkoutItems = document.querySelector('#checkout-items');
  const cartEmpty = document.querySelector('.cart-empty');
  const cartStatus = document.querySelector('#cart-status');
  const totalLabel = document.querySelector('.cart-total');
  const dialogTotal = document.querySelector('.dialog-total');
  const countLabel = document.querySelector('.cart-count');
  const checkoutForm = document.querySelector('#checkout-form');
  const checkoutStatus = document.querySelector('#checkout-status');
  const checkoutSubmit = document.querySelector('#checkout-submit');
  const cartClearButton = document.querySelector('#cart-clear');
  const cartScreenContent = document.querySelector('#cart-screen-content');
  const cartScreenEmpty = document.querySelector('#cart-screen-empty');
  const checkoutContent = document.querySelector('#checkout-content');
  const checkoutEmpty = document.querySelector('#checkout-empty');
  const checkoutDeliveryDetails = document.querySelector('#delivery-details');
  const checkoutPickupDetails = document.querySelector('#pickup-details');
  const checkoutAddress = document.querySelector('#checkout-address');
  const checkoutPickup = document.querySelector('#checkout-pickup');
  const productImages = {
    'Маргарита': 'pizza-one', 'Пепперони': 'pizza-two', 'Груша и горгонзола': 'pizza-three',
    'Четыре сыра': 'pizza-four', 'Цыплёнок барбекю': 'pizza-five',
    'Вечер вдвоём': 'combo-one', 'Большой стол': 'combo-two',
    'Куриные крылышки': 'snack-one', 'Чесночный хлеб': 'snack-two',
    'Морс чёрная смородина': 'drink-one', 'Лимонад апельсин': 'drink-two', 'Вода без газа': 'drink-three',
    'Чизкейк Нью-Йорк': 'dessert-one', 'Шоколадный фондан': 'dessert-two', 'Тирамису': 'dessert-three',
    'Сырный соус': 'sauce-one', 'Соус барбекю': 'sauce-two', 'Чесночный соус': 'sauce-three'
  };

  const rubles = (value) => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
  const changeCart = (action, name) => {
    const item = cart.get(name);
    if (!item) return;
    if (action === 'remove') cart.delete(name);
    if (action === 'increase') item.quantity += 1;
    if (action === 'decrease') {
      item.quantity -= 1;
      if (item.quantity <= 0) cart.delete(name);
    }
    renderCart();
  };
  const createProductRow = (name, item, compact = false) => {
    const row = document.createElement('li');
    row.className = compact ? 'checkout-product-row' : 'cart-product-row';
    const image = document.createElement('span');
    const imageClass = productImages[name] || Object.entries(productImages).find(([productName]) => name.startsWith(`${productName} ·`))?.[1] || '';
    image.className = `cart-product-image ${imageClass}`;
    image.setAttribute('role', 'img');
    image.setAttribute('aria-label', name);
    const details = document.createElement('span');
    details.className = 'cart-product-details';
    const title = document.createElement('strong');
    title.textContent = name;
    const unit = document.createElement('span');
    unit.textContent = rubles(item.price);
    details.append(title, unit);
    row.append(image, details);

    if (compact) {
      const quantity = document.createElement('span');
      quantity.className = 'checkout-product-quantity';
      quantity.textContent = `× ${item.quantity}`;
      const total = document.createElement('strong');
      total.textContent = rubles(item.price * item.quantity);
      row.append(quantity, total);
    } else {
      const controls = document.createElement('span');
      controls.className = 'quantity-controls';
      [['decrease', '−', `Уменьшить количество: ${name}`], ['increase', '+', `Увеличить количество: ${name}`]].forEach(([action, label, ariaLabel]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.cartAction = action;
        button.dataset.name = name;
        button.setAttribute('aria-label', ariaLabel);
        button.textContent = label;
        button.addEventListener('click', () => changeCart(action, name));
        controls.append(button);
        if (action === 'decrease') {
          const quantity = document.createElement('span');
          quantity.textContent = String(item.quantity);
          quantity.setAttribute('aria-label', `Количество: ${item.quantity}`);
          controls.append(quantity);
        }
      });
      const total = document.createElement('strong');
      total.className = 'cart-product-total';
      total.textContent = rubles(item.price * item.quantity);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cart-product-remove';
      remove.dataset.cartAction = 'remove';
      remove.dataset.name = name;
      remove.setAttribute('aria-label', `Удалить ${name} из корзины`);
      remove.textContent = '×';
      remove.addEventListener('click', () => changeCart('remove', name));
      row.append(controls, total, remove);
    }
    return row;
  };

  const renderCart = () => {
    let count = 0;
    let total = 0;
    [cartItems, cartPageItems, checkoutItems].forEach((list) => list?.replaceChildren());

    for (const [name, item] of cart) {
      count += item.quantity;
      total += item.price * item.quantity;
      if (cartItems) {
        const row = document.createElement('li');
        const label = document.createElement('span');
        const price = document.createElement('strong');
        label.textContent = `${name} × ${item.quantity}`;
        price.textContent = rubles(item.price * item.quantity);
        row.append(label, price);
        cartItems.append(row);
      }
      cartPageItems?.append(createProductRow(name, item));
      checkoutItems?.append(createProductRow(name, item, true));
    }

    if (countLabel) {
      countLabel.textContent = String(count);
      countLabel.setAttribute('aria-label', `Товаров в корзине: ${count}`);
    }
    if (totalLabel) totalLabel.textContent = rubles(total);
    if (dialogTotal) dialogTotal.textContent = rubles(total);
    if (cartEmpty) cartEmpty.hidden = count > 0;
    if (cartScreenContent) cartScreenContent.hidden = count === 0;
    if (cartScreenEmpty) cartScreenEmpty.hidden = count > 0;
    if (checkoutContent) checkoutContent.hidden = count === 0;
    if (checkoutEmpty) checkoutEmpty.hidden = count > 0;
    if (checkoutSubmit) checkoutSubmit.disabled = count === 0;
    if (cartClearButton) cartClearButton.disabled = count === 0;
    document.querySelectorAll('[data-cart-subtotal]').forEach((label) => label.textContent = rubles(total));
    document.querySelectorAll('[data-cart-count]').forEach((label) => label.textContent = `${count} ${count === 1 ? 'товар' : count > 1 && count < 5 ? 'товара' : 'товаров'}`);

    try {
      localStorage.setItem(cartStorageKey, JSON.stringify([...cart.entries()]));
    } catch {
      // Cart changes stay available in memory if browser storage is unavailable.
    }
  };

  renderCart();

  cartClearButton?.addEventListener('click', () => {
    if (cart.size === 0 || !window.confirm('Удалить все товары из корзины?')) return;
    cart.clear();
    renderCart();
  });

  document.querySelectorAll('.add-button').forEach((button) => {
    const originalLabel = button.dataset.priceLabel || 'В корзину';
    button.addEventListener('click', () => {
      const { name, price } = button.dataset;
      const item = cart.get(name) || { price: Number(price), quantity: 0 };
      item.quantity += 1;
      cart.set(name, item);
      renderCart();
      if (cartStatus) cartStatus.textContent = `${name} добавлена в корзину`;
      button.classList.add('is-added');
      button.querySelector('span').textContent = 'Добавлено';
      button.querySelector('b').textContent = '✓';
      window.setTimeout(() => {
        button.classList.remove('is-added');
        button.querySelector('span').textContent = originalLabel;
        button.querySelector('b').textContent = '+';
      }, 1200);
    });
  });

  const detailForm = document.querySelector('#product-detail-form');
  const detailPrice = document.querySelector('#detail-price');
  const detailAddButton = document.querySelector('#product-detail-add');
  const detailStatus = document.querySelector('#product-detail-status');
  const detailSizeNote = document.querySelector('#detail-size-note');
  const detailProducts = {
    margarita: {
      name: 'Маргарита', type: 'pizza', image: 'pizza-one', weight: '590 г',
      description: 'Томаты, моцарелла, базилик и фирменный томатный соус',
      prices: { '20': 320, '25': 420, '30': 490, '35': 620 },
      addons: ['mozzarella', 'mushrooms', 'jalapeno']
    },
    pepperoni: {
      name: 'Пепперони', type: 'pizza', image: 'pizza-two', weight: '550 г',
      description: 'Пикантная пепперони, увеличенная порция моцареллы, фирменный томатный соус',
      prices: { '20': 390, '25': 490, '30': 620, '35': 790 },
      addons: ['mozzarella', 'pepperoni', 'mushrooms']
    },
    'pear-gorgonzola': {
      name: 'Груша и горгонзола', type: 'pizza', image: 'pizza-three', weight: '560 г',
      description: 'Сочная груша, горгонзола, моцарелла, сливочный соус и капля мёда',
      prices: { '20': 440, '25': 560, '30': 690, '35': 850 },
      addons: ['mozzarella', 'mushrooms', 'jalapeno']
    },
    'four-cheese': {
      name: 'Четыре сыра', type: 'pizza', image: 'pizza-four', weight: '540 г',
      description: 'Моцарелла, чеддер, пармезан и горгонзола на сливочном соусе',
      prices: { '20': 430, '25': 540, '30': 670, '35': 830 },
      addons: ['mozzarella', 'pepperoni', 'mushrooms']
    },
    'chicken-bbq': {
      name: 'Цыплёнок барбекю', type: 'pizza', image: 'pizza-five', weight: '590 г',
      description: 'Нежный цыплёнок, соус барбекю, моцарелла и красный лук',
      prices: { '20': 420, '25': 520, '30': 650, '35': 810 },
      addons: ['mozzarella', 'bacon', 'mushrooms', 'jalapeno']
    },
    'evening-duo': {
      name: 'Вечер вдвоём', type: 'combo', image: 'combo-one', price: 1290, portions: 2,
      description: 'Две пиццы на выбор. Укажи любимые вкусы — соберём комбо к вашему вечеру.'
    },
    'big-table': {
      name: 'Большой стол', type: 'combo', image: 'combo-two', price: 1890, portions: 3,
      description: 'Три пиццы для компании. Выбери вкусы для общего стола.'
    },
    wings: {
      name: 'Куриные крылышки', type: 'snack', image: 'snack-one', price: 390, portion: '8 шт.',
      description: 'Запечённые крылышки с пряной корочкой', sauces: [
        { name: 'Фирменный пряный', price: 0 }, { name: 'Барбекю', price: 59 }, { name: 'Сырный', price: 59 }
      ]
    },
    'garlic-bread': {
      name: 'Чесночный хлеб', type: 'snack', image: 'snack-two', price: 240, portion: '6 шт.',
      description: 'Румяный хлеб с чесночным маслом, травами и оливковым маслом', sauces: [
        { name: 'Без соуса', price: 0 }, { name: 'Сырный', price: 59 }, { name: 'Барбекю', price: 59 }
      ]
    },
    'blackcurrant-mors': { name: 'Морс чёрная смородина', type: 'other', image: 'drink-one', price: 180, portion: '0,5 л', description: 'Домашний морс из чёрной смородины' },
    'orange-lemonade': { name: 'Лимонад апельсин', type: 'other', image: 'drink-two', price: 190, portion: '0,5 л', description: 'Газированный апельсиновый лимонад' },
    'still-water': { name: 'Вода без газа', type: 'other', image: 'drink-three', price: 99, portion: '0,5 л', description: 'Питьевая вода без газа' },
    'new-york-cheesecake': { name: 'Чизкейк Нью-Йорк', type: 'other', image: 'dessert-one', price: 290, portion: '120 г', description: 'Нежный сливочный чизкейк' },
    'chocolate-fondant': { name: 'Шоколадный фондан', type: 'other', image: 'dessert-two', price: 260, portion: '100 г', description: 'Тёплый шоколадный десерт с жидкой начинкой' },
    tiramisu: { name: 'Тирамису', type: 'other', image: 'dessert-three', price: 310, portion: '120 г', description: 'Десерт с кремом, кофе и какао' },
    'cheese-sauce': { name: 'Сырный соус', type: 'other', image: 'sauce-one', price: 59, portion: '25 г', description: 'Порционный соус' },
    'bbq-sauce': { name: 'Соус барбекю', type: 'other', image: 'sauce-two', price: 59, portion: '25 г', description: 'Порционный соус' },
    'garlic-sauce': { name: 'Чесночный соус', type: 'other', image: 'sauce-three', price: 59, portion: '25 г', description: 'Порционный соус' }
  };
  const detailAddons = {
    mozzarella: { name: 'Моцарелла', price: 89, image: 'addon-mozzarella' },
    pepperoni: { name: 'Пепперони', price: 79, image: 'addon-pepperoni' },
    bacon: { name: 'Бекон', price: 79, image: 'addon-bacon' },
    mushrooms: { name: 'Шампиньоны', price: 59, image: 'addon-mushrooms' },
    jalapeno: { name: 'Халапеньо', price: 49, image: 'addon-jalapeno' }
  };
  const pizzaOptionContainer = document.querySelector('#pizza-detail-options');
  const extraOptionContainer = document.querySelector('#extra-detail-options');
  const addonOptionContainer = document.querySelector('#pizza-addon-options');
  const detailPhoto = document.querySelector('.product-detail-photo');
  const detailHeading = document.querySelector('#product-title');
  const detailDescription = document.querySelector('.product-detail-description');
  const productDetail = detailForm ? detailProducts[new URLSearchParams(location.search).get('item') || 'pepperoni'] || detailProducts.pepperoni : null;

  const renderExtraOptions = (product) => {
    if (!extraOptionContainer) return;
    extraOptionContainer.replaceChildren();
    if (product.type === 'combo') {
      const flavors = Object.entries(detailProducts).filter(([, value]) => value.type === 'pizza');
      for (let index = 0; index < product.portions; index += 1) {
        const fieldset = document.createElement('fieldset');
        fieldset.className = 'detail-choice-group detail-combo-group';
        const legend = document.createElement('legend');
        legend.textContent = `Пицца ${index + 1}`;
        const select = document.createElement('select');
        select.className = 'detail-select';
        select.name = `combo-pizza-${index + 1}`;
        select.setAttribute('aria-label', `Выбери вкус для пиццы ${index + 1}`);
        flavors.forEach(([slug, flavor], flavorIndex) => {
          const option = document.createElement('option');
          option.value = slug;
          option.textContent = flavor.name;
          if (flavorIndex === index) option.selected = true;
          select.append(option);
        });
        fieldset.append(legend, select);
        extraOptionContainer.append(fieldset);
      }
    }
    if (product.type === 'snack') {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'detail-choice-group detail-snack-group';
      const legend = document.createElement('legend');
      legend.textContent = 'Соус';
      const options = document.createElement('div');
      options.className = 'detail-choice-grid detail-dough-grid';
      product.sauces.forEach((sauce, index) => {
        const label = document.createElement('label');
        label.className = 'detail-choice';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'snack-sauce';
        input.value = sauce.name;
        input.dataset.label = sauce.name.toLowerCase();
        input.dataset.price = String(sauce.price);
        input.checked = index === 0;
        const text = document.createElement('span');
        text.textContent = sauce.price ? `${sauce.name} +${sauce.price} ₽` : sauce.name;
        label.append(input, text);
        options.append(label);
      });
      fieldset.append(legend, options);
      extraOptionContainer.append(fieldset);
    }
  };

  const renderPizzaAddons = (product) => {
    if (!addonOptionContainer) return;
    addonOptionContainer.replaceChildren();
    if (product.type !== 'pizza') return;
    product.addons.forEach((slug) => {
      const addon = detailAddons[slug];
      const label = document.createElement('label');
      label.className = 'detail-addon';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'pizza-addon';
      input.value = slug;
      input.dataset.label = addon.name.toLowerCase();
      input.dataset.price = String(addon.price);
      input.setAttribute('aria-label', `Добавить ${addon.name.toLowerCase()} за ${addon.price} рублей`);
      const image = document.createElement('span');
      image.className = `detail-addon-image ${addon.image}`;
      image.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'detail-addon-name';
      name.textContent = addon.name;
      const price = document.createElement('strong');
      price.textContent = `${addon.price} ₽`;
      const plus = document.createElement('span');
      plus.className = 'detail-addon-plus';
      plus.setAttribute('aria-hidden', 'true');
      plus.textContent = '+';
      label.append(input, image, name, price, plus);
      addonOptionContainer.append(label);
    });
  };

  const applyProductDetail = (product) => {
    if (!product) return;
    if (detailHeading) detailHeading.textContent = product.name;
    if (detailDescription) detailDescription.textContent = product.description;
    if (detailPhoto) {
      detailPhoto.className = `product-detail-photo ${product.image}`;
      detailPhoto.setAttribute('aria-label', product.name);
    }
    document.title = `${product.name} — Корка`;
    const crumbName = document.querySelector('#product-breadcrumb-name');
    if (crumbName) crumbName.textContent = product.name;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.content = `${product.name}: состав и варианты заказа в пиццерии «Корка».`;
    if (pizzaOptionContainer) pizzaOptionContainer.hidden = product.type !== 'pizza';
    const backLink = document.querySelector('.detail-back-link');
    if (backLink) {
      const categories = {
        pizza: { href: 'menu.html#pizzas', label: 'Пиццы' },
        combo: { href: 'menu.html#combos', label: 'Комбо' },
        snack: { href: 'menu.html#snacks', label: 'Закуски' },
        other: { href: 'menu.html', label: 'В меню' }
      };
      const category = categories[product.type];
      backLink.href = category.href;
      backLink.textContent = category.label;
    }
    renderPizzaAddons(product);
    renderExtraOptions(product);
  };
  applyProductDetail(productDetail);

  const selectedDetailPrice = () => {
    if (!productDetail || !detailForm) return 0;
    if (productDetail.type === 'pizza') {
      const size = detailForm.querySelector('input[name="pizza-size"]:checked')?.value || '30';
      const addonsPrice = [...detailForm.querySelectorAll('input[name="pizza-addon"]:checked')]
        .reduce((sum, input) => sum + Number(input.dataset.price), 0);
      return productDetail.prices[size] + addonsPrice;
    }
    const selectedExtras = [...detailForm.querySelectorAll('input[name="snack-sauce"]:checked')]
      .reduce((sum, input) => sum + Number(input.dataset.price), 0);
    return productDetail.price + selectedExtras;
  };
  const updateProductDetail = () => {
    if (!detailForm || !productDetail) return;
    const price = selectedDetailPrice();
    if (detailPrice) detailPrice.textContent = rubles(price);
    if (detailAddButton && !detailAddButton.classList.contains('is-added')) {
      detailAddButton.querySelector('span').textContent = `В корзину за ${rubles(price)}`;
    }
    if (detailSizeNote) {
      if (productDetail.type === 'pizza') {
        const size = detailForm.querySelector('input[name="pizza-size"]:checked')?.value || '30';
        const dough = detailForm.querySelector('input[name="pizza-dough"]:checked')?.value || 'Традиционное';
        const weight = size === '30' ? productDetail.weight : ({ '20': '320 г', '25': '420 г', '35': '760 г' }[size]);
        detailSizeNote.textContent = `${size} см, ${dough.toLowerCase()} тесто, ${weight}`;
      } else if (productDetail.type === 'combo') {
        detailSizeNote.textContent = `${productDetail.portions} пиццы · 30 см каждая`;
      } else {
        detailSizeNote.textContent = productDetail.portion;
      }
    }
  };
  detailForm?.addEventListener('change', updateProductDetail);
  updateProductDetail();
  detailAddButton?.addEventListener('click', () => {
    if (!detailForm || !productDetail) return;
    let variant = '';
    if (productDetail.type === 'pizza') {
      const size = detailForm.querySelector('input[name="pizza-size"]:checked')?.value || '30';
      const dough = detailForm.querySelector('input[name="pizza-dough"]:checked')?.value || 'Традиционное';
      const addons = [...detailForm.querySelectorAll('input[name="pizza-addon"]:checked')].map((input) => input.dataset.label);
      variant = ` · ${size} см · ${dough.toLowerCase()} тесто${addons.length ? ` · ${addons.join(', ')}` : ''}`;
    } else if (productDetail.type === 'combo') {
      const choices = [...detailForm.querySelectorAll('select[name^="combo-pizza-"]')]
        .map((select) => detailProducts[select.value]?.name).filter(Boolean);
      variant = ` · ${choices.join(' + ')}`;
    } else {
      const sauce = detailForm.querySelector('input[name="snack-sauce"]:checked')?.dataset.label;
      variant = sauce && !['без соуса', 'фирменный пряный'].includes(sauce) ? ` · ${sauce}` : '';
    }
    const name = `${productDetail.name}${variant}`;
    const price = selectedDetailPrice();
    const item = cart.get(name) || { price, quantity: 0 };
    item.price = price;
    item.quantity += 1;
    cart.set(name, item);
    renderCart();
    if (detailStatus) detailStatus.textContent = `${name} добавлена в корзину за ${rubles(price)}`;
    detailAddButton.classList.add('is-added');
    detailAddButton.innerHTML = '<span>Добавлено</span>';
    window.setTimeout(() => {
      detailAddButton.classList.remove('is-added');
      detailAddButton.innerHTML = `<span>В корзину за ${rubles(selectedDetailPrice())}</span>`;
    }, 1400);
  });

  if (cartButton && cartDialog) {
    cartButton.addEventListener('click', () => cartDialog.showModal());
    document.querySelector('.dialog-close')?.addEventListener('click', () => cartDialog.close());
    cartDialog.addEventListener('click', (event) => {
      if (event.target === cartDialog) cartDialog.close();
    });
  }

  const address = document.querySelector('#order-address');
  const orderHint = document.querySelector('.order-hint');
  const modeCopy = {
    delivery: {
      placeholder: 'Укажите адрес доставки',
      hint: 'Подскажем время и доступные варианты после выбора адреса'
    },
    pickup: {
      placeholder: 'Выберите пиццерию для самовывоза',
      hint: 'Подготовим заказ к выбранному времени'
    }
  };

  document.querySelectorAll('.mode-button').forEach((button) => {
    button.addEventListener('click', () => {
      const mode = button.dataset.mode;
      document.querySelectorAll('.mode-button').forEach((option) => {
        const selected = option === button;
        option.classList.toggle('is-active', selected);
        option.setAttribute('aria-pressed', String(selected));
      });
      if (address) address.placeholder = modeCopy[mode].placeholder;
      if (orderHint) orderHint.textContent = modeCopy[mode].hint;
    });
  });

  const categoryLinks = [...document.querySelectorAll('.category-chip')];
  const categoryTargets = ['pizzas', 'combos', 'snacks'].map((id) => document.getElementById(id));
  const setActiveCategory = (target) => {
    categoryLinks.forEach((link, index) => {
      const selected = categoryTargets[index] === target;
      link.classList.toggle('is-selected', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  categoryLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const target = categoryTargets.find((section) => section?.id === link.hash.slice(1));
      if (target) setActiveCategory(target);
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveCategory(visible.target);
    }, { rootMargin: '-24% 0px -58% 0px', threshold: [0, .1, .35] });
    categoryTargets.forEach((target) => target && observer.observe(target));
  }

  document.querySelectorAll('input[name="receive-method"]').forEach((input) => {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      const deliverySelected = input.value === 'delivery';
      if (checkoutDeliveryDetails) checkoutDeliveryDetails.hidden = !deliverySelected;
      if (checkoutPickupDetails) checkoutPickupDetails.hidden = deliverySelected;
      checkoutDeliveryDetails?.querySelectorAll('input').forEach((field) => field.disabled = !deliverySelected);
      checkoutPickupDetails?.querySelectorAll('input').forEach((field) => field.disabled = deliverySelected);
      if (checkoutAddress) checkoutAddress.required = deliverySelected;
      if (checkoutPickup) checkoutPickup.required = !deliverySelected;
    });
  });

  checkoutForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (cart.size === 0 || !checkoutForm.reportValidity()) return;
    if (checkoutStatus) {
      checkoutStatus.hidden = false;
      checkoutStatus.textContent = 'Демо-режим: заказ не отправлен, данные формы не сохранены. Для реального оформления нужно подключить систему заказов и утвердить реквизиты оператора.';
      checkoutStatus.focus();
    }
  });
})();
