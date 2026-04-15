import { redirect } from 'next/navigation';

// Collections moved into Settings → Payments tab
export default function CollectionsPage() {
  redirect('/settings');
}

