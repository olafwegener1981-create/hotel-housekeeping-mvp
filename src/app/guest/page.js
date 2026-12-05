'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import HousekeepingPreferences from '@/components/HousekeepingPreferences';

function GuestContent() {
  const searchParams = useSearchParams();
  const room = searchParams.get('room') || '204';
  return <HousekeepingPreferences roomNumber={room} />;
}

export default function GuestPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-600">Lade Zimmeransicht …</div>}>
      <GuestContent />
    </Suspense>
  );
}
