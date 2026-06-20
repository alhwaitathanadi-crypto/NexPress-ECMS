"use client";

import { 
  Shield, 
  Plus, 
  Trash2, 
  Edit2, 
  Search,
  Check
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { Role, Permission } from '@/types/rbac';

export default function RolesPage() {
  const t = useTranslations('Roles');
  const commonT = useTranslations('Common');
  const { user } = useAuth();
  const locale = useLocale();
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal for Create/Edit Role
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissionIds: [] as string[]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rolesRes, permsRes] = await Promise.all([
        api.get('/users/roles'),
        api.get('/users/permissions')
      ]);
      setRoles(rolesRes.data);
      setPermissions(permsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (role: Role | null = null) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        name: role.name,
        description: role.description || '',
        permissionIds: role.permissions.map(p => typeof p === 'string' ? p : p.id)
      });
    } else {
      setEditingRole(null);
      setFormData({
        name: '',
        description: '',
        permissionIds: []
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingRole) {
        await api.patch(`/users/roles/${editingRole.id}`, formData);
      } else {
        await api.post('/users/roles', formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error saving role:', error);
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;
    try {
      await api.delete(`/users/roles/${id}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting role:', error);
    }
  };

  const togglePermission = (permId: string) => {
    setFormData(prev => {
      const isSelected = prev.permissionIds.includes(permId);
      return {
        ...prev,
        permissionIds: isSelected 
          ? prev.permissionIds.filter(id => id !== permId)
          : [...prev.permissionIds, permId]
      };
    });
  };

  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const role = user?.role;
  const roleName = typeof role === 'string' ? role : role?.name;
  if (roleName !== 'ADMIN') return <div className="p-12 text-center text-muted-foreground">{commonT('error')}</div>;

  return (
    <div className={`space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/50">
        <button
          onClick={() => handleOpenModal()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2.5 px-8 rounded-xl text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group"
        >
          <Shield size={18} />
          <span>{t('newRole')}</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder={t('searchHint')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/30 border border-border rounded-[10px] py-[12px] ps-[40px] pe-[16px] focus:outline-none focus:border-primary/50 focus:bg-card transition-all font-bold text-foreground"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-card h-48 rounded-3xl animate-pulse" />
          ))
        ) : filteredRoles.length > 0 ? (
          filteredRoles.map((role) => (
            <div key={role.id} className="bg-card rounded-3xl p-6 border border-border hover:border-primary/50 transition-all group flex flex-col justify-between shadow-[var(--card-shadow)]">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-white">{role.name}</h3>
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {role.description || 'No description provided'}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {role.permissions.slice(0, 5).map(p => {
                    const id = typeof p === 'string' ? p : p.id;
                    const name = typeof p === 'string' ? p : p.name;
                    return (
                      <span key={id} className="px-2 py-0.5 rounded-md bg-muted text-[10px] text-muted-foreground">
                        {name.split('_').pop()}
                      </span>
                    );
                  })}
                  {role.permissions.length > 5 && (
                    <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-white/40">
                      +{role.permissions.length - 5}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5">
                <button 
                  onClick={() => handleOpenModal(role)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-white"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeleteRole(role.id)}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-muted-foreground hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-muted-foreground glass-card rounded-3xl border border-white/5">
            {t('noRoles')}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-card w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-border shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h2 className="text-xl font-bold">{editingRole ? t('editRole') : t('newRole')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-muted-foreground block mb-2">{t('roleName')}</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans"
                    placeholder="e.g. SEO_SPECIALIST"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-muted-foreground block mb-2">{t('roleDesc')}</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 focus:outline-none focus:border-primary/50 transition-all font-sans h-20"
                    placeholder="Brief description of responsibilities..."
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-muted-foreground block mb-4">{t('permissions')}</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {permissions.map((perm) => (
                    <button
                      key={perm.id}
                      type="button"
                      onClick={() => togglePermission(perm.id)}
                      className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left group ${
                        formData.permissionIds.includes(perm.id)
                          ? 'bg-primary/10 border-primary/50 text-white'
                          : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        formData.permissionIds.includes(perm.id)
                          ? 'bg-primary border-primary'
                          : 'border-white/20'
                      }`}>
                        {formData.permissionIds.includes(perm.id) && <Check className="w-3 h-3 text-primary-foreground" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{perm.name}</div>
                        <div className="text-[10px] text-white/40 truncate">{perm.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </form>

            <div className="p-6 border-t border-white/10 bg-white/5 flex gap-3">
              <button
                onClick={handleSubmit}
                className="flex-1 bg-primary text-primary-foreground py-3 rounded-2xl font-bold hover:opacity-90 transition-all"
              >
                {editingRole ? t('saveChanges') : t('createRole')}
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition-all text-white font-bold"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
