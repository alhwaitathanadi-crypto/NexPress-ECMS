"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Calendar, DollarSign, Target, Type, Layers, Info, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import toast from 'react-hot-toast';

import Portal from '@/components/ui/Portal';
import api from '@/services/api';
import { AdCampaign } from '@/types/ads.types';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => (
  <AnimatePresence>
    {isOpen && (
      <Portal>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-card border border-border/50 rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-border/50 flex items-center justify-between bg-muted/30">
              <h3 className="text-xl font-black text-foreground">{title}</h3>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-8 overflow-y-auto custom-scrollbar">
              {children}
            </div>
          </motion.div>
        </div>
      </Portal>
    )}
  </AnimatePresence>
);

export const CreateCampaignForm = ({ onSuccess, onClose }: { onSuccess: () => void, onClose: () => void }) => {
  const t = useTranslations('Ads');
  const common = useTranslations('Common');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    budget: 0
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/ads/campaigns', formData);
      toast.success(t('campaigns.successCreate') || 'Campaign created successfully');
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to create campaign');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
          <Type size={14} /> {t('campaigns.form.name')}
        </label>
        <input
          required
          type="text"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
          className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
          placeholder="Summer Sale 2026..."
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
          <Info size={14} /> {t('campaigns.form.description')}
        </label>
        <textarea
          value={formData.description}
          onChange={e => setFormData({ ...formData, description: e.target.value })}
          className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium min-h-[100px]"
          placeholder="Enter details about this campaign..."
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
            <Calendar size={14} /> {t('campaigns.form.startDate')}
          </label>
          <input
            required
            type="date"
            value={formData.startDate}
            onChange={e => setFormData({ ...formData, startDate: e.target.value })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
            <Calendar size={14} /> {t('campaigns.form.endDate')}
          </label>
          <input
            required
            type="date"
            value={formData.endDate}
            onChange={e => setFormData({ ...formData, endDate: e.target.value })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
          <DollarSign size={14} /> {t('campaigns.form.budget')} (SAR)
        </label>
        <input
          type="number"
          value={formData.budget}
          onChange={e => setFormData({ ...formData, budget: Number(e.target.value) })}
          className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
        />
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-6 py-3.5 bg-muted text-foreground rounded-2xl hover:bg-muted/80 transition-all font-bold"
        >
          {common('cancel')}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-[2] px-6 py-3.5 bg-primary text-primary-foreground rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          {loading ? common('loading') : <><Save size={18} /> {t('campaigns.form.submit') || common('save')}</>}
        </button>
      </div>
    </form>
  );
};

export const CreateCreativeForm = ({ campaigns, onSuccess, onClose }: { campaigns: AdCampaign[], onSuccess: () => void, onClose: () => void }) => {
  const t = useTranslations('Ads');
  const common = useTranslations('Common');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'IMAGE',
    content: '',
    targetUrl: '',
    placement: 'SIDEBAR',
    pricingModel: 'CPM',
    pricePerUnit: 0,
    campaignId: campaigns[0]?.id || '',
    priority: 10
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.campaignId) {
      toast.error('Please select a campaign first');
      return;
    }
    setLoading(true);
    try {
      await api.post('/ads/creatives', formData);
      toast.success(t('creatives.successCreate') || 'Creative added successfully');
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to add creative');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground">{t('creatives.form.campaign')}</label>
          <select
            value={formData.campaignId}
            onChange={e => setFormData({ ...formData, campaignId: e.target.value })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium h-[52px]"
          >
            {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground">{t('creatives.form.name')}</label>
          <input
            required
            type="text"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium h-[52px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
            <Layers size={14} /> {t('creatives.form.type')}
          </label>
          <select
            value={formData.type}
            onChange={e => setFormData({ ...formData, type: e.target.value })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium h-[52px]"
          >
            <option value="IMAGE">Image Ad</option>
            <option value="HTML">HTML Snippet</option>
            <option value="NETWORK">Network Ad (JSON)</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
            <Target size={14} /> {t('creatives.form.placement')}
          </label>
          <select
            value={formData.placement}
            onChange={e => setFormData({ ...formData, placement: e.target.value })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium h-[52px]"
          >
            <option value="HEADER">Header</option>
            <option value="SIDEBAR">Sidebar</option>
            <option value="IN_ARTICLE">In Article</option>
            <option value="FOOTER">Footer</option>
            <option value="BETWEEN_RELATED">Between Related</option>
            <option value="STICKY_MOBILE">Sticky Mobile</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-muted-foreground">{t('creatives.form.content')} (URL or Snippet)</label>
        <textarea
          required
          value={formData.content}
          onChange={e => setFormData({ ...formData, content: e.target.value })}
          className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium min-h-[100px]"
          placeholder={formData.type === 'IMAGE' ? "https://example.com/ad.jpg" : "<div>...</div>"}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-muted-foreground">Target URL</label>
        <input
          type="url"
          value={formData.targetUrl}
          onChange={e => setFormData({ ...formData, targetUrl: e.target.value })}
          className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium"
          placeholder="https://client-site.com"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground">Pricing Model</label>
          <select
            value={formData.pricingModel}
            onChange={e => setFormData({ ...formData, pricingModel: e.target.value })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium h-[52px]"
          >
            <option value="CPM">CPM (Per 1000 Impressions)</option>
            <option value="CPC">CPC (Per Click)</option>
            <option value="FLAT">Flat Price</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-muted-foreground">Price per Unit (SAR)</label>
          <input
            required
            type="number"
            step="0.01"
            value={formData.pricePerUnit}
            onChange={e => setFormData({ ...formData, pricePerUnit: Number(e.target.value) })}
            className="w-full bg-muted/50 border border-border/50 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-medium h-[52px]"
          />
        </div>
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-6 py-3.5 bg-muted text-foreground rounded-2xl hover:bg-muted/80 transition-all font-bold"
        >
          {common('cancel')}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-[2] px-6 py-3.5 bg-primary text-primary-foreground rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          {loading ? common('loading') : <><Plus size={18} /> {t('creatives.new')}</>}
        </button>
      </div>
    </form>
  );
};

export const AdsModal = Modal;
