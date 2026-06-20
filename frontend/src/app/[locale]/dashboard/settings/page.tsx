"use client";

import { useEffect } from 'react';

import { useRouter } from '@/i18n/navigation';

export default function SettingsRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/settings/profile');
  }, [router]);

  return null;
}
