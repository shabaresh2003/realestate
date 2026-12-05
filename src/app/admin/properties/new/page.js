import AdminShell from '@/components/AdminShell';
import AdminPropertyForm from '@/components/AdminPropertyForm';
import { getDistinctLocations } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function NewPropertyPage() {
  const locs = await getDistinctLocations();
  return (
    <AdminShell activePath="/admin/properties/new">
      <AdminPropertyForm locs={locs} />
    </AdminShell>
  );
}
