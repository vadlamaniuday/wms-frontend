import { expect, test } from '@playwright/test'

import { API_BASE_URL, apiGet, apiLogin, authHeaders } from './support/api'
import { loginThroughUi } from './support/ui'

interface ApiUser {
  id: number
  username: string
  is_active: boolean
}

test('admin creates and deactivates a user through the UI', async ({
  page,
  request,
}) => {
  const admin = await apiLogin(request, 'admin')
  const username = `e2e_user_${Date.now()}`

  try {
    await loginThroughUi(page, 'admin')
    await page.goto('/users')

    await page.getByRole('button', { name: /Create user/ }).click()
    const createDialog = page.getByRole('dialog', { name: 'Create user' })
    await createDialog.getByLabel('Username').fill(username)
    await createDialog.getByLabel('Password').fill('E2eUserPass-2026!')
    await createDialog.getByLabel('Role').click()
    await page.getByRole('option', { name: 'Technician' }).click()
    await createDialog.getByRole('button', { name: 'Create user' }).click()

    await expect(
      page.getByText(
        `User ${username} was created with the technician role.`,
      ),
    ).toBeVisible()

    const row = page.getByRole('row', { name: new RegExp(username) })
    await expect(row).toBeVisible()
    await expect(row).toContainText('Technician')
    await expect(row).toContainText('Active')

    await page
      .getByRole('button', { name: `Actions for ${username}` })
      .click()
    await page.getByRole('menuitem', { name: 'Deactivate access' }).click()

    const confirmDialog = page.getByRole('dialog', {
      name: 'Deactivate access?',
    })
    await expect(confirmDialog).toContainText('will no longer be able to sign in')
    await confirmDialog
      .getByRole('button', { name: 'Deactivate user' })
      .click()

    await expect(page.getByText(`${username} was deactivated.`)).toBeVisible()
    await expect(row).toContainText('Inactive')
  } finally {
    // Keep repeated local runs tidy: ensure the test account is inactive.
    const users = await apiGet<ApiUser[]>(request, admin.token, '/api/users/')
    const created = users.find((user) => user.username === username)
    if (created?.is_active) {
      await request.patch(`${API_BASE_URL}/api/users/${created.id}/`, {
        headers: authHeaders(admin.token),
        data: { is_active: false },
      })
    }
  }
})
