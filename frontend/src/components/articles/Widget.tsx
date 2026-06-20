"use client";

import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useState } from 'react';

interface WidgetProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  actions?: React.ReactNode;
}

export default function Widget({ 
  title, 
  icon, 
  children, 
  defaultOpen = true,
  actions 
}: WidgetProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-white/5 transition-all duration-300">
      <div 
        className="p-4 flex items-center justify-between bg-white/5 cursor-pointer group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className="text-muted-foreground group-hover:text-primary transition-colors cursor-grab">
            <GripVertical size={14} />
          </div>
          <div className="flex items-center gap-2">
            {icon && <div className="text-primary">{icon}</div>}
            <h3 className="text-xs font-black text-foreground arabic-kerning">{title}</h3>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {actions && <div onClick={(e) => e.stopPropagation()}>{actions}</div>}
          <button className="p-1 hover:bg-white/10 rounded-md transition-all">
            {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="p-5 border-t border-white/5 animate-in fade-in slide-in-from-top-2 duration-300">
          {children}
        </div>
      )}
    </div>
  );
}
