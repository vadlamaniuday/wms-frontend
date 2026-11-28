import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

import { getCredentials } from './env'
import type { DemoRole } from './env'

export async function loginThroughUi(
  page: Page,
  role: DemoRole,
): Promise<void> {
  const { username, password } = getCredentials(role)
  await page.goto('/login')
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(
    page.getByRole('heading', { name: 'Warehouse floor' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: /^A1,/ })).toBeVisible()
}
