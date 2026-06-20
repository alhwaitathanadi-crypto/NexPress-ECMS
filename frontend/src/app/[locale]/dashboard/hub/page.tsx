"use client";

import { motion } from 'framer-motion';
import { 
  FileText, 
  User, 
  Tag, 
  Hash, 
  Image as ImageIcon, 
  Mail, 
  ClipboardList, 
  MessageSquare, 
  ListTodo, 
  BarChart3, 
  CreditCard, 
  Megaphone, 
  FlaskConical, 
  Search, 
  Settings, 
  Users, 
  Shield, 
  Globe, 
  Zap, 
  History,
  ArrowRight
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export default function HubPage() {
  const t = useTranslations('Header');
  const { user } = useAuth();
  const role = user?.role;
  const roleName = typeof role === 'string' ? role : role?.name;
  const isAdmin = roleName === 'ADMIN';

  const features = [
    { name: t('nav.articles'), icon: FileText, href: '/dashboard/articles', color: 'bg-blue-500', desc: 'Manage your editorial content' },
    { name: t('nav.authors'), icon: User, href: '/dashboard/authors', color: 'bg-indigo-500', desc: 'Manage contributors and team' },
    { name: t('nav.categories'), icon: Tag, href: '/dashboard/categories', color: 'bg-cyan-500', desc: 'Organize content by topics' },
    { name: t('nav.tags'), icon: Hash, href: '/dashboard/tags', color: 'bg-sky-500', desc: 'Granular content labeling' },
    { name: t('nav.media'), icon: ImageIcon, href: '/dashboard/media', color: 'bg-violet-500', desc: 'Assets and media library' },
    { name: t('nav.newsletters'), icon: Mail, href: '/dashboard/newsletters', color: 'bg-pink-500', desc: 'Email campaigns and subscribers' },
    { name: t('nav.forms'), icon: ClipboardList, href: '/dashboard/forms', color: 'bg-rose-500', desc: 'Interactive forms and leads' },
    { name: t('nav.comments'), icon: MessageSquare, href: '/dashboard/comments', color: 'bg-orange-500', desc: 'Engage with your audience' },
    { name: t('nav.tasks'), icon: ListTodo, href: '/dashboard/tasks', color: 'bg-amber-500', desc: 'Team workflow and deadines' },
    { name: t('nav.analytics'), icon: BarChart3, href: '/dashboard/analytics', color: 'bg-green-500', desc: 'Performance and insights' },
    { name: t('nav.subscriptions'), icon: CreditCard, href: '/dashboard/billing', color: 'bg-emerald-500', desc: 'Plans and billing management' },
    { name: t('nav.ads'), icon: Megaphone, href: '/dashboard/ads', color: 'bg-teal-500', desc: 'Monetization and campaigns' },
    { name: t('nav.aiLab'), icon: FlaskConical, href: '/dashboard/ai-lab', color: 'bg-purple-500', desc: 'AI-powered content tools' },
    { name: t('nav.seo'), icon: Search, href: '/dashboard/seo', color: 'bg-fuchsia-500', desc: 'Optimize for search engines' },
    { name: t('nav.settings'), icon: Settings, href: '/dashboard/settings', color: 'bg-slate-500', desc: 'Personal account settings' },
  ];

  if (isAdmin) {
    features.push(
      { name: t('nav.users'), icon: Users, href: '/dashboard/users', color: 'bg-red-500', desc: 'Manage system users' },
      { name: t('nav.roles'), icon: Shield, href: '/dashboard/roles', color: 'bg-red-600', desc: 'Permissions and RBAC' },
      { name: t('nav.sites'), icon: Globe, href: '/dashboard/sites', color: 'bg-red-700', desc: 'Multi-site management' },
      { name: t('nav.api'), icon: Zap, href: '/dashboard/api-settings', color: 'bg-red-800', desc: 'API keys and integrations' },
      { name: t('nav.audit'), icon: History, href: '/dashboard/audit-logs', color: 'bg-red-900', desc: 'Security audit trail' }
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6">
      <div className="mb-12">
        <h1 className="text-4xl font-black tracking-tighter mb-2">Platform Hub</h1>
        <p className="text-muted-foreground font-medium">Quick access to all NexPress modules and features.</p>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {features.map((feature) => (
          <motion.div key={feature.href} variants={item}>
            <Link 
              href={feature.href}
              className="group relative flex flex-col p-6 bg-card border border-border rounded-[2rem] hover:shadow-2xl hover:shadow-primary/5 transition-all hover:-translate-y-1 overflow-hidden"
            >
              {/* Background Glow */}
              <div className={cn("absolute -top-24 -right-24 w-48 h-48 rounded-full opacity-0 group-hover:opacity-10 blur-3xl transition-opacity", feature.color)} />
              
              <div className="flex items-start justify-between mb-4">
                <div className={cn("p-4 rounded-2xl text-white shadow-lg", feature.color)}>
                  <feature.icon size={24} />
                </div>
                <div className="p-2 rounded-full bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight size={16} className="text-muted-foreground" />
                </div>
              </div>

              <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors">{feature.name}</h3>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed">{feature.desc}</p>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
