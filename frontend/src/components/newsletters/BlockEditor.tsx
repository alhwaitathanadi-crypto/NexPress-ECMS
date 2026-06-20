'use client';

import { Reorder } from 'framer-motion';
import { 
  Type, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  GripVertical, 
  Trash2, 
  PlusCircle,
  Hash,
  Minus,
  MoveVertical
} from 'lucide-react';
import React from 'react';

export type BlockType = 'heading' | 'text' | 'image' | 'button' | 'divider' | 'spacer';

export interface CampaignBlock {
  id: string;
  type: BlockType;
  content: string;
  align?: 'left' | 'center' | 'right';
  fontSize?: string;
  color?: string;
  bgColor?: string;
  url?: string;
  src?: string;
  height?: string;
}

interface Props {
  blocks: CampaignBlock[];
  onChange: (blocks: CampaignBlock[]) => void;
}

export default function BlockEditor({ blocks, onChange }: Props) {
  const addBlock = (type: BlockType) => {
    const newBlock: CampaignBlock = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      content: type === 'button' ? 'Click Me' : type === 'heading' ? 'New Heading' : type === 'text' ? 'Start typing your content here...' : '',
      align: 'center',
      fontSize: type === 'heading' ? '24px' : '16px',
    };
    onChange([...blocks, newBlock]);
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter(b => b.id !== id));
  };

  const updateBlock = (id: string, updates: Partial<CampaignBlock>) => {
    onChange(blocks.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  return (
    <div className="space-y-8">
      {/* Editor Surface */}
      <div className="min-h-[500px] bg-white dark:bg-gray-800/20 rounded-3xl border border-gray-100 dark:border-gray-700/50 p-8 shadow-inner">
        <Reorder.Group axis="y" values={blocks} onReorder={onChange} className="space-y-4">
          {blocks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
              <PlusCircle className="w-12 h-12 mb-4 opacity-20" />
              <p className="font-medium">No blocks added yet. Start by picking one below.</p>
            </div>
          )}
          
          {blocks.map((block) => (
            <Reorder.Item
              key={block.id}
              value={block}
              className="group relative bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all ring-inset ring-indigo-500/0 hover:ring-1"
            >
              {/* Drag Handle */}
              <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing p-1">
                <GripVertical className="w-5 h-5 text-gray-300" />
              </div>

              {/* Action Toolbar */}
              <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => removeBlock(block.id)}
                  className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Block Content Renderer */}
              <div className="pr-12 pl-6">
                {block.type === 'heading' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 border-b border-gray-50 dark:border-gray-700 pb-2 mb-4">
                       <button onClick={() => updateBlock(block.id, { align: 'left' })} className={`p-1.5 rounded ${block.align === 'left' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400'}`}><AlignLeft size={16} /></button>
                       <button onClick={() => updateBlock(block.id, { align: 'center' })} className={`p-1.5 rounded ${block.align === 'center' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400'}`}><AlignCenter size={16} /></button>
                       <button onClick={() => updateBlock(block.id, { align: 'right' })} className={`p-1.5 rounded ${block.align === 'right' ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400'}`}><AlignRight size={16} /></button>
                    </div>
                    <input 
                      type="text" 
                      value={block.content}
                      onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                      className={`w-full bg-transparent text-gray-900 dark:text-white font-bold outline-none text-${block.align}`}
                      style={{ fontSize: block.fontSize }}
                    />
                  </div>
                )}

                {block.type === 'text' && (
                  <textarea 
                    value={block.content}
                    onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                    className="w-full bg-transparent text-gray-600 dark:text-gray-300 outline-none resize-none min-h-[100px] leading-relaxed"
                  />
                )}

                {block.type === 'button' && (
                  <div className="flex flex-col gap-4 items-center">
                    <input 
                      type="text" 
                      value={block.content}
                      onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                      className="bg-indigo-600 text-white font-bold py-3 px-8 rounded-xl outline-none text-center shadow-lg shadow-indigo-200 dark:shadow-none"
                    />
                    <div className="w-full flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <LinkIcon className="w-4 h-4 text-gray-400" />
                      <input 
                        type="text" 
                        placeholder="Button URL (https://...)" 
                        value={block.url || ''}
                        onChange={(e) => updateBlock(block.id, { url: e.target.value })}
                        className="flex-1 bg-transparent text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {block.type === 'image' && (
                  <div className="space-y-4">
                    {block.src ? (
                      <div className="relative group/img overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-700">
                        <img src={block.src} alt="" className="w-full object-cover max-h-[300px]" />
                        <button 
                          onClick={() => updateBlock(block.id, { src: '' })}
                          className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover/img:opacity-100 transition-opacity"
                        >
                          Change Image
                        </button>
                      </div>
                    ) : (
                      <div className="h-40 bg-gray-50 dark:bg-gray-700 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-600">
                        <ImageIcon className="w-8 h-8 text-gray-300 mb-2" />
                        <input 
                          type="text" 
                          placeholder="Paste image URL here..." 
                          className="w-2/3 bg-transparent text-center text-sm outline-none"
                          onBlur={(e) => updateBlock(block.id, { src: e.target.value })}
                        />
                      </div>
                    )}
                  </div>
                )}

                {block.type === 'divider' && <div className="py-4"><div className="border-b border-gray-200 dark:border-gray-700" /></div>}
                
                {block.type === 'spacer' && <div className="py-4 flex items-center justify-center gap-2 text-gray-300"><MoveVertical size={14} /> Spacer</div>}
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      </div>

      {/* Block Selector */}
      <div className="flex flex-wrap items-center justify-center gap-4 bg-gray-50 dark:bg-gray-800/40 p-6 rounded-3xl border border-gray-100 dark:border-gray-700/50">
        {[
          { type: 'heading', icon: Hash, label: 'Heading' },
          { type: 'text', icon: Type, label: 'Text' },
          { type: 'image', icon: ImageIcon, label: 'Image' },
          { type: 'button', icon: LinkIcon, label: 'Button' },
          { type: 'divider', icon: Minus, label: 'Divider' },
          { type: 'spacer', icon: MoveVertical, label: 'Spacer' },
        ].map((item) => (
          <button
            key={item.type}
            onClick={() => addBlock(item.type as BlockType)}
            className="flex flex-col items-center gap-2 group"
          >
            <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 group-hover:scale-110 group-hover:shadow-lg group-hover:border-indigo-500/30 transition-all text-gray-500 group-hover:text-indigo-600">
              <item.icon className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
