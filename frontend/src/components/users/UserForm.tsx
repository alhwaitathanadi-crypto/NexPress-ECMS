"use client";

import { X, Loader2, Shield, Mail, User as UserIcon, Lock } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState, useCallback } from 'react';

import api from '@/services/api';
import { Role, User } from '@/types/rbac';

interface UserFormProps {
  user?: User;
  onClose: () => void;
  onSuccess: () => void;
}

export default function UserForm({ user, onClose, onSuccess }: UserFormProps) {
  const t = useTranslations('UserForm');
  const locale = useLocale();
  const [roles, setRoles] = useState<Role[]>([]);
  const [formData, setFormData] = useState({
    email: user?.email || '',
    fullName: user?.fullName || '',
    password: '',
    roleId: user?.roleId || '',
  });
  const [loading, setLoading] = useState(false);

  const fetchRoles = useCallback(async () => {
    try {
      const response = await api.get('/users/roles');
      setRoles(response.data);
      if (!user && response.data.length > 0) {
        setFormData(prev => ({ ...prev, roleId: response.data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    }
  }, [user]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (user) {
        // Update existing user
        const { password, ...updateData } = formData;
        const finalData = password ? formData : updateData;
        await api.patch(`/users/${user.id}`, finalData);
      } else {
        // Create new user
        if (!formData.password) {
          setError(t('errors.passwordRequired'));
          setLoading(false);
          return;
        }
        await api.post('/users', formData);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(message || t('errors.general'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 glass-overlay animate-in fade-in duration-300">
      <div className="glass-card w-full max-w-lg rounded-3xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className={`p-6 border-b border-white/10 flex justify-between items-center bg-white/5 ${locale === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
          <h2 className="text-xl font-bold">{user ? t('editTitle') : t('addTitle')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={`p-6 space-y-5 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-muted-foreground">{t('fullName')}</label>
            <div className="relative group">
              <UserIcon className={`absolute ${locale === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors`} />
              <input
                required
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className={`w-full bg-white/5 border border-white/10 rounded-2xl py-3 ${locale === 'ar' ? 'pr-12' : 'pl-12'} ${locale === 'ar' ? 'pl-4' : 'pr-4'} focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans`}
                placeholder={t('fullNamePlaceholder')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-muted-foreground">{t('email')}</label>
            <div className="relative group">
              <Mail className={`absolute ${locale === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors`} />
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full bg-white/5 border border-white/10 rounded-2xl py-3 ${locale === 'ar' ? 'pr-12' : 'pl-12'} ${locale === 'ar' ? 'pl-4' : 'pr-4'} focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans`}
                placeholder="example@news.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-muted-foreground">
              {user ? t('passwordHint') : t('password')}
            </label>
            <div className="relative group">
              <Lock className={`absolute ${locale === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors`} />
              <input
                required={!user}
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className={`w-full bg-white/5 border border-white/10 rounded-2xl py-3 ${locale === 'ar' ? 'pr-12' : 'pl-12'} ${locale === 'ar' ? 'pl-4' : 'pr-4'} focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans`}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-muted-foreground">{t('role')}</label>
            <div className="relative group">
              <Shield className={`absolute ${locale === 'ar' ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors`} />
              <select
                value={formData.roleId}
                onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                className={`w-full bg-white/5 border border-white/10 rounded-2xl py-3 ${locale === 'ar' ? 'pr-12' : 'pl-12'} ${locale === 'ar' ? 'pl-4' : 'pr-4'} focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-sans appearance-none`}
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id} className="bg-slate-900">
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary text-primary-foreground py-3 rounded-2xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (user ? t('save') : t('add'))}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition-all font-bold"
            >
              {t('cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
