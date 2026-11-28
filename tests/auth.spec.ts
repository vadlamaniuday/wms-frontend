import { expect, test } from '@playwright/test'

import { getCredentials } from './support/env'
import { loginThroughUi } from './support/ui'

test('unauthenticated visitors are redirected to the login page', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await expect(
    page.getByRole('heading', { name: 'Sign in' }),
  ).toBeVisible()
})

test('invalid credentials are rejected with a readable error', async ({
  page,
}) => {
  const { username } = getCredentials('admin')
  await page.goto('/login')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill('definitely-not-the-password')
  await page.getByRole('button', { name: 'Sign in' }).click()

  await expect(page.getByRole('alert')).toContainText(
    /invalid username or password/i,
  )
  await expect(page).toHaveURL(/\/login$/)
})

test('technician navigation only shows permitted pages', async ({ page }) => {
  await loginThroughUi(page, 'technician')

  await expect(page.getByRole('link', { name: 'Warehouse' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Shuttle' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Dashboard' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Users' })).toHaveCount(0)
})
