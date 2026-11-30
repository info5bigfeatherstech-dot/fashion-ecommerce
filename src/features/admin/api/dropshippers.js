import { adminGet, adminPatch, adminPost, unwrapAdmin } from './client'

function isRouteMissing(err) {
  return (
    err?.status === 404 ||
    err?.code === 'ROUTE_NOT_FOUND' ||
    String(err?.message || '').includes('Cannot GET') ||
    String(err?.message || '').includes('Cannot POST')
  )
}

export async function fetchAdminDropshipperApplications(params = {}) {
  try {
    const payload = await adminGet('/admin/dropshipper/requests', { params })
    return unwrapAdmin(payload)
  } catch (err) {
    if (isRouteMissing(err)) {
      return { requests: [], routeMissing: true }
    }
    throw err
  }
}

export async function approveDropshipperApplication(id, body = {}) {
  const payload = await adminPost(
    `/admin/dropshipper/requests/${encodeURIComponent(String(id))}/approve`,
    body
  )
  return unwrapAdmin(payload)
}

export async function rejectDropshipperApplication(id, body = {}) {
  const payload = await adminPost(
    `/admin/dropshipper/requests/${encodeURIComponent(String(id))}/reject`,
    body
  )
  return unwrapAdmin(payload)
}

export async function fetchAdminDropshippers(params = {}) {
  try {
    const payload = await adminGet('/admin/dropshipper/accounts', { params })
    return unwrapAdmin(payload)
  } catch (err) {
    if (isRouteMissing(err)) {
      return { accounts: [], routeMissing: true }
    }
    throw err
  }
}

export async function fetchAdminDropshipperSettings() {
  try {
    const payload = await adminGet('/admin/dropshipper/settings')
    return unwrapAdmin(payload)
  } catch (err) {
    if (isRouteMissing(err)) {
      return {
        settings: {
          channel: 'dropship',
          subscriptionAmountInr: 800,
          subscriptionYears: 1,
          registrationOpen: true,
        },
        routeMissing: true,
      }
    }
    throw err
  }
}

export async function updateAdminDropshipperSettings(body) {
  const payload = await adminPatch('/admin/dropshipper/settings', body)
  return unwrapAdmin(payload)
}
