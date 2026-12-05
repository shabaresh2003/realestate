import Link from 'next/link';
import AdminShell, { AdminAuthGate, AdminUnauthorizedGate } from '@/components/AdminShell';
import AdminSeedPanel from '@/components/AdminSeedPanel';
import { auth0 } from '@/lib/auth0';
import { getAdminDashboardStats, isAuthorizedAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await auth0.getSession();
  if (!session) return <AdminAuthGate />;

  const authCheck = await isAuthorizedAdmin(session.user?.email);
  if (!authCheck.ok) return <AdminUnauthorizedGate email={session.user?.email} reason={authCheck.reason} />;

  const stats = await getAdminDashboardStats();

  return (
    <AdminShell activePath="/admin">
      <div className="row-between" style={{ marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '.2rem' }}>Dashboard</h1>
          <p className="muted" style={{ margin: 0 }}>Logged in as sole admin: <strong>{session.user.email}</strong></p>
        </div>
        <Link className="btn btn-sm" href="/admin/properties/new">+ Create Property</Link>
      </div>

      <AdminSeedPanel schemaOk={stats.schemaOk} schemaError={stats.schemaError} propsCount={stats.propsCount} />

      <div className="stats">
        <Link className="stat" href="/admin/properties?state=published"><b>{stats.published}</b><span>Live properties</span></Link>
        <Link className="stat" href="/admin/properties?state=draft"><b>{stats.drafts}</b><span>Drafts</span></Link>
        <div className="stat"><b>{stats.sold}</b><span>Sold</span></div>
        <Link className="stat" href="/admin/leads"><b>{stats.freshLeads}</b><span>New leads</span></Link>
        <div className="stat"><b>{stats.leadsCount}</b><span>Total leads</span></div>
      </div>

      <div className="panel">
        <h2 style={{ fontSize: '1.1rem' }}>Auth0 Admin Session Profile</h2>
        <pre style={{ background: 'var(--mist)', padding: '.9rem', borderRadius: 8, overflow: 'auto', fontSize: '.82rem', margin: 0 }}>
          {JSON.stringify(session.user, null, 2)}
        </pre>
      </div>
    </AdminShell>
  );
}
