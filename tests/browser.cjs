const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4173'

async function verify(browser, width, colorScheme) {
  const context = await browser.newContext({
    viewport: { width, height: width <= 390 ? 844 : 900 },
    hasTouch: width <= 390,
    colorScheme,
    permissions: ['clipboard-read', 'clipboard-write']
  })
  try {
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    async function visit(path) {
      const response = await page.goto(base + path)
      assert.equal(response.status(), 200, path)
      await page.waitForFunction(() => {
        const app = document.querySelector('#__nuxt')?.__vue_app__
        return app && !app.config.globalProperties.$nuxt?.isHydrating
      })
    }
    await visit('/')
    assert.equal(await page.locator('html').getAttribute('lang'), 'ru')
    assert.ok(await page.title())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    const header = page.getByRole('region', { name: 'Панель редактора', exact: true })
    for (const name of ['Добавить', 'Исходный код на GitHub', /Переключить.*тему/]) {
      const control = header.getByRole(name === 'Исходный код на GitHub' ? 'link' : 'button', { name })
      assert.ok(await control.evaluate(element => {
        const rect = element.getBoundingClientRect()
        const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
        return rect.left >= 0 && rect.right <= innerWidth && element.contains(hit)
      }), String(name))
    }
    await page.keyboard.press('Tab')
    assert.ok(await page.evaluate(() => document.activeElement !== document.body))
    const editor = page.getByRole('textbox', { name: 'Текст документа', exact: true })
    if (width === 1440) {
      const heading = editor.locator(':scope > h1').first()
      const original = await heading.innerText()
      await editor.press('Control+Home')
      await page.keyboard.press('Shift+F10')
      await page.getByRole('menuitem', { name: 'Дублировать' }).waitFor()
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Текст документа')

      await page.keyboard.insertText('X')
      assert.equal(await heading.innerText(), 'X' + original)
      await page.keyboard.press('Control+z')
      assert.equal(await heading.innerText(), original)

      await editor.press('Control+End')
      await page.keyboard.press('Enter')
      await page.keyboard.insertText('Проверка копирования')
      await page.keyboard.press('Shift+F10')
      const copy = page.getByRole('menuitem', { name: 'Скопировать', exact: true })
      await copy.press('Enter')
      await copy.waitFor({ state: 'hidden' })
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Текст документа')
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'Проверка копирования')
      await page.keyboard.press('Control+z')
      await editor.press('Control+Home')

      const actions = page.getByRole('button', { name: 'Действия с блоком', exact: true })
      for (const [selector, key] of [['h1', 'Enter'], ['p', 'Space']]) {
        await editor.locator(':scope > ' + selector).first().hover()
        await actions.press(key)
        const duplicate = page.getByRole('menuitem', { name: 'Дублировать' })
        await duplicate.waitFor()
        await page.getByRole('menu').getByText(selector === 'h1' ? 'Heading' : 'Paragraph', { exact: true }).waitFor()
        await page.keyboard.press('Escape')
        await duplicate.waitFor({ state: 'hidden' })
        await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Действия с блоком')
      }
    }

    const taskName = 'Проверить реквизиты'
    const task = editor.getByRole('checkbox', { name: taskName, exact: true })
    await task.press('Space')
    const checkedTask = editor.getByRole('checkbox', { name: taskName, exact: true, checked: true })
    await checkedTask.waitFor()
    await page.reload()
    await checkedTask.waitFor()

    await editor.locator('p').first().evaluate(el => {
      el.closest('[contenteditable]').focus()
      const range = document.createRange()
      range.selectNodeContents(el)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
    })
    const link = page.getByRole('button', { name: 'Ссылка', exact: true })
    await link.waitFor()
    for (const name of ['Полужирный', 'Курсив', 'Ссылка', 'Изображение']) {
      const button = page.getByRole('button', { name, exact: true }).last()
      await page.waitForFunction(el => {
        const box = el.getBoundingClientRect()
        return box.top >= document.querySelector('section[aria-label="Панель редактора"]').getBoundingClientRect().bottom
          && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth
          && el.contains(document.elementFromPoint(box.left + box.width / 2, box.top + 2))
      }, await button.elementHandle())
    }
    for (const [key, name] of [['b', 'Полужирный'], ['i', 'Курсив']]) {
      await page.keyboard.press('Control+' + key)
      await page.getByRole('button', { name, exact: true, pressed: true }).waitFor()
    }
    await link.click()
    const address = page.getByLabel('Адрес ссылки', { exact: true })
    await address.fill('https://example.org/docs')
    await address.press('Enter')
    const addedLink = editor.locator('a[href="https://example.org/docs"]')
    await addedLink.waitFor()
    await page.reload()
    await addedLink.waitFor()
    await addedLink.evaluate(el => {
      el.closest('[contenteditable]').focus()
      const range = document.createRange()
      range.selectNodeContents(el)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
    })
    await page.getByRole('button', { name: 'Ссылка', exact: true, pressed: true }).click()
    await page.getByTitle('Удалить ссылку', { exact: true }).click()
    await addedLink.waitFor({ state: 'detached' })
    await address.waitFor({ state: 'hidden' })
    await page.reload()
    await checkedTask.waitFor()
    assert.equal(await addedLink.count(), 0)
    if (width <= 390) {
      await editor.getByText('Поставьте курсор', { exact: false }).first().tap()
    } else {
      await editor.click()
    }
    await page.keyboard.press('Control+End')
    await page.keyboard.press('Enter')
    await page.keyboard.insertText('Новая строка протокола')
    await editor.getByText('Новая строка протокола', { exact: false }).first().waitFor()
    const tableCount = await editor.locator('table').count()
    await page.keyboard.press('Enter')
    await page.keyboard.type('/')
    await page.waitForFunction(() => {
      const icon = document.querySelector('[class*="editor-header-2"]')
      if (!icon) return false
      const style = getComputedStyle(icon)
      return icon.getBoundingClientRect().width > 0 && (style.maskImage !== 'none' || style.backgroundImage !== 'none')
    })
    await page.getByText('Таблица', { exact: true }).last().click()
    assert.equal(await editor.locator('table').count(), tableCount + 1)

    await page.getByRole('button', { name: 'Добавить', exact: true }).first().click()
    const [uploaded] = await Promise.all([
      page.waitForResponse(response => response.url().endsWith('/api/upload') && response.request().method() === 'POST'),
      page.locator('input[type=file]').last().setInputFiles(require('node:path').join(__dirname, '../public/placeholder.jpeg'))
    ])
    assert.equal(uploaded.status(), 200)
    const image = editor.locator('img[src^="/images/"]').last()
    await image.waitFor()
    await image.evaluate(element => element.decode())
    await page.getByRole('status').filter({ hasText: 'Черновик сохранён в этом браузере' }).waitFor()
    await page.reload()
    await editor.getByText('Новая строка протокола', { exact: false }).first().waitFor()
    assert.equal(await editor.locator('table').count(), tableCount + 1)
    await editor.locator('img[src^="/images/"]').last().waitFor()
    await page.evaluate(() => localStorage.setItem('b24-editor:personal-draft:v1', ''))
    await visit('/')
    await editor.focus()
    assert.equal((await editor.innerText()).trim(), '')
    await page.keyboard.insertText('Проверка отмены')
    assert.equal((await editor.innerText()).trim(), 'Проверка отмены')
    await page.keyboard.press('Control+z')
    assert.equal((await editor.innerText()).trim(), '')
    await page.keyboard.press('Control+z')
    assert.equal((await editor.innerText()).trim(), '')
    assert.deepEqual(errors, [])
    console.log('PASS', width, colorScheme)
  } finally {
    await context.close()
  }
}

async function verifyMissingPage(browser, colorScheme) {
  const page = await browser.newPage({ colorScheme })
  try {
    const response = await page.goto(base + '/audit-missing-route')
    assert.equal(response.status(), 404)
    await page.getByRole('heading', { name: 'Страница не найдена', exact: true }).waitFor()
    await page.locator('html.' + colorScheme).waitFor()

    const preference = colorScheme === 'light' ? 'dark' : 'light'
    await page.evaluate(theme => localStorage.setItem('b24-editor-color-mode', theme), preference)
    assert.equal((await page.reload()).status(), 404)
    await page.locator('html.' + preference).waitFor()
    await page.getByRole('link', { name: 'На главную', exact: true }).click()
    await page.waitForURL(base + '/')
    await page.locator('html.' + preference).waitFor()
  } finally {
    await page.close()
  }
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    for (const theme of ['light', 'dark']) await verifyMissingPage(browser, theme)
    for (const width of [320, 390, 1440]) {
      for (const theme of ['light', 'dark']) await verify(browser, width, theme)
    }
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
