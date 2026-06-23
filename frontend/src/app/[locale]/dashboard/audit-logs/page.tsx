"use client";

import { 
  User as UserIcon, 
  Activity, 
  Search, 
  Clock, 
  ShieldCheck, 
  Globe, 
  Cpu, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  ArrowUpDown,
  AlertCircle,
  Download,
  Eye
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import { formatDate, formatTime } from '@/utils/date';
import { formatNumber } from '@/utils/number';

interface LogEntry {
  id: string;
  user?: {
    fullName: string;
  };
  userId?: string;
  ipAddress: string;
  userAgent: string;
  action: string;
  entityType: string;
  entityId: string;
  status: string;
  role: string;
  details: Record<string, any>;
  createdAt: string;
}

export default function AuditLogsPage() {
  const t = useTranslations('AuditLogs');
  const commonT = useTranslations('Common');
  const headerT = useTranslations('Header');
  const { user } = useAuth();
  const locale = useLocale();
  
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/audit', { 
        params: { 
          page, 
          limit: 20,
          search: search || undefined
        } 
      });
      setLogs(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error('Failed to fetch audit logs', err);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'SUCCESS': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'FAILED': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'WARNING': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  const getActionStyles = (action: string) => {
    if (action.includes('CREATE') || action.includes('SUCCESS') || action.includes('LOGIN')) 
      return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    if (action.includes('UPDATE') || action.includes('CHANGE') || action.includes('EDIT')) 
      return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    if (action.includes('DELETE') || action.includes('FAILED') || action.includes('REJECT')) 
      return 'text-red-400 bg-red-400/10 border-red-400/20';
    return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
  };

  const role = user?.role;
  const roleName = typeof role === 'string' ? role : role?.name;
  if (roleName !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
          <ShieldCheck className="text-red-500" size={40} />
        </div>
        <h1 className="text-2xl font-black mb-2 tracking-tight">Access Restricted</h1>
        <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
          The Security Audit Log is reserved for authorized system administrators only. 
          All unauthorized access attempts are logged.
        </p>
      </div>
    );
  }

  return (
    <div className={cn(
      "space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700",
      locale === 'ar' ? "text-right" : "text-left"
    )} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border/40">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <ShieldCheck size={20} />
            </div>
            <h1 className="text-3xl font-black tracking-tighter">{t('title')}</h1>
          </div>
          <p className="text-muted-foreground font-medium">{t('subtitle')}</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">System Health</span>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-500 uppercase tracking-tighter">Live Monitoring Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: formatNumber(total), icon: Activity, color: 'text-blue-500' },
          { label: 'Recent Actions', value: logs.length, icon: Clock, color: 'text-amber-500' },
          { label: 'System Source', value: 'Nexus ECMS', icon: Cpu, color: 'text-purple-500' },
          { label: 'Site Instance', value: 'Default', icon: Globe, color: 'text-emerald-500' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-between group hover:border-primary/30 transition-colors"
          >
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">{stat.label}</p>
              <h3 className="text-xl font-black tracking-tight">{stat.value}</h3>
            </div>
            <div className={cn("p-3 rounded-xl bg-muted group-hover:bg-primary/5 transition-colors", stat.color)}>
              <stat.icon size={20} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Table Section */}
      <div className="glass-card rounded-[2.5rem] overflow-hidden border border-border/50 shadow-2xl">
        <div className="px-8 py-6 border-b border-border/50 bg-muted/20 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96 group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors",
              locale === 'ar' ? "right-4" : "left-4"
            )} size={18} />
            <input 
              type="text" 
              placeholder={t('searchHint')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "w-full bg-background/50 border border-border rounded-2xl py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all shadow-inner",
                locale === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
              )}
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-muted border border-border text-sm font-bold hover:bg-muted/80 transition-colors">
              <Filter size={16} />
              Filter
            </button>
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary text-white text-sm font-bold shadow-lg shadow-primary/25 hover:opacity-90 transition-all">
              <Download size={16} />
              Export Logs
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/10 text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b border-border/40">
                <th className="px-8 py-5 text-start">{t('table.user')}</th>
                <th className="px-8 py-5 text-start">Role & Access</th>
                <th className="px-8 py-5 text-start">{t('table.action')}</th>
                <th className="px-8 py-5 text-start">Status</th>
                <th className="px-8 py-5 text-start">{t('table.time')}</th>
                <th className="px-8 py-5 text-end">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-8 py-8 border-b border-border/20">
                      <div className="h-12 bg-muted/40 rounded-2xl" />
                    </td>
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-4 rounded-full bg-muted">
                        <AlertCircle className="text-muted-foreground" size={32} />
                      </div>
                      <p className="text-sm font-bold text-muted-foreground">{t('noLogs')}</p>
                    </div>
                  </td>
                </tr>
              ) : logs.map((log, index) => (
                <motion.tr 
                  key={log.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.03 }}
                  className="hover:bg-muted/10 transition-colors group"
                >
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary to-indigo-600 flex items-center justify-center text-white shadow-md">
                          {log.user?.fullName?.charAt(0) || <UserIcon size={16} />}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-background border-2 border-background flex items-center justify-center">
                          <div className="w-full h-full rounded-full bg-emerald-500" />
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black tracking-tight">{log.user?.fullName || t('system')}</span>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-mono">
                          <Globe size={10} />
                          {log.ipAddress || '127.0.0.1'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-black uppercase tracking-tighter text-indigo-500">{log.role || 'ADMIN'}</span>
                      <span className="text-[10px] text-muted-foreground truncate max-w-[120px]" title={log.userAgent}>
                        {log.userAgent?.split(' ')[0] || 'System API'}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1.5">
                      <span className={cn(
                        "inline-flex px-2.5 py-1 rounded-lg text-[10px] font-black border uppercase w-fit",
                        getActionStyles(log.action)
                      )}>
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-bold">{log.entityType || 'CORE'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black border uppercase",
                      getStatusColor(log.status)
                    )}>
                      <div className="w-1.5 h-1.5 rounded-full bg-current" />
                      {log.status || 'SUCCESS'}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold">{formatDate(log.createdAt)}</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock size={10} />
                        {formatTime(log.createdAt)}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-end">
                    <button 
                      onClick={() => setSelectedLog(log)}
                      className="p-2.5 rounded-xl bg-muted border border-border hover:border-primary/50 text-muted-foreground hover:text-primary transition-all group-hover:scale-110 active:scale-95 shadow-sm"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > 20 && (
          <div className="px-8 py-6 border-t border-border/40 bg-muted/10 flex items-center justify-between">
            <p className="text-xs text-muted-foreground font-medium">
              Showing <span className="font-bold text-foreground">{Math.min(page * 20, total)}</span> of <span className="font-bold text-foreground">{total}</span> records
            </p>
            <div className="flex items-center gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="p-2 rounded-xl bg-muted border border-border disabled:opacity-30 hover:bg-muted/80 transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, Math.ceil(total / 20)) }).map((_, i) => (
                  <button 
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={cn(
                      "w-8 h-8 rounded-xl text-xs font-black transition-all",
                      page === i + 1 ? "bg-primary text-white shadow-lg shadow-primary/20" : "hover:bg-muted"
                    )}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button 
                disabled={page * 20 >= total}
                onClick={() => setPage(p => p + 1)}
                className="p-2 rounded-xl bg-muted border border-border disabled:opacity-30 hover:bg-muted/80 transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Log Detail Modal */}
      <AnimatePresence>
        {selectedLog && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLog(null)}
              className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[101] w-full max-w-2xl px-4"
            >
              <div className="glass-card rounded-[2.5rem] border border-border shadow-2xl overflow-hidden bg-background/90 backdrop-blur-xl">
                <div className="px-8 py-6 border-b border-border/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <Activity size={20} />
                    </div>
                    <h3 className="text-lg font-black tracking-tight">Audit Event Details</h3>
                  </div>
                  <button 
                    onClick={() => setSelectedLog(null)}
                    className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground"
                  >
                    <ChevronLeft size={20} className="rotate-90" />
                  </button>
                </div>
                <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block text-primary/70">Source User</span>
                      <p className="text-sm font-bold">{selectedLog.user?.fullName || 'System'}</p>
                      <p className="text-[10px] font-mono text-muted-foreground mt-1">{selectedLog.userId || 'system-id'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block text-primary/70">Timestamp</span>
                      <p className="text-sm font-bold">{formatDate(selectedLog.createdAt)}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 uppercase font-black">{formatTime(selectedLog.createdAt)}</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/50 border border-border">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 block">User Agent / Fingerprint</span>
                    <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                      {selectedLog.userAgent || 'No user agent recorded for this system action.'}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block text-primary/70">Technical Payload (JSON)</span>
                      <button 
                        onClick={() => navigator.clipboard.writeText(JSON.stringify(selectedLog.details, null, 2))}
                        className="text-[10px] font-black uppercase text-primary hover:underline"
                      >
                        Copy JSON
                      </button>
                    </div>
                    <pre className="p-6 rounded-2xl bg-slate-950 text-emerald-400 text-[11px] font-mono leading-relaxed overflow-x-auto shadow-inner border border-white/5">
                      {JSON.stringify(selectedLog.details, null, 2)}
                    </pre>
                  </div>
                </div>
                <div className="px-8 py-6 bg-muted/30 border-t border-border flex justify-end">
                  <button 
                    onClick={() => setSelectedLog(null)}
                    className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-black shadow-lg shadow-primary/20 hover:opacity-90 transition-all"
                  >
                    Close Log
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
