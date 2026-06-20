import React from 'react';

import SitesTable from '@/components/admin/SitesTable';

export default function SitesManagementPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">إدارة المواقع (Sites Management)</h1>
          <p className="text-muted-foreground italic">عرض، تعديل، وإدارة جميع المستأجرين (Tenants) في المنصة.</p>
        </div>
        <button className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
          إضافة موقع جديد
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <SitesTable />
      </div>
    </div>
  );
}
