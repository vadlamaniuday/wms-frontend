import { test, expect } from '@playwright/test'

import { loginThroughUi } from './support/ui'

test.use({ viewport: { width: 375, height: 812 } })

test('mobile layout uses the drawer and does not overflow', async ({ page }) => {
  await loginThroughUi(page, 'technician')

  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^A1,/ })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Warehouse floor' }),
  ).toBeVisible()

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)

  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('link', { name: 'Shuttle' }).click()
  await expect(
    page.getByRole('heading', { name: 'Shuttle status' }),
  ).toBeVisible()
  await expect(page.getByText('SHTL-01')).toBeVisible()

  const shuttleOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(shuttleOverflow).toBeLessThanOrEqual(1)
})
