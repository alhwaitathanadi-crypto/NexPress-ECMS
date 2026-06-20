"use client";

import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';

import { cn } from '@/lib/utils';

interface DatePickerProps {
  selectedDate?: Date;
  onSelect: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
}

export default function DatePicker({ selectedDate, onSelect, placeholder = "Pick a date", className }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={cn("relative", className)} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 bg-muted/50 border border-border rounded-xl text-sm transition-all hover:border-primary/50",
          isOpen && "ring-2 ring-primary/20 border-primary"
        )}
      >
        <CalendarIcon size={14} className={cn(selectedDate ? "text-primary" : "text-muted-foreground")} />
        <span className={cn("flex-1 text-left truncate", !selectedDate && "text-muted-foreground")}>
          {selectedDate ? format(selectedDate, 'PPP') : placeholder}
        </span>
        {selectedDate && (
          <X 
            size={14} 
            className="text-muted-foreground hover:text-red-500 cursor-pointer" 
            onClick={(e) => {
              e.stopPropagation();
              onSelect(undefined);
            }}
          />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute z-50 mt-2 p-3 bg-card border border-border rounded-2xl shadow-2xl"
          >
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                onSelect(date);
                setIsOpen(false);
              }}
              className="m-0"
              classNames={{
                months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                month: "space-y-4",
                caption: "flex justify-between pt-1 relative items-center px-4",
                caption_label: "text-sm font-bold",
                nav: "space-x-1 flex items-center",
                nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 transition-opacity flex items-center justify-center",
                nav_button_previous: "",
                nav_button_next: "",
                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell: "text-muted-foreground rounded-md w-9 font-bold text-[0.8rem] uppercase",
                row: "flex w-full mt-2",
                cell: "text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                day: "h-9 w-9 p-0 font-medium aria-selected:opacity-100 hover:bg-muted rounded-lg transition-colors flex items-center justify-center",
                day_selected: "bg-primary text-white hover:bg-primary/90 focus:bg-primary/80",
                day_today: "bg-muted text-foreground font-bold border-b-2 border-primary",
                day_outside: "text-muted-foreground opacity-50",
                day_disabled: "text-muted-foreground opacity-50",
                day_hidden: "invisible",
              }}
              components={{
                // Use default icons or custom ones if compatible
              }}
            />
            <div className="mt-3 pt-3 border-t border-border flex justify-between gap-2">
              <button 
                type="button" 
                onClick={() => {
                  onSelect(new Date());
                  setIsOpen(false);
                }}
                className="flex-1 py-1.5 text-[10px] font-bold uppercase tracking-widest bg-muted/50 hover:bg-muted rounded-lg transition-colors"
                >
                Today
              </button>
              <button 
                type="button" 
                onClick={() => {
                   const tomorrow = new Date();
                   tomorrow.setDate(tomorrow.getDate() + 1);
                   onSelect(tomorrow);
                   setIsOpen(false);
                }}
                className="flex-1 py-1.5 text-[10px] font-bold uppercase tracking-widest bg-muted/50 hover:bg-muted rounded-lg transition-colors"
                >
                Tomorrow
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
