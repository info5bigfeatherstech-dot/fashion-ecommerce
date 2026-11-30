import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  AdminEmpty,
  AdminError,
  AdminLoading,
  AdminPageHeader,
  AdminStatRow,
  AdminTable,
  extractListPayload,
} from '@/features/admin/components/AdminUi'
import {
  approveDropshipperApplication,
  fetchAdminDropshipperApplications,
  fetchAdminDropshippers,
  fetchAdminDropshipperSettings,
  rejectDropshipperApplication,
  updateAdminDropshipperSettings,
} from '@/features/admin/api/dropshippers'

const APP_STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending Review' },
  { id: 'approved', label: 'Approved / OTP' },
  { id: 'active', label: 'Active' },
  { id: 'pending_payment', label: 'Pending Payment' },
  { id: 'rejected', label: 'Rejected' },
]

function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function normalizeStatus(status) {
  return String(status || 'pending').toLowerCase()
}

function matchesAppFilter(rawStatus, filterId) {
  if (filterId === 'all') return true
  const s = normalizeStatus(rawStatus)
  if (filterId === 'pending') {
    return s === 'pending' || s === 'pending_admin' || s === 'under_review' || s === 'submitted'
  }
  if (filterId === 'approved') {
    return s === 'approved' || s === 'pending_otp'
  }
  return s === filterId
}

function StatusBadge({ status }) {
  const s = normalizeStatus(status)
  const palette = {
    pending: { bg: '#FEF3C7', color: '#92400E', label: 'Pending Review' },
    pending_admin: { bg: '#FEF3C7', color: '#92400E', label: 'Pending Review' },
    pending_payment: { bg: '#F3F4F6', color: '#4B5563', label: 'Pending Payment' },
    pending_otp: { bg: '#DBEAFE', color: '#1E40AF', label: 'Approved · OTP Pending' },
    approved: { bg: '#DBEAFE', color: '#1E40AF', label: 'Approved' },
    active: { bg: '#DCFCE7', color: '#166534', label: 'Active' },
    rejected: { bg: '#FEE2E2', color: '#991B1B', label: 'Rejected' },
    expired: { bg: '#FEF3C7', color: '#92400E', label: 'Expired' },
    suspended: { bg: '#F3F4F6', color: '#374151', label: 'Suspended' },
  }
  const style = palette[s] || { bg: '#F3F4F6', color: '#374151', label: status || 'Unknown' }
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 10px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: style.bg,
        color: style.color,
      }}
    >
      {style.label}
    </span>
  )
}

