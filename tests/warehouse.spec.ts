import { expect, test } from '@playwright/test'

import {
  apiLogin,
  cleanupPallet,
  findFreeLocation,
  getLocations,
  uniquePallet,
} from './support/api'
import { loginThroughUi } from './support/ui'

test('technician loads a pallet into a free location and unloads it', async ({
  page,
  request,
}) => {
  const technician = await apiLogin(request, 'technician')
  const free = await findFreeLocation(request, technician.token)
  const pallet = uniquePallet('E2E-UI')

  try {
    await loginThroughUi(page, 'technician')

    await page.getByRole('button', { name: /Load pallet/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Load pallet' })
    await dialog.getByLabel('Pallet number').fill(pallet.pallet_number)
    await dialog.getByLabel('Barcode').fill(pallet.barcode)
    await dialog.getByLabel('Item name').fill(pallet.item_name)
    await dialog.getByLabel('Quantity').fill(String(pallet.quantity))
    await dialog.getByLabel('Destination location').click()
    await page
      .getByRole('option', { name: `${free.code} — free` })
      .click()
    await dialog.getByRole('button', { name: 'Load pallet' }).click()

    await expect(
      page.getByText(new RegExp(`transferred to ${free.code}`)),
    ).toBeVisible()

    const occupiedCell = page.getByRole('button', {
      name: new RegExp(`^${free.code}, Occupied`),
    })
    await expect(occupiedCell).toBeVisible()
    await expect(occupiedCell).toHaveAttribute(
      'aria-label',
      new RegExp(pallet.pallet_number),
    )

    await occupiedCell.click()
    const drawer = page.getByRole('dialog', {
      name: `Location ${free.code} details`,
    })
    await expect(drawer).toBeVisible()
    await expect(drawer).toContainText(pallet.pallet_number)
    await expect(drawer).toContainText(pallet.barcode)
    await expect(drawer).toContainText(pallet.item_name)

    await drawer.getByRole('button', { name: /Unload pallet/ }).click()
    const confirmation = page.getByRole('dialog', { name: 'Unload pallet?' })
    await expect(confirmation).toContainText('cannot be undone')
    await confirmation
      .getByRole('button', { name: 'Unload pallet' })
      .click()

    await expect(
      page.getByText(/left warehouse stock/),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: new RegExp(`^${free.code}, Free`) }),
    ).toBeVisible()
  } finally {
    await cleanupPallet(
      request,
      technician.token,
      pallet.pallet_number,
    )
  }
})

test('duplicate pallet number is rejected with a field error', async ({
  page,
  request,
}) => {
  const technician = await apiLogin(request, 'technician')
  const data = await getLocations(request, technician.token)
  const occupied = data.locations.find(
    (location) => location.status === 'occupied' && location.pallet,
  )
  if (!occupied?.pallet) {
    throw new Error('The demo warehouse has no occupied location to reuse.')
  }
  const free = await findFreeLocation(request, technician.token)
  const unique = uniquePallet('E2E-DUP')

  await loginThroughUi(page, 'technician')
  await page.getByRole('button', { name: /Load pallet/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Load pallet' })
  await dialog
    .getByLabel('Pallet number')
    .fill(occupied.pallet.pallet_number)
  await dialog.getByLabel('Barcode').fill(unique.barcode)
  await dialog.getByLabel('Item name').fill(unique.item_name)
  await dialog.getByLabel('Quantity').fill('1')
  await dialog.getByLabel('Destination location').click()
  await page.getByRole('option', { name: `${free.code} — free` }).click()
  await dialog.getByRole('button', { name: 'Load pallet' }).click()

  await expect(
    dialog.getByText('A pallet with this number already exists.'),
  ).toBeVisible()
  await expect(dialog).toBeVisible()
})

test('A1 is shown as the transfer point, not a storage location', async ({
  page,
}) => {
  await loginThroughUi(page, 'technician')
  await expect(
    page.getByRole('group', { name: 'Warehouse map' }),
  ).toBeVisible()

  await page.getByRole('button', { name: /^A1,/ }).click()
  const drawer = page.getByRole('dialog', { name: 'Location A1 details' })
  await expect(drawer).toBeVisible()
  await expect(drawer).toContainText('Transfer point A1')
  await expect(
    drawer.getByRole('button', { name: /Unload pallet/ }),
  ).toHaveCount(0)
})

test('a change from another session appears within five seconds', async ({
  browser,
  request,
}) => {
  const admin = await apiLogin(request, 'admin')
  const free = await findFreeLocation(request, admin.token)
  const pallet = uniquePallet('E2E-POLL')

  const technicianContext = await browser.newContext()
  const adminContext = await browser.newContext()
  const technicianPage = await technicianContext.newPage()
  const adminPage = await adminContext.newPage()

  try {
    await loginThroughUi(technicianPage, 'technician')
    await loginThroughUi(adminPage, 'admin')
    await expect(
      technicianPage.getByRole('button', {
        name: new RegExp(`^${free.code}, Free`),
      }),
    ).toBeVisible()

    await adminPage.getByRole('button', { name: /Load pallet/ }).click()
    const dialog = adminPage.getByRole('dialog', { name: 'Load pallet' })
    await dialog.getByLabel('Pallet number').fill(pallet.pallet_number)
    await dialog.getByLabel('Barcode').fill(pallet.barcode)
    await dialog.getByLabel('Item name').fill(pallet.item_name)
    await dialog.getByLabel('Quantity').fill(String(pallet.quantity))
    await dialog.getByLabel('Destination location').click()
    await adminPage
      .getByRole('option', { name: `${free.code} — free` })
      .click()

    const startedAt = Date.now()
    await dialog.getByRole('button', { name: 'Load pallet' }).click()
    await expect(
      technicianPage.getByRole('button', {
        name: new RegExp(`^${free.code}, Occupied`),
      }),
      { timeout: 5_000 },
    ).toBeVisible()
    const elapsed = Date.now() - startedAt
    expect(elapsed).toBeLessThan(5_000)
  } finally {
    await cleanupPallet(request, admin.token, pallet.pallet_number)
    await technicianContext.close()
    await adminContext.close()
  }
})
