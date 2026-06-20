"use client";

import { motion, Reorder } from 'framer-motion';
import { 
  Plus, 
  Settings, 
  Trash2, 
  GripVertical, 
  Eye, 
  Save, 
  Globe,
  User,
  MapPin,
  Shield,
  FileText,
  Tag,
  FolderTree,
  ImageIcon,
  ShoppingCart,
  Truck,
  Calculator,
  EyeOff,
  Code,
  Layers,
  Search,
  ChevronUp,
  Type,
  AlignLeft,
  Mail,
  Hash,
  ChevronDown,
  CheckSquare,
  CircleDot,
  Upload,
  Calendar,
  X,
  Loader2,
  List,
  CheckCircle,
  HelpCircle,
  Smartphone,
  Check,
  PanelRightClose,
  PanelRightOpen,
  ArrowRight
} from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import EditorPreferencesModal from './EditorPreferencesModal';
import EmbedModal from './EmbedModal';
import TemplateSelector from './TemplateSelector';

export type FieldType = 
  // Standard
  'text' | 'textarea' | 'select' | 'number' | 'checkbox' | 'radio' | 'hidden' | 'html' | 'section' | 'page' | 'multipleChoice' | 'imageChoice' |
  // Advanced
  'name' | 'date' | 'time' | 'phone' | 'address' | 'website' | 'email' | 'file' | 'captcha' | 'list' | 'multiSelect' | 'consent' |
  // Post
  'postTitle' | 'postBody' | 'postExcerpt' | 'postTags' | 'postCategory' | 'postImage' | 'postCustom' |
  // Pricing
  'product' | 'quantity' | 'option' | 'shipping' | 'total';

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[]; // For select, radio, checkbox
  validationKind?: 'none' | 'regex' | 'minmax';
  validationValue?: string;
  content?: string; // For 'html' and 'section' content/subtitle
  width?: number; // 1-12 (grid columns)
  description?: string;
  adminLabel?: string;
  defaultValue?: string;
  visibility?: 'visible' | 'hidden' | 'administrative';
  cssClass?: string;
}

interface FormBuilderProps {
  initialData?: {
    id?: string;
    title: string;
    description: string;
    fields: FormField[];
    isPublished: boolean;
    siteId?: string;
    settings: Record<string, unknown>;
  };
  onSave: (data: { title: string; description: string; fields: FormField[]; siteId: string; settings: Record<string, unknown> }) => Promise<void>;
}

