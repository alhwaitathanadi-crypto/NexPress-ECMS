import React from 'react';

import BrandingSettingsForm from '@/components/settings/BrandingSettingsForm';

export default function BrandingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">الهوية البصرية (Branding)</h1>
        <p className="text-muted-foreground">قم بتخصيص مظهر لوحة التحكم والموقع الخاص بك.</p>
      </div>

      <div className="max-w-4xl">
        <BrandingSettingsForm />
      </div>
    </div>
  );
}
