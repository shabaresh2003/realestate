import AdminShell from '@/components/AdminShell';
import AdminLeadsClient from '@/components/AdminLeadsClient';
import { getAdminLeads } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage() {
  const leads = await getAdminLeads();
  return (
    <AdminShell activePath="/admin/leads">
      <h1 style={{ fontSize: '1.7rem' }}>Leads</h1>
      {leads.length ? (
        <AdminLeadsClient leads={leads} />
      ) : (
        <div className="panel"><p className="muted" style={{ margin: 0 }}>No leads captured yet. Enquiries from property pages and the chatbot appear here.</p></div>
      )}
    </AdminShell>
  );
}
