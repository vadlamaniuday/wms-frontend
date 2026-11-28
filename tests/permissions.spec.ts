import { expect, test } from '@playwright/test'

import {
  API_BASE_URL,
  apiLogin,
  authHeaders,
  findFreeLocation,
  uniquePallet,
} from './support/api'
import { loginThroughUi } from './support/ui'

test('auditor is read-only and cannot reach user administration', async ({
  page,
  request,
}) => {
  await loginThroughUi(page, 'auditor')

  await expect(page.getByRole('button', { name: /Load pallet/ })).toHaveCount(0)

  const occupiedCell = page
    .getByRole('button', { name: /Occupied/ })
    .first()
  await occupiedCell.click()
  const drawer = page.getByRole('dialog', {
    name: /Location .* details/,
  })
  await expect(drawer).toBeVisible()
  await expect(
    drawer.getByRole('button', { name: /Unload pallet/ }),
  ).toHaveCount(0)

  await page.goto('/users')
  await expect(page.getByText('Access denied')).toBeVisible()

  const auditor = await apiLogin(request, 'auditor')
  const free = await findFreeLocation(request, auditor.token)
  const payload = uniquePallet('E2E-FORBIDDEN')
  const response = await request.post(
    `${API_BASE_URL}/api/operations/load/`,
    {
      headers: authHeaders(auditor.token),
      data: {
        ...payload,
        destination: free.code,
      },
    },
  )
  expect(response.status()).toBe(403)
})

test('technician cannot open auditor or admin routes', async ({ page }) => {
  await loginThroughUi(page, 'technician')

  await page.goto('/dashboard')
  await expect(page.getByText('Access denied')).toBeVisible()

  await page.goto('/users')
  await expect(page.getByText('Access denied')).toBeVisible()
})

test('auditor can open dashboard and shuttle pages', async ({ page }) => {
  await loginThroughUi(page, 'auditor')

  await page.goto('/dashboard')
  await expect(
    page.getByRole('heading', { name: 'Auditor dashboard' }),
  ).toBeVisible()

  await page.goto('/shuttle')
  await expect(
    page.getByRole('heading', { name: 'Shuttle status' }),
  ).toBeVisible()
  await expect(page.getByText('SHTL-01')).toBeVisible()
})

test('admin can view every section', async ({ page }) => {
  await loginThroughUi(page, 'admin')

  await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Users' })).toBeVisible()

  await page.goto('/users')
  await expect(
    page.getByRole('heading', { name: 'User administration' }),
  ).toBeVisible()
})
