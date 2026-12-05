import Link from 'next/link';
import { auth0 } from '@/lib/auth0';
import { isAuthorizedAdmin } from '@/lib/supabase';

export function AdminAuthGate() {
  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1 style={{ fontSize: '1.6rem', margin: 0 }}>InfinityProp Admin</h1>
        <p className="muted">Single-admin portal. Sign in with your authorized Auth0 admin account to manage listings and confidential records.</p>
        <div style={{ display: 'grid', gap: '.7rem' }}>
          <a className="btn btn-block" href="/auth/login?returnTo=/admin">Admin Login</a>
        </div>
        <p className="small muted" style={{ margin: 0, textAlign: 'center' }}>
          <Link href="/">Return to public website &rarr;</Link>
        </p>
      </div>
    </div>
  );
}

export function AdminUnauthorizedGate({ email, reason }) {
  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1 style={{ fontSize: '1.5rem', margin: 0, color: 'var(--rose)' }}>Access Restricted</h1>
        <p className="muted" style={{ margin: 0 }}>
          Signed in as <strong>{email}</strong>. {reason}
        </p>
        <div style={{ display: 'grid', gap: '.7rem' }}>
          <a className="btn btn-block" href="/auth/logout">Logout</a>
          <Link className="btn btn-outline btn-block" href="/">Back to public website</Link>
        </div>
      </div>
    </div>
  );
}

export default async function AdminShell({ activePath = '/admin', children }) {
  const session = await auth0.getSession();
  if (!session) return <AdminAuthGate />;

  const user = session.user || {};
  const authCheck = await isAuthorizedAdmin(user.email);
  if (!authCheck.ok) return <AdminUnauthorizedGate email={user.email} reason={authCheck.reason} />;

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link className="admin-logo" href="/admin">InfinityProp <small>admin</small></Link>
        <nav>
          <Link href="/admin" aria-current={activePath === '/admin' ? 'page' : undefined}>Dashboard</Link>
          <Link href="/admin/properties" aria-current={activePath === '/admin/properties' ? 'page' : undefined}>Properties</Link>
          <Link href="/admin/properties/new" aria-current={activePath === '/admin/properties/new' ? 'page' : undefined}>+ Create Property</Link>
          <Link href="/admin/leads" aria-current={activePath === '/admin/leads' ? 'page' : undefined}>Leads</Link>
          <Link href="/" target="_blank" rel="noopener">View public website</Link>
        </nav>
        <div style={{ borderTop: '1px solid rgba(255,255,255,.14)', paddingTop: '.9rem' }}>
          <p style={{ margin: '0 0 .5rem', fontSize: '.86rem' }}>
            <strong style={{ display: 'block', color: '#fff' }}>{user.name || user.email}</strong>
            <span style={{ color: '#9FB5B1', wordBreak: 'break-all' }}>{user.email}</span>
          </p>
          <a className="btn btn-outline btn-sm btn-block" href="/auth/logout" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>Logout</a>
        </div>
      </aside>
      <div className="admin-content">
        <main>{children}</main>
      </div>
    </div>
  );
}