function ApplicationDetailModal({
  application,
  onClose,
  onApprove,
  onReject,
  busy,
}) {
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectInput, setShowRejectInput] = useState(false)

  if (!application) return null
  const appId = application._id || application.id || application.requestId
  const status = normalizeStatus(application.status)
  const canReview =
    status === 'pending' ||
    status === 'pending_admin' ||
    status === 'under_review' ||
    status === 'submitted'

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(20, 18, 15, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '14px',
          maxWidth: '720px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '24px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.18)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #EDE7DD' }}>
          <div>
            <p className="heading-sm text-accent">DROPSHIPPER APPLICATION</p>
            <h2 style={{ fontSize: '20px', fontWeight: 700, marginTop: '4px' }}>
              {application.fullName || 'Applicant'}
            </h2>
            <p className="body-sm text-muted">Request ID: {appId}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <StatusBadge status={application.status} />
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
          <div>
            <p className="body-sm text-muted">Email</p>
            <p style={{ fontWeight: 600 }}>{application.email || '—'}</p>
          </div>
          <div>
            <p className="body-sm text-muted">Mobile / WhatsApp</p>
            <p style={{ fontWeight: 600 }}>
              {application.phone || '—'} / {application.whatsappNumber || '—'}
            </p>
          </div>
          <div>
            <p className="body-sm text-muted">Business / Brand Name</p>
            <p style={{ fontWeight: 600 }}>{application.businessName || '—'}</p>
          </div>
          <div>
            <p className="body-sm text-muted">Target Category</p>
            <p style={{ fontWeight: 600 }}>{application.productCategory || '—'}</p>
          </div>
          <div>
            <p className="body-sm text-muted">Est. Monthly Purchase</p>
            <p style={{ fontWeight: 600 }}>
              {application.monthlyEstimatedPurchase ? `₹${Number(application.monthlyEstimatedPurchase).toLocaleString('en-IN')}` : '—'}
            </p>
          </div>
          <div>
            <p className="body-sm text-muted">Selling From → Zone</p>
            <p style={{ fontWeight: 600 }}>
              {application.sellingPlaceFrom || '—'} → {application.sellingZoneCity || '—'}
            </p>
          </div>
          <div>
            <p className="body-sm text-muted">Physical Shop</p>
            <p style={{ fontWeight: 600 }}>{application.haveShop ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <p className="body-sm text-muted">Payment Status</p>
            <p style={{ fontWeight: 600 }}>
              {application.paymentStatus || application.razorpayPaymentId || '—'}
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '12px', marginBottom: '20px', padding: '14px', borderRadius: '10px', backgroundColor: '#FAF7F2', border: '1px solid #EDE7DD' }}>
          <div>
            <p className="body-sm text-muted">Permanent Address</p>
            <p>{application.permanentAddress || '—'}</p>
          </div>
          <div>
            <p className="body-sm text-muted">Business Address</p>
            <p>{application.businessAddress || '—'}</p>
          </div>
          <div>
            <p className="body-sm text-muted">Delivery Address</p>
            <p>{application.deliveryAddress || '—'}</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          {application.idProofUrl && (
            <a
              href={application.idProofUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn--ghost btn--sm"
              style={{ border: '1px solid #DDD7CC' }}
            >
              <ExternalLink size={14} /> View ID Proof
            </a>
          )}
          {application.businessAddressProofUrl && (
            <a
              href={application.businessAddressProofUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn--ghost btn--sm"
              style={{ border: '1px solid #DDD7CC' }}
            >
              <ExternalLink size={14} /> View Business Address Proof
            </a>
          )}
        </div>

        {showRejectInput && canReview && (
          <div style={{ marginBottom: '16px' }}>
            <label className="body-sm" style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
              Rejection Reason (optional)
            </label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Blurry ID proof or incomplete address"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '12px', borderTop: '1px solid #EDE7DD' }}>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClose} disabled={busy}>
            Close
          </button>
          {canReview && !showRejectInput && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              style={{ color: '#C1443D', border: '1px solid #FCA5A5' }}
              onClick={() => setShowRejectInput(true)}
              disabled={busy}
            >
              <XCircle size={14} /> Reject
            </button>
          )}
          {canReview && showRejectInput && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              style={{ backgroundColor: '#C1443D', borderColor: '#C1443D' }}
              onClick={() => onReject(appId, rejectReason)}
              disabled={busy}
            >
              Confirm Reject
            </button>
          )}
          {canReview && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => onApprove(appId)}
              disabled={busy}
            >
              <CheckCircle2 size={14} /> Approve Application
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AdminDropshippersPage() {
  const [activeTab, setActiveTab] = useState('applications')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [applications, setApplications] = useState([])
  const [partners, setPartners] = useState([])
  const [settings, setSettings] = useState({
    subscriptionAmountInr: 800,
    subscriptionYears: 1,
    registrationOpen: true,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [routeMissing, setRouteMissing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [selectedApp, setSelectedApp] = useState(null)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [appsRes, partnersRes, settingsRes] = await Promise.all([
        fetchAdminDropshipperApplications({ limit: 100 }),
        fetchAdminDropshippers({ limit: 100 }),
        fetchAdminDropshipperSettings(),
      ])

      const missing = Boolean(appsRes?.routeMissing || partnersRes?.routeMissing || settingsRes?.routeMissing)
      setRouteMissing(missing)

      const appsExtracted = extractListPayload(appsRes, ['requests', 'applications', 'items', 'data'])
      const partnersExtracted = extractListPayload(partnersRes, ['accounts', 'dropshippers', 'partners', 'users', 'items', 'data'])
      setApplications(Array.isArray(appsExtracted?.items) ? appsExtracted.items : [])
      setPartners(Array.isArray(partnersExtracted?.items) ? partnersExtracted.items : [])
      if (settingsRes?.settings) {
        setSettings({
          subscriptionAmountInr: settingsRes.settings.subscriptionAmountInr ?? 800,
          subscriptionYears: settingsRes.settings.subscriptionYears ?? 1,
          registrationOpen: settingsRes.settings.registrationOpen !== false,
        })
      }
    } catch (err) {
      setError(err?.message || 'Failed to load dropshipper data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase()
    return applications.filter((app) => {
      if (!matchesAppFilter(app.status, statusFilter)) return false
      if (!q) return true
      return [app.fullName, app.email, app.phone, app.businessName, app._id, app.id, app.requestId]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    })
  }, [applications, search, statusFilter])

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase()
    return partners.filter((p) => {
      if (!q) return true
      return [p.fullName, p.name, p.email, p.phone, p.businessName, p._id, p.id]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    })
  }, [partners, search])

  const stats = useMemo(() => {
    const pendingCount = applications.filter((a) => matchesAppFilter(a.status, 'pending')).length
    const activeCount = partners.filter((p) => normalizeStatus(p.status) === 'active').length
    return [
      { label: 'Total Applications', value: applications.length },
      { label: 'Pending KYC Review', value: pendingCount },
      { label: 'Active Partners', value: activeCount },
      { label: 'Annual Fee', value: `₹${Number(settings.subscriptionAmountInr || 800).toLocaleString('en-IN')}` },
    ]
  }, [applications, partners, settings.subscriptionAmountInr])

  const handleApprove = async (id) => {
    setBusy(true)
    try {
      await approveDropshipperApplication(id)
      toast.success('Application approved. Activation details sent to partner.')
      setSelectedApp(null)
      await loadAll()
    } catch (err) {
      toast.error(err?.message || 'Failed to approve application')
    } finally {
      setBusy(false)
    }
  }

  const handleReject = async (id, reason) => {
    setBusy(true)
    try {
      await rejectDropshipperApplication(id, { reason })
      toast.success('Application rejected.')
      setSelectedApp(null)
      await loadAll()
    } catch (err) {
      toast.error(err?.message || 'Failed to reject application')
    } finally {
      setBusy(false)
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await updateAdminDropshipperSettings({
        subscriptionAmountInr: Number(settings.subscriptionAmountInr),
        subscriptionYears: Number(settings.subscriptionYears),
        registrationOpen: Boolean(settings.registrationOpen),
      })
      toast.success('Dropshipper subscription settings saved.')
      await loadAll()
    } catch (err) {
      toast.error(err?.message || 'Failed to save settings')
    } finally {
      setBusy(false)
    }
  }

  const appColumns = [
    {
      key: 'fullName',
      label: 'Applicant',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.fullName || '—'}</div>
          <div className="body-sm text-muted">{row.businessName || row.email || '—'}</div>
        </div>
      ),
    },
    {
      key: 'contact',
      label: 'Contact',
      render: (row) => (
        <div>
          <div>{row.phone || '—'}</div>
          <div className="body-sm text-muted">{row.email || '—'}</div>
        </div>
      ),
    },
    {
      key: 'productCategory',
      label: 'Category & Zone',
      render: (row) => (
        <div>
          <div>{row.productCategory || '—'}</div>
          <div className="body-sm text-muted">{row.sellingZoneCity || '—'}</div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      label: 'Applied',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setSelectedApp(row)}
        >
          <Eye size={14} /> Review
        </button>
      ),
    },
  ]

  const partnerColumns = [
    {
      key: 'fullName',
      label: 'Partner',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.fullName || row.name || '—'}</div>
          <div className="body-sm text-muted">{row.businessName || '—'}</div>
        </div>
      ),
    },
    {
      key: 'contact',
      label: 'Contact',
      render: (row) => (
        <div>
          <div>{row.phone || '—'}</div>
          <div className="body-sm text-muted">{row.email || '—'}</div>
        </div>
      ),
    },
    {
      key: 'subscriptionExpiresAt',
      label: 'Plan Expires',
      render: (row) => formatDate(row.subscriptionExpiresAt || row.expiresAt),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status || 'active'} />,
    },
  ]

  return (
    <div className="admin-page">
      <AdminPageHeader eyebrow="PARTNER NETWORK" title="Dropshippers">
        <button type="button" className="btn btn--ghost btn--sm" onClick={loadAll} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
      </AdminPageHeader>

      {routeMissing && (
        <div
          style={{
            marginBottom: '16px',
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: '#FEF3C7',
            border: '1px solid #FCD34D',
            color: '#92400E',
            fontSize: '13px',
          }}
        >
          Backend routes for <code>/api/admin/dropshipper/*</code> returned 404. Ensure the backend server on port 8081 is running the latest code with dropshipper routes mounted.
        </div>
      )}

      <AdminStatRow stats={stats} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '18px 0', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn--sm ${activeTab === 'applications' ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => setActiveTab('applications')}
          >
            <Clock size={14} /> Applications ({applications.length})
          </button>
          <button
            type="button"
            className={`btn btn--sm ${activeTab === 'partners' ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => setActiveTab('partners')}
          >
            <Users size={14} /> Active Partners ({partners.length})
          </button>
          <button
            type="button"
            className={`btn btn--sm ${activeTab === 'settings' ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings2 size={14} /> Subscription Settings
          </button>
        </div>

        {activeTab !== 'settings' && (
          <div style={{ position: 'relative', minWidth: '240px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#78716C' }} />
            <input
              type="search"
              className="input"
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '32px', width: '100%' }}
            />
          </div>
        )}
      </div>

      {loading ? (
        <AdminLoading label="Loading dropshippers…" />
      ) : error ? (
        <AdminError message={error} onRetry={loadAll} />
      ) : activeTab === 'applications' ? (
        <div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
            {APP_STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn--sm ${statusFilter === f.id ? 'btn--primary' : 'btn--ghost'}`}
                onClick={() => setStatusFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          {filteredApplications.length === 0 ? (
            <AdminEmpty message="No dropshipper applications found." />
          ) : (
            <AdminTable
              columns={appColumns}
              rows={filteredApplications}
              getRowKey={(row, idx) => row._id || row.id || row.requestId || idx}
            />
          )}
        </div>
      ) : activeTab === 'partners' ? (
        filteredPartners.length === 0 ? (
          <AdminEmpty message="No active dropshipper partners yet." />
        ) : (
          <AdminTable
            columns={partnerColumns}
            rows={filteredPartners}
            getRowKey={(row, idx) => row._id || row.id || idx}
          />
        )
      ) : (
        <form
          onSubmit={handleSaveSettings}
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #EDE7DD',
            borderRadius: '14px',
            padding: '24px',
            maxWidth: '520px',
            display: 'grid',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '12px', borderBottom: '1px solid #EDE7DD' }}>
            <ShieldCheck size={18} style={{ color: '#D1A743' }} />
            <h2 style={{ fontSize: '16px', fontWeight: 700 }}>Partner Subscription Settings</h2>
          </div>

          <div>
            <label className="body-sm" style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
              Annual Subscription Fee (INR)
            </label>
            <input
              type="number"
              min="0"
              className="input"
              value={settings.subscriptionAmountInr}
              onChange={(e) => setSettings((prev) => ({ ...prev, subscriptionAmountInr: e.target.value }))}
              style={{ width: '100%' }}
              required
            />
          </div>

          <div>
            <label className="body-sm" style={{ display: 'block', fontWeight: 600, marginBottom: '6px' }}>
              Subscription Duration (Years)
            </label>
            <input
              type="number"
              min="1"
              className="input"
              value={settings.subscriptionYears}
              onChange={(e) => setSettings((prev) => ({ ...prev, subscriptionYears: e.target.value }))}
              style={{ width: '100%' }}
              required
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={settings.registrationOpen}
              onChange={(e) => setSettings((prev) => ({ ...prev, registrationOpen: e.target.checked }))}
            />
            <span style={{ fontSize: '14px', fontWeight: 600 }}>Registration Open for New Partners</span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '8px' }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              Save Settings
            </button>
          </div>
        </form>
      )}

      <ApplicationDetailModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        busy={busy}
      />
    </div>
  )
}
