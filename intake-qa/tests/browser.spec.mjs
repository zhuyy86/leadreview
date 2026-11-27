import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

async function fillSample(page) {
  await page.goto('/');
  await page.getByLabel('Name').fill('Demo lead');
  await page.getByLabel('Email').fill(randomUUID() + '@example.test');
}

test('form creates a CRM record and shows its receipt', async ({ page, request }) => {
  await fillSample(page);
  const response = page.waitForResponse(res => res.url().endsWith('/api/leads'));
  await page.getByRole('button', { name: 'Submit lead' }).click();
  const intake = await response;
  expect(intake.status()).toBe(201);
  const { leadId } = await intake.json();
  await expect(page.getByRole('status')).toContainText(leadId);
  const crm = await (await request.get('/_test/crm')).json();
  expect(crm.leadIds).toContain(leadId);
});

test('retry after a lost confirmation recovers the original CRM record', async ({ page, request }) => {
  await page.setExtraHTTPHeaders({ 'x-demo-crm': 'commit-then-timeout' });
  await fillSample(page);
  const before = await (await request.get('/_test/crm')).json();
  const submit = page.getByRole('button', { name: 'Submit lead' });
  await submit.click();
  await expect(page.getByRole('status')).toContainText('CRM unavailable');
  const afterFailure = await (await request.get('/_test/crm')).json();
  const created = afterFailure.leadIds.filter(id => !before.leadIds.includes(id));
  expect(created).toHaveLength(1);
  await submit.click();
  await expect(page.getByRole('status')).toContainText(created[0]);
  const afterRetry = await (await request.get('/_test/crm')).json();
  expect(afterRetry.leadIds).toEqual(afterFailure.leadIds);
});

test('invalid CRM receipt never shows a success message', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'x-demo-crm': 'bad-receipt' });
  await fillSample(page);
  await page.getByRole('button', { name: 'Submit lead' }).click();
  await expect(page.getByRole('status')).toContainText('invalid receipt');
});
