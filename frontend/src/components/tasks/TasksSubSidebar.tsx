"use client";

import { 
  ChevronDown, 
  ChevronRight, 
  Folder as FolderIcon, 
  List as ListIcon, 
  Settings, 
  Plus
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';

import { cn } from '@/lib/utils';
import taskService from '@/services/task.service';
import { Space } from '@/types/task';

interface TasksSubSidebarProps {
  onSelectList: (listId: string) => void;
  selectedListId?: string;
}

export default function TasksSubSidebar({ onSelectList, selectedListId }: TasksSubSidebarProps) {
  const t = useTranslations('Tasks');
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [expandedSpaces, setExpandedSpaces] = useState<Record<string, boolean>>({});
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHierarchy();
  }, []);

  const fetchHierarchy = async () => {
    try {
      setLoading(true);
      const data = await taskService.getSpaces();
      setSpaces(data);
      // Expand the first space by default
      const firstSpace = data[0];
      if (firstSpace) {
        setExpandedSpaces({ [firstSpace.id]: true });
        if (firstSpace.folders && firstSpace.folders.length > 0) {
          const firstFolder = firstSpace.folders[0];
          if (firstFolder) {
            setExpandedFolders({ [firstFolder.id]: true });
            
            // Automatically select the first list if none is selected
            if (!selectedListId && firstFolder.lists && firstFolder.lists.length > 0 && firstFolder.lists[0]) {
              onSelectList(firstFolder.lists[0].id);
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch spaces', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSpace = (id: string) => {
    setExpandedSpaces(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-64 border-r border-border bg-card/20 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-bold text-sm uppercase tracking-widest text-muted-foreground">{t('spaces')}</h2>
        <button className="p-1 hover:bg-muted rounded text-muted-foreground transition-colors">
          <Settings size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {loading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-6 bg-muted animate-pulse rounded" />
            ))}
          </div>
        ) : spaces.length === 0 ? (
          <div className="p-4 text-xs text-muted-foreground text-center">
            No spaces found. Create your first space to start!
          </div>
        ) : (
          spaces.map(space => (
            <div key={space.id} className="space-y-1">
              {/* Space Item */}
              <div 
                className={cn(
                  "flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors group",
                  "hover:bg-muted"
                )}
                onClick={() => toggleSpace(space.id)}
              >
                <div className={cn(
                  "w-5 h-5 rounded flex items-center justify-center text-white text-[10px] font-bold",
                  space.color ? `bg-${space.color}` : "bg-primary"
                )} style={{ backgroundColor: space.color }}>
                  {space.icon || space.name.charAt(0)}
                </div>
                <span className="flex-1 text-sm font-medium truncate">{space.name}</span>
                {expandedSpaces[space.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </div>

              {/* Space Content */}
              {expandedSpaces[space.id] && (
                <div className="ml-4 space-y-1 border-l border-border pl-2 py-1">
                  {space.folders?.map(folder => (
                    <div key={folder.id} className="space-y-1">
                      {/* Folder Item */}
                      <div 
                        className="flex items-center gap-2 px-2 py-1 rounded-md cursor-pointer hover:bg-muted/50 transition-colors group"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFolder(folder.id);
                        }}
                      >
                        <FolderIcon size={14} className="text-muted-foreground" />
                        <span className="flex-1 text-xs font-semibold truncate uppercase tracking-tight">{folder.name}</span>
                        {expandedFolders[folder.id] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                      </div>

                      {/* Folder Lists */}
                      {expandedFolders[folder.id] && (
                        <div className="ml-2 space-y-0.5">
                          {folder.lists?.map(list => (
                            <div 
                              key={list.id}
                              onClick={() => onSelectList(list.id)}
                              className={cn(
                                "flex items-center gap-2 px-2 py-1 rounded-md cursor-pointer text-xs transition-all",
                                selectedListId === list.id 
                                  ? "bg-primary/10 text-primary font-bold border-l-2 border-primary" 
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                              )}
                            >
                              <ListIcon size={12} />
                              <span className="truncate">{list.name}</span>
                            </div>
                          ))}
                          <button className="flex items-center gap-2 px-2 py-1 text-[10px] text-muted-foreground hover:text-primary transition-colors opacity-0 group-hover:opacity-100">
                            <Plus size={10} />
                            Add List
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {/* Plus button for folders/lists directly in space if needed, but ClickUp usually has them in folders */}
                  <button className="flex items-center gap-2 px-2 py-1 text-[10px] text-muted-foreground hover:text-primary transition-colors">
                    <Plus size={10} />
                    {t('newFolder')}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-border">
        <button className="w-full py-2 border border-dashed border-border rounded-xl text-xs font-bold text-muted-foreground hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2">
          <Plus size={14} />
          {t('createSpace')}
        </button>
      </div>
    </div>
  );
}
