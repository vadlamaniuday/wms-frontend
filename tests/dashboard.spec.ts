import { expect, test } from '@playwright/test'

import { apiGet, apiLogin } from './support/api'
import { loginThroughUi } from './support/ui'

interface Summary {
  occupied: number
  free: number
  storage_locations: number
  utilization_percent: number
}

test('auditor sees live statistics and a seven-day chart', async ({
  page,
  request,
}) => {
  const auditor = await apiLogin(request, 'auditor')
  const summary = await apiGet<Summary>(
    request,
    auditor.token,
    '/api/dashboard/summary/',
  )

  await loginThroughUi(page, 'auditor')
  await page.goto('/dashboard')

  await expect(
    page.getByRole('heading', { name: 'Auditor dashboard' }),
  ).toBeVisible()
  await expect(page.getByText('Occupied locations')).toBeVisible()
  await expect(
    page.getByText(`of ${summary.storage_locations} storage locations`),
  ).toBeVisible()
  await expect(
    page.getByText(`${summary.utilization_percent}%`, { exact: true }).first(),
  ).toBeVisible()
  await expect(page.getByText('Occupancy by row')).toBeVisible()
  await expect(page.getByText('A daily value is the number of storage locations')).toBeVisible()

  await expect(page.locator('.recharts-line')).toHaveCount(2)
  await expect(
    page.locator('.recharts-xAxis .recharts-cartesian-axis-tick'),
  ).toHaveCount(7)
})
