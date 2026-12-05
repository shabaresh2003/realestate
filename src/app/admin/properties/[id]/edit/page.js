import { notFound } from 'next/navigation';
import AdminShell from '@/components/AdminShell';
import AdminPropertyForm from '@/components/AdminPropertyForm';
import { getAdminPropertyById, getDistinctLocations } from '@/lib/supabase';
import { auth0 } from '@/lib/auth0';

export const dynamic = 'force-dynamic';

export default async function EditPropertyPage({ params }) {
  const session = await auth0.getSession();
  if (!session) return <AdminShell activePath="/admin/properties" />;

  const { id } = await params;
  const [property, locs] = await Promise.all([getAdminPropertyById(Number(id)), getDistinctLocations()]);
  if (!property) notFound();

  return (
    <AdminShell activePath="/admin/properties">
      <AdminPropertyForm property={property} locs={locs} />
    </AdminShell>
  );
}
