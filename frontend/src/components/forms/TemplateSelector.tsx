"use client";

import { X, Plus, MessageSquare, ListChecks } from 'lucide-react';

import { FormField } from './FormBuilder';

interface Template {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  fields: Partial<FormField>[];
}

interface TemplateSelectorProps {
  onSelect: (fields: Partial<FormField>[]) => void;
  onClose: () => void;
}

export default function TemplateSelector({ onSelect, onClose }: TemplateSelectorProps) {

  const templates: Template[] = [
    {
      id: 'blank',
      name: 'Blank Form',
      description: 'Start from scratch',
      icon: Plus,
      fields: []
    },
    {
      id: 'simple-contact',
      name: 'Simple Contact Form',
      description: 'A basic contact form for your site',
      icon: MessageSquare,
      fields: [
        { id: '1', type: 'text', label: 'Name', required: true },
        { id: '2', type: 'email', label: 'Email', required: true },
        { id: '3', type: 'text', label: 'Subject', required: false },
        { id: '4', type: 'textarea', label: 'Message', required: true }
      ]
    },
    {
      id: 'advanced-contact',
      name: 'Advanced Contact Form',
      description: 'A more detailed contact form with CAPTCHA',
      icon: ListChecks,
      fields: [
        { id: '1', type: 'text', label: 'First Name', required: true },
        { id: '2', type: 'text', label: 'Last Name', required: true },
        { id: '3', type: 'email', label: 'Email', required: true },
        { id: '4', type: 'phone', label: 'Phone Number', required: false },
        { id: '5', type: 'select', label: 'Inquiry Type', options: ['Sales', 'Support', 'General'], required: true },
        { id: '6', type: 'textarea', label: 'Message', required: true },
        { id: '7', type: 'checkbox', label: 'Subscribe to newsletter', options: ['Yes, I want to receive updates'], required: false }
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm anim-fade-in">
      <div className="bg-white rounded-[32px] w-full max-w-5xl overflow-hidden shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-black/5 rounded-full transition-colors z-10">
          <X size={24} className="text-muted-foreground" />
        </button>

        <div className="p-10 pt-12">
          <h2 className="text-4xl font-black text-[#1e293b] mb-4">Explore Form Templates</h2>
          <p className="text-muted-foreground text-lg mb-12">Quickly create an amazing form by using a pre-made template, or start from scratch to tailor your form to your specific needs.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {templates.map((template) => (
              <button 
                key={template.id}
                onClick={() => onSelect(template.fields)}
                className="group flex flex-col items-center p-8 rounded-[24px] bg-[#f8fafc] border border-[#e2e8f0] hover:border-primary/50 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center"
              >
                <div className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-all text-[#64748b]">
                  <template.icon size={32} />
                </div>
                <h3 className="text-xl font-bold text-[#1e293b] mb-2">{template.name}</h3>
                <p className="text-sm text-muted-foreground">{template.description}</p>
              </button>
            ))}
          </div>
        </div>
        
        <div className="p-8 bg-[#f8fafc] border-t border-[#e2e8f0] text-center">
            <p className="text-sm font-medium text-muted-foreground">Tip: You can always add or remove fields later in the builder.</p>
        </div>
      </div>
    </div>
  );
}
