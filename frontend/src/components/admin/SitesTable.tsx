'use client';

import { Globe, MoreVertical, Edit2, Trash2, ExternalLink } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';

import api from '@/services/api';

interface Site {
  id: string;
  name: string;
  domain?: string;
  subdomain?: string;
  logo?: string;
  createdAt: string;
}

export default function SitesTable() {
  const [sites, setSites] = useState<Site[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchSites = async () => {
    try {
      const response = await api.get('/sites');
      setSites(response.data);
    } catch (error) {
      toast.error('فشل جلب قائمة المواقع');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الموقع؟ سيتم حذف جميع البيانات المرتبطة به.')) return;
    
    try {
      await api.delete(`/sites/${id}`);
      toast.success('تم حذف الموقع بنجاح');
      fetchSites();
    } catch (error) {
      toast.error('فشل حذف الموقع');
    }
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">جاري تحميل المواقع...</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-start border-collapse">
        <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider font-bold">
          <tr>
            <th className="px-6 py-4 text-start">الموقع</th>
            <th className="px-6 py-4 text-start">النطاق (Domain)</th>
            <th className="px-6 py-4 text-start">تاريخ الإنشاء</th>
            <th className="px-6 py-4 text-end">الإجراءات</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sites.map((site) => (
            <tr key={site.id} className="hover:bg-muted/30 transition-colors group">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    {site.logo ? (
                      <img src={site.logo} alt={site.name} className="w-full h-full object-contain" />
                    ) : (
                      <Globe size={20} />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{site.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">{site.id.slice(0, 8)}...</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex flex-col gap-1">
                  {site.domain && (
                    <span className="text-sm flex items-center gap-1">
                      {site.domain}
                      <ExternalLink size={12} className="text-muted-foreground" />
                    </span>
                  )}
                  {site.subdomain && (
                    <span className="text-xs text-muted-foreground">
                      {site.subdomain}.nexpress.cloud
                    </span>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {new Date(site.createdAt).toLocaleDateString('ar-EG')}
              </td>
              <td className="px-6 py-4 text-end">
                <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(site.id)}
                    className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button className="p-2 hover:bg-muted text-muted-foreground rounded-lg transition-colors">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {sites.length === 0 && (
        <div className="p-12 text-center">
          <Globe size={40} className="mx-auto text-muted-foreground mb-4 opacity-20" />
          <p className="text-muted-foreground">لا يوجد مواقع حالياً</p>
        </div>
      )}
    </div>
  );
}