export default function FormBuilder({ initialData, onSave }: FormBuilderProps) {
  const t = useTranslations('Forms');
  const locale = useLocale();
  
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [fields, setFields] = useState<FormField[]>(initialData?.fields || []);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'build' | 'preview'>('build');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [preferences, setPreferences] = useState({
    compactView: false,
    showFieldIds: false
  });

  const [openSettingsSections, setOpenSettingsSections] = useState<string[]>(['general']);

  const addField = (type: FieldType) => {
    const newField: FormField = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      label: type === 'section' ? t('builder.fieldTypes.section') : t(`builder.fieldTypes.${type}`),
      placeholder: '',
      required: false,
      width: 12, // Default full width
      options: ['select', 'radio', 'checkbox'].includes(type) ? ['Option 1', 'Option 2'] : undefined,
    };
    setFields([...fields, newField]);
    setSelectedFieldId(newField.id);
  };

  const removeField = (id: string) => {
    setFields(fields.filter(f => f.id !== id));
    if (selectedFieldId === id) setSelectedFieldId(null);
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Please enter a form title');
      return;
    }
    setIsSaving(true);
    try {
      await onSave({ title, description, fields, siteId: initialData?.siteId || '', settings: initialData?.settings || {} });
    } catch (err) {
      console.error('Save failed', err);
    } finally {
      setIsSaving(false);
    }
  };

  const [showTemplates, setShowTemplates] = useState(!initialData?.fields?.length);
  const [searchQuery, setSearchQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<string[]>(['standard', 'advanced']);

  const fieldGroups = [
    {
      id: 'standard',
      title: 'Standard Fields',
      fields: [
        { type: 'text' as FieldType, label: 'Single Line Text', icon: Type },
        { type: 'textarea' as FieldType, label: 'Paragraph Text', icon: AlignLeft },
        { type: 'select' as FieldType, label: 'Drop Down', icon: ChevronDown },
        { type: 'number' as FieldType, label: 'Number', icon: Hash },
        { type: 'checkbox' as FieldType, label: 'Checkboxes', icon: CheckSquare },
        { type: 'radio' as FieldType, label: 'Radio Buttons', icon: CircleDot },
        { type: 'hidden' as FieldType, label: 'Hidden', icon: EyeOff },
        { type: 'html' as FieldType, label: 'HTML', icon: Code },
        { type: 'section' as FieldType, label: 'Section', icon: Layers },
      ]
    },
    {
      id: 'advanced',
      title: 'Advanced Fields',
      fields: [
        { type: 'name' as FieldType, label: 'Name', icon: User },
        { type: 'date' as FieldType, label: 'Date', icon: Calendar },
        { type: 'time' as FieldType, label: 'Time', icon: Calendar }, // Should be Clock
        { type: 'phone' as FieldType, label: 'Phone', icon: Smartphone },
        { type: 'address' as FieldType, label: 'Address', icon: MapPin },
        { type: 'website' as FieldType, label: 'Website', icon: Globe },
        { type: 'email' as FieldType, label: 'Email', icon: Mail },
        { type: 'file' as FieldType, label: 'File Upload', icon: Upload },
        { type: 'captcha' as FieldType, label: 'CAPTCHA', icon: Shield },
        { type: 'list' as FieldType, label: 'List', icon: List },
        { type: 'multiSelect' as FieldType, label: 'Multi Select', icon: CheckCircle },
        { type: 'consent' as FieldType, label: 'Consent', icon: FileText },
      ]
    },
    {
      id: 'post',
      title: 'Post Fields',
      fields: [
        { type: 'postTitle' as FieldType, label: 'Title', icon: Type },
        { type: 'postBody' as FieldType, label: 'Body', icon: AlignLeft },
        { type: 'postExcerpt' as FieldType, label: 'Excerpt', icon: AlignLeft },
        { type: 'postTags' as FieldType, label: 'Tags', icon: Tag },
        { type: 'postCategory' as FieldType, label: 'Category', icon: FolderTree },
        { type: 'postImage' as FieldType, label: 'Post Image', icon: ImageIcon },
        { type: 'postCustom' as FieldType, label: 'Custom Field', icon: Code },
      ]
    },
    {
      id: 'pricing',
      title: 'Pricing Fields',
      fields: [
        { type: 'product' as FieldType, label: 'Product', icon: ShoppingCart },
        { type: 'quantity' as FieldType, label: 'Quantity', icon: Hash },
        { type: 'option' as FieldType, label: 'Option', icon: Settings },
        { type: 'shipping' as FieldType, label: 'Shipping', icon: Truck },
        { type: 'total' as FieldType, label: 'Total', icon: Calculator },
      ]
    }
  ];

  const handleApplyTemplate = (templateFields: Partial<FormField>[]) => {
    setFields(templateFields.map(f => ({ 
      id: f.id || Math.random().toString(36).substr(2, 9),
      type: f.type || 'text',
      label: f.label || 'Field',
      required: f.required || false,
      width: f.width || 12 
    })));
    setShowTemplates(false);
  };

  const selectedField = fields.find(f => f.id === selectedFieldId);

  const filteredGroups = fieldGroups.map(group => ({
    ...group,
    fields: group.fields.filter(f => 
      f.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
      f.type.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(group => group.fields.length > 0);

  const toggleSettingsSection = (section: string) => {
    setOpenSettingsSections(prev => 
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  return (
    <div className="flex flex-col h-full min-h-[850px] border border-border rounded-[32px] overflow-hidden bg-card shadow-2xl transition-all duration-500" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      {showTemplates && <TemplateSelector onSelect={handleApplyTemplate} onClose={() => setShowTemplates(false)} />}
      {showEmbedModal && <EmbedModal formId="2" onClose={() => setShowEmbedModal(false)} />}
      {showPreferencesModal && (
        <EditorPreferencesModal 
          preferences={preferences} 
          onUpdate={setPreferences} 
          onClose={() => setShowPreferencesModal(false)} 
        />
      )}

      {/* Modern Top Navigation Bar */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-white/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 px-4 py-2 bg-muted/50 rounded-2xl border border-border/50 group cursor-pointer hover:bg-muted transition-all">
            <span className="text-sm font-black text-foreground max-w-[200px] truncate">{title || 'Untitled Form'}</span>
            <ChevronDown size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          
          <nav className="flex items-center gap-1 bg-muted/30 p-1 rounded-xl">
            <button className="px-4 py-2 rounded-lg text-sm font-bold text-primary bg-white shadow-sm transition-all border border-border/50">Settings</button>
            <button className="px-4 py-2 rounded-lg text-sm font-bold text-muted-foreground hover:text-foreground transition-all">Entries</button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-muted/30 p-1 rounded-xl mr-2">
            <button 
              onClick={() => setShowEmbedModal(true)}
              className="p-2 text-muted-foreground hover:text-primary hover:bg-white rounded-lg transition-all flex items-center gap-2 px-3" 
              title="Embed"
            >
              <Code size={18} />
              <span className="text-xs font-bold">Embed</span>
            </button>
            <button 
              onClick={() => {
                const draft = {
                  title,
                  description,
                  fields,
                  settings: initialData?.settings || {}
                };
                localStorage.setItem('form-preview-draft', JSON.stringify(draft));
                const previewUrl = `/${locale}/dashboard/forms/${initialData?.id || 'new'}/preview`;
                window.open(previewUrl, '_blank');
              }}
              className="p-2 rounded-lg transition-all flex items-center gap-2 px-3 text-muted-foreground hover:text-primary hover:bg-white"
            >
              <Eye size={18} />
              <span className="text-xs font-bold">Preview</span>
            </button>
          </div>
          
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 bg-[#0f172a] hover:bg-[#1e293b] text-white px-8 py-2.5 rounded-xl font-black transition-all shadow-xl shadow-slate-900/10 disabled:opacity-50 group active:scale-95"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <div className="p-1 bg-white/10 rounded-md group-hover:scale-110 transition-transform"><Save size={14} /></div>}
            Save Form
          </button>
          
          <button 
            onClick={() => setShowPreferencesModal(true)}
            className="p-2.5 bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted border border-border rounded-xl transition-all shadow-sm"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Canvas Area */}
        <div className={cn("flex-1 overflow-y-auto p-12 bg-[#f1f5f9] relative custom-scrollbar transition-all duration-500", isSidebarCollapsed ? "px-24" : "")}>
          <div className="max-w-4xl mx-auto">
            {activeTab === 'build' ? (
              <div className="space-y-6">
                {/* Visual Header */}
                <div className="p-10 bg-white rounded-[40px] border border-border/40 shadow-sm mb-10 group relative transition-all hover:shadow-md overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-primary/20 opacity-0 group-hover:opacity-100 transition-all" />
                  <input 
                    type="text" 
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Enter Form Title"
                    className="w-full bg-transparent border-none text-4xl font-black focus:outline-none placeholder:opacity-20 text-[#1e293b] mb-4"
                  />
                  <textarea 
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Provide a description for this form..."
                    className="w-full bg-transparent border-none text-lg text-[#64748b] focus:outline-none placeholder:opacity-20 resize-none h-auto min-h-[40px]"
                  />
                </div>

                <Reorder.Group 
                  axis="y" 
                  values={fields} 
                  onReorder={setFields} 
                  className="grid grid-cols-12 gap-x-4 gap-y-6 pb-40"
                >
                  {fields.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="col-span-12 border-2 border-dashed border-[#e2e8f0] rounded-[48px] py-32 text-center flex flex-col items-center justify-center bg-white shadow-sm"
                    >
                      <div className="relative mb-8">
                         <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full" />
                         <div className="relative w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center text-primary border border-primary/10">
                            <Plus size={40} />
                         </div>
                      </div>
                      <h3 className="text-2xl font-black text-[#1e293b] mb-2">Build Your Form</h3>
                      <p className="text-[#64748b] max-w-[280px] text-base leading-relaxed">Simply drag and drop the fields or elements you want in this form.</p>
                      
                      <button 
                         onClick={() => setShowTemplates(true)}
                         className="mt-8 px-6 py-2 bg-muted text-muted-foreground rounded-full text-sm font-bold hover:bg-muted/80 transition-all border border-border"
                      >
                        Explore Templates
                      </button>
                    </motion.div>
                  ) : (
                    fields.map((field) => (
                      <Reorder.Item 
                        key={field.id} 
                        value={field}
                        className={cn(
                          "group relative rounded-[32px] border bg-white transition-all cursor-default overflow-hidden",
                          selectedFieldId === field.id 
                            ? "border-primary ring-8 ring-primary/5 shadow-xl shadow-primary/5" 
                            : "border-border/50 hover:border-primary/30 shadow-sm",
                          field.width ? `col-span-${field.width}` : "col-span-12"
                        )}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFieldId(field.id);
                        }}
                      >
                        {/* Drag Handle Container (matching user image top left floating) */}
                        <div className="absolute top-4 left-4 z-10 opacity-0 group-hover:opacity-100 transition-all scale-95 group-hover:scale-100 flex items-center gap-1 bg-white/90 backdrop-blur shadow-lg border border-border p-1 rounded-2xl">
                           <div className="p-2 cursor-grab active:cursor-grabbing text-slate-400 hover:text-primary transition-colors">
                             <GripVertical size={18} />
                           </div>
                           <button onClick={(e) => { e.stopPropagation(); addField(field.type); }} className="p-2 text-slate-400 hover:text-emerald-500 rounded-xl transition-all" title="Duplicate">
                             <Plus size={18} />
                           </button>
                           <button className="p-2 text-slate-400 hover:text-blue-500 rounded-xl transition-all" title="Settings">
                             <Settings size={18} />
                           </button>
                           <button onClick={(e) => { e.stopPropagation(); removeField(field.id); }} className="p-2 text-slate-400 hover:text-red-500 rounded-xl transition-all" title="Delete">
                             <Trash2 size={18} />
                           </button>
                        </div>

                        <div className="p-8 space-y-4">
                            <div className="flex items-center justify-between">
                              <label className="text-base font-black flex items-center gap-2 text-[#1e293b]">
                                {preferences.showFieldIds && <span className="opacity-30 text-[10px]">ID: {field.id}</span>}
                                {field.label || 'Untitled Field'}
                                {field.required && <span className="text-destructive font-black">*</span>}
                              </label>
                            </div>

                            <div className={cn("pointer-events-none transition-all", preferences.compactView ? "opacity-30 blur-[2px] scale-[0.98]" : "opacity-100")}>
                               {['text', 'email', 'number', 'phone', 'website', 'time', 'date', 'captcha', 'name', 'address'].includes(field.type) && (
                                 <div className="h-14 bg-[#f8fafc] border border-border rounded-2xl px-5 flex items-center text-muted-foreground text-sm font-medium shadow-inner">
                                   {field.placeholder || `Enter ${field.label}...`}
                                 </div>
                                )}
                               {field.type === 'textarea' && <div className="h-32 bg-[#f8fafc] border border-border rounded-2xl px-5 py-4 text-muted-foreground text-sm font-medium italic shadow-inner">Type your message here...</div>}
                               {field.type === 'section' && (
                                 <div className="border-b-2 border-primary/20 pb-4 mb-2 mt-4">
                                   <div className="flex items-center gap-2 text-primary">
                                      <Layers size={18} />
                                      <h4 className="text-xl font-black uppercase tracking-tight">{field.label}</h4>
                                   </div>
                                   {field.content && <p className="text-sm text-muted-foreground mt-2">{field.content}</p>}
                                 </div>
                               )}
                            </div>
                        </div>
                      </Reorder.Item>
                    ))
                  )}
                </Reorder.Group>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto py-10 anim-fade-in">
                 <div className="bg-white p-16 rounded-[48px] border border-border shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[120px] -z-0" />
                    <h2 className="text-5xl font-black mb-4 text-[#1e293b] tracking-tight">{title || 'Preview Title'}</h2>
                    <p className="text-[#64748b] mb-12 text-xl leading-relaxed">{description || 'Form description preview...'}</p>
                    <div className="space-y-10">
                       <div className="grid grid-cols-12 gap-6">
                         {fields.map(field => (
                           <div key={field.id} className={cn("space-y-3", field.width ? `col-span-${field.width}` : "col-span-12")}>
                             <label className="block text-sm font-black text-foreground/80 uppercase tracking-widest">{field.label}</label>
                             <div className="w-full bg-[#f8fafc] border border-border rounded-2xl p-5 text-lg shadow-sm" />
                           </div>
                         ))}
                       </div>
                       <button className="w-full bg-[#0f172a] text-white font-black py-6 rounded-[24px] shadow-2xl shadow-slate-900/10 hover:shadow-primary/20 hover:scale-[1.01] transition-all mt-10 text-xl tracking-tight">
                         Submit Response
                       </button>
                    </div>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Optimized for both Tabs */}
        <div className={cn("border-l border-border bg-white flex flex-col shadow-2xl z-20 transition-all duration-500 relative", isSidebarCollapsed ? "w-0 overflow-hidden opacity-0" : "w-[420px]")}>
          <button 
            onClick={() => setIsSidebarCollapsed(true)}
            className="absolute -left-12 top-10 w-12 h-12 bg-white border border-border border-r-0 rounded-l-2xl flex items-center justify-center text-slate-400 hover:text-primary hover:w-14 transition-all z-0 shadow-[-10px_0_15px_rgba(0,0,0,0.05)]"
          >
            <PanelRightClose size={20} />
          </button>

          <div className="p-6 border-b border-border space-y-4">
             {/* Search Bar matching image */}
             <div className="relative group">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 group-focus-within:text-primary transition-all" />
               <input 
                 type="text"
                 placeholder="Search for a field"
                 value={searchQuery}
                 onChange={e => setSearchQuery(e.target.value)}
                 className="w-full bg-muted/30 border-none rounded-2xl py-3 pl-11 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/50"
               />
             </div>

             <nav className="flex items-center gap-1 bg-muted/30 p-1.5 rounded-[20px]">
               <button 
                 onClick={() => { setActiveTab('build'); setSelectedFieldId(null); }}
                 className={cn("flex-1 py-3 text-sm font-black rounded-[14px] transition-all", !selectedField ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
               >
                 Add Fields
               </button>
               <button 
                 onClick={() => { const firstField = fields[0]; if(firstField) setSelectedFieldId(firstField.id); }}
                 className={cn("flex-1 py-3 text-sm font-black rounded-[14px] transition-all", selectedField ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}
               >
                 Field Settings
               </button>
             </nav>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
            {!selectedField ? (
              <div className="space-y-3">
                {filteredGroups.map(group => (
                  <div key={group.id} className="border border-border/50 rounded-2xl overflow-hidden mb-4 shadow-sm">
                    <button 
                      onClick={() => setOpenGroups(prev => prev.includes(group.id) ? prev.filter(g => g !== group.id) : [...prev, group.id])}
                      className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-all"
                    >
                      <h4 className="text-sm font-black text-foreground uppercase tracking-wider">{group.title}</h4>
                      {openGroups.includes(group.id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    
                    {openGroups.includes(group.id) && (
                      <div className="p-4 grid grid-cols-3 gap-3 bg-[#f8fafc] border-t border-border/30">
                        {group.fields.map(item => (
                          <button
                            key={item.type}
                            onClick={() => addField(item.type)}
                            className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border border-border/50 hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5 transition-all group"
                          >
                            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                              <item.icon size={18} />
                            </div>
                            <span className="text-[10px] font-black leading-tight text-center uppercase tracking-tighter text-[#1e293b]">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4 anim-slide-in">
                 <div className="flex items-center justify-between pb-6 border-b border-border">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                          <Settings size={20} />
                       </div>
                       <div>
                          <h3 className="font-black text-[#1e293b]">Field Settings</h3>
                          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{selectedField.type}</p>
                       </div>
                    </div>
                    <button onClick={() => setSelectedFieldId(null)} className="p-2 hover:bg-muted rounded-xl transition-all">
                       <X size={18} />
                    </button>
                 </div>

                 <div className="space-y-3">
                    {/* General Section */}
                    <div className="border border-border/50 rounded-2xl overflow-hidden shadow-sm">
                       <button 
                         onClick={() => toggleSettingsSection('general')}
                         className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-all"
                       >
                         <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">General</h4>
                         {openSettingsSections.includes('general') ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                       </button>
                       {openSettingsSections.includes('general') && (
                         <div className="p-6 space-y-6 bg-slate-50/30 border-t border-border/30">
                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest flex items-center gap-1">Field Label <HelpCircle size={12} className="opacity-40" /></label>
                              <input 
                                type="text" 
                                value={selectedField.label}
                                onChange={e => updateField(selectedField.id, { label: e.target.value })}
                                className="w-full bg-white border border-border rounded-xl p-4 focus:ring-4 focus:ring-primary/10 transition-all font-bold text-[#1e293b] shadow-sm"
                              />
                            </div>

                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Description</label>
                              <textarea 
                                value={selectedField.description}
                                onChange={e => updateField(selectedField.id, { description: e.target.value })}
                                className="w-full bg-white border border-border rounded-xl p-4 focus:ring-4 focus:ring-primary/10 transition-all text-sm h-32 resize-none shadow-sm"
                              />
                            </div>

                            <div className="flex items-center gap-3 group cursor-pointer" onClick={() => updateField(selectedField.id, { required: !selectedField.required })}>
                               <div className={cn("w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all", selectedField.required ? "bg-primary border-primary" : "bg-white border-border shadow-sm")}>
                                  {selectedField.required && <Check size={14} className="text-white" />}
                               </div>
                               <span className="text-sm font-bold text-slate-700">Required</span>
                            </div>
                         </div>
                       )}
                    </div>

                    {/* Appearance Section */}
                    <div className="border border-border/50 rounded-2xl overflow-hidden shadow-sm">
                       <button 
                         onClick={() => toggleSettingsSection('appearance')}
                         className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-all"
                       >
                         <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Appearance</h4>
                         {openSettingsSections.includes('appearance') ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                       </button>
                       {openSettingsSections.includes('appearance') && (
                         <div className="p-6 space-y-6 bg-slate-50/30 border-t border-border/30">
                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Field Width (Columns 1-12)</label>
                              <div className="grid grid-cols-4 gap-2">
                                 {[3, 4, 6, 12].map(w => (
                                   <button 
                                     key={w}
                                     onClick={() => updateField(selectedField.id, { width: w })}
                                     className={cn(
                                       "py-3 rounded-xl border text-xs font-black transition-all",
                                       selectedField.width === w ? "bg-primary border-primary text-white shadow-lg" : "bg-white border-border text-slate-400 hover:border-primary/50"
                                     )}
                                   >
                                     {w === 12 ? 'Full' : `1/${12/w}`}
                                   </button>
                                 ))}
                              </div>
                            </div>

                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Placeholder</label>
                              <input 
                                type="text" 
                                value={selectedField.placeholder}
                                onChange={e => updateField(selectedField.id, { placeholder: e.target.value })}
                                className="w-full bg-white border border-border rounded-xl p-4 focus:ring-4 focus:ring-primary/10 transition-all text-sm font-bold shadow-sm"
                              />
                            </div>
                            
                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Custom CSS Class</label>
                              <input 
                                type="text" 
                                value={selectedField.cssClass}
                                onChange={e => updateField(selectedField.id, { cssClass: e.target.value })}
                                className="w-full bg-white border border-border rounded-xl p-4 focus:ring-4 focus:ring-primary/10 transition-all text-sm font-bold shadow-sm"
                              />
                            </div>
                         </div>
                       )}
                    </div>

                    {/* Advanced Section */}
                    <div className="border border-border/50 rounded-2xl overflow-hidden shadow-sm">
                       <button 
                         onClick={() => toggleSettingsSection('advanced')}
                         className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-all"
                       >
                         <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Advanced</h4>
                         {openSettingsSections.includes('advanced') ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                       </button>
                       {openSettingsSections.includes('advanced') && (
                         <div className="p-6 space-y-6 bg-slate-50/30 border-t border-border/30">
                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Admin Field Label</label>
                              <input 
                                type="text" 
                                value={selectedField.adminLabel}
                                onChange={e => updateField(selectedField.id, { adminLabel: e.target.value })}
                                className="w-full bg-white border border-border rounded-xl p-4 focus:ring-4 focus:ring-primary/10 transition-all text-sm font-bold shadow-sm"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Default Value</label>
                              <input 
                                type="text" 
                                value={selectedField.defaultValue}
                                onChange={e => updateField(selectedField.id, { defaultValue: e.target.value })}
                                className="w-full bg-white border border-border rounded-xl p-4 focus:ring-4 focus:ring-primary/10 transition-all text-sm font-bold shadow-sm"
                              />
                            </div>
                            
                            <div className="space-y-3">
                              <label className="text-xs font-black uppercase text-muted-foreground tracking-widest">Visibility</label>
                              <div className="flex bg-white rounded-xl border border-border p-1">
                                 {['visible', 'hidden', 'administrative'].map(v => (
                                   <button 
                                     key={v}
                                     onClick={() => updateField(selectedField.id, { visibility: v as 'visible' | 'hidden' | 'administrative' })}
                                     className={cn(
                                       "flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                                       (selectedField.visibility || 'visible') === v ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-600"
                                     )}
                                   >
                                     {v}
                                   </button>
                                 ))}
                              </div>
                            </div>
                         </div>
                       )}
                    </div>

                    <div className="pt-10">
                       <button 
                         onClick={() => removeField(selectedField.id)}
                         className="w-full py-4 bg-destructive/5 text-destructive hover:bg-destructive hover:text-white rounded-[20px] border border-destructive/20 text-sm font-black transition-all flex items-center justify-center gap-2 group"
                       >
                         <Trash2 size={16} />
                         Delete Field
                       </button>
                    </div>
                 </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Toggle Button for collapsed sidebar */}
        {isSidebarCollapsed && (
          <button 
            onClick={() => setIsSidebarCollapsed(false)}
            className="fixed right-0 top-[20%] w-14 h-24 bg-white border border-border border-r-0 rounded-l-3xl flex items-center justify-center text-primary shadow-2xl hover:w-16 transition-all group z-50 overflow-hidden"
          >
            <div className="flex flex-col items-center gap-2">
               <PanelRightOpen size={24} />
               <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
