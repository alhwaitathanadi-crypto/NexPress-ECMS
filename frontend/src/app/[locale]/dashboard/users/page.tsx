"use client";

import { 
  Users, 
  UserPlus, 
  Shield, 
  Trash2, 
  Edit2,
  CheckCircle2
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';

import UserForm from '@/components/users/UserForm';
import api from '@/services/api';
import { User } from '@/types/rbac';

export default function UsersPage() {
  const t = useTranslations('Users');
  const locale = useLocale();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.items);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };


  return (
    <div className={`space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ${locale === 'ar' ? 'text-right' : 'text-left'}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <div className="sticky top-0 z-[30] bg-background/95 backdrop-blur-md shadow-sm -mx-4 px-4 py-4 rounded-b-2xl transition-all border-b border-border/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <button
            onClick={() => {
              setEditingUser(null);
              setIsModalOpen(true);
            }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2.5 px-8 rounded-xl text-sm shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 group"
          >
            <UserPlus size={18} />
            <span>{t('newUser')}</span>
          </button>
        </div>
      </div>


      <div className="glass-card rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
        <div className="overflow-x-auto">
          <table className={`w-full ${locale === 'ar' ? 'text-right' : 'text-left'} border-collapse`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="px-6 py-4 font-bold text-sm">{t('table.user')}</th>
                <th className="px-6 py-4 font-bold text-sm text-center">{t('table.role')}</th>
                <th className="px-6 py-4 font-bold text-sm text-center">{t('table.date')}</th>
                <th className="px-6 py-4 font-bold text-sm text-center">{t('table.status')}</th>
                <th className={`px-6 py-4 font-bold text-sm ${locale === 'ar' ? 'text-left' : 'text-right'}`}>{t('table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-10 w-40 bg-white/10 rounded-lg"></div></td>
                    <td className="px-6 py-4"><div className="h-8 w-24 bg-white/10 rounded-lg mx-auto"></div></td>
                    <td className="px-6 py-4"><div className="h-6 w-20 bg-white/10 rounded-lg mx-auto"></div></td>
                    <td className="px-6 py-4"><div className="h-6 w-16 bg-white/10 rounded-lg mx-auto"></div></td>
                    <td className="px-6 py-4"><div className="h-8 w-8 bg-white/10 rounded-lg ml-auto"></div></td>
                  </tr>
                ))
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-indigo-500/20 flex items-center justify-center text-primary font-bold">
                          {user?.fullName?.charAt(0) || <Users className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="font-bold">{user.fullName}</div>
                          <div className="text-xs text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        (typeof user.role === 'string' ? user.role : user.role?.name) === 'ADMIN' ? 'bg-red-500/10 text-red-400' :
                        (typeof user.role === 'string' ? user.role : user.role?.name) === 'CHIEF_EDITOR' ? 'bg-purple-500/10 text-purple-400' :
                        (typeof user.role === 'string' ? user.role : user.role?.name) === 'EDITOR' ? 'bg-blue-500/10 text-blue-400' :
                        'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        <Shield className="w-3 h-3" />
                        {(typeof user.role === 'string' ? user.role : user.role?.name) || 'No Role'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        {t('status.active')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center ${locale === 'ar' ? 'justify-end' : 'justify-start'} gap-2`}>
                        <button 
                          onClick={() => {
                            setEditingUser(user);
                            setIsModalOpen(true);
                          }}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-white"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-muted-foreground hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    {t('noUsers')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <UserForm
          user={editingUser || undefined}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            fetchUsers();
          }}
        />
      )}
    </div>
  );
}
