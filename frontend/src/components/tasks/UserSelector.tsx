"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Search, User as UserIcon, Check, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

import { cn } from '@/lib/utils';
import userService from '@/services/user.service';
import { User } from '@/types/task';

interface UserSelectorProps {
  selectedUserId?: string;
  onSelect: (userId: string | undefined) => void;
  placeholder?: string;
  className?: string;
}

export default function UserSelector({ selectedUserId, onSelect, placeholder = "Select assignee", className }: UserSelectorProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedUser = users.find(u => u.id === selectedUserId);

  useEffect(() => {
    if (isOpen && users.length === 0) {
      fetchUsers();
    }
  }, [isOpen, users.length]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getUsers();
      // Handle array or paginated response
      if (Array.isArray(data)) {
        setUsers(data);
      } else {
        setUsers(data?.items || []);
      }
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={cn("relative", className)} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 bg-muted/50 border border-border rounded-xl text-sm transition-all hover:border-primary/50",
          isOpen && "ring-2 ring-primary/20 border-primary"
        )}
      >
        {selectedUser ? (
          <>
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
              {selectedUser.fullName.charAt(0)}
            </div>
            <span className="flex-1 text-left truncate">{selectedUser.fullName}</span>
            <X 
              size={14} 
              className="text-muted-foreground hover:text-red-500 cursor-pointer" 
              onClick={(e) => {
                e.stopPropagation();
                onSelect(undefined);
              }}
            />
          </>
        ) : (
          <>
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
              <UserIcon size={12} />
            </div>
            <span className="flex-1 text-left text-muted-foreground">{placeholder}</span>
          </>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute z-50 mt-2 w-full bg-card border border-border rounded-2xl shadow-2xl overflow-hidden overflow-y-auto max-h-64"
          >
            <div className="p-2 border-b border-border sticky top-0 bg-card z-10">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-muted border-none rounded-lg py-1.5 pl-9 pr-3 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="p-1">
              {loading ? (
                <div className="p-4 text-center text-xs text-muted-foreground animate-pulse">Loading...</div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">No users found</div>
              ) : (
                filteredUsers.map(user => (
                  <div
                    key={user.id}
                    onClick={() => {
                      onSelect(user.id);
                      setIsOpen(false);
                    }}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm",
                      selectedUserId === user.id ? "bg-primary/10 text-primary" : "hover:bg-muted"
                    )}
                  >
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[11px] font-bold">
                      {user.fullName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold truncate">{user.fullName}</div>
                      <div className="text-[10px] text-muted-foreground truncate">{user.email}</div>
                    </div>
                    {selectedUserId === user.id && <Check size={14} className="text-primary" />}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
