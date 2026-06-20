'use client';

import BubbleMenuExtension from '@tiptap/extension-bubble-menu';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import { Mention } from '@tiptap/extension-mention';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Youtube } from '@tiptap/extension-youtube';
import { useEditor, EditorContent } from '@tiptap/react';
import { ReactRenderer } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import { 
  Bold, Italic, List, ListOrdered, Quote, Undo, Redo, 
  Image as ImageIcon, Link as LinkIcon, ChevronDown, Plus, 
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Underline as UnderlineIcon, GalleryHorizontal, Share2,
  Strikethrough, Code, Eye, Type, FormInput,
  Palette, Highlighter, Maximize, Minimize, Table as TableIcon, Video, 
  Accessibility
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { useCallback, useState, useMemo, useEffect } from 'react';
import tippy from 'tippy.js';

import Portal from '@/components/ui/Portal';

import MediaLibraryModal from '../ui/MediaLibraryModal';

import { ImageSlider } from './extensions/ImageSlider';
import { SocialEmbed } from './extensions/SocialEmbed';
import MentionList from './MentionList';
import SlashCommand, { renderItems, getSuggestionItems } from './SlashCommand';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface TipTapEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

const MenuButton = ({ 
  onClick, 
  isActive = false, 
  children, 
  title,
  className = ""
}: { 
  onClick: () => void; 
  isActive?: boolean; 
  children: React.ReactNode;
  title: string;
  className?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className={`p-2 rounded-lg transition-all duration-200 hover:bg-muted ${
      isActive ? 'text-primary bg-primary/20 border border-primary/30' : 'text-muted-foreground border border-transparent'
    } ${className}`}
  >
    {children}
  </button>
);

export default function TipTapEditor({ content, onChange }: TipTapEditorProps) {
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const [view, setView] = useState<'visual' | 'code'>('visual');
  const [codeContent, setCodeContent] = useState(content);
  const [isFormatOpen, setIsFormatOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMediaLibraryOpen, setIsMediaLibraryOpen] = useState(false);
  const [sliderTargetPos, setSliderTargetPos] = useState<number | null>(null);
  const [insertionType, setInsertionType] = useState<'social' | 'form' | null>(null);
  const [insertionValue, setInsertionValue] = useState('');
  const [showColor, setShowColor] = useState(false);
  const [showHighlight, setShowHighlight] = useState(false);
  const colors = [
    '#ffffff', '#000000', '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', 
    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', 
    '#d946ef', '#ec4899', '#f43f5e', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0'
  ];

  const [hexInput, setHexInput] = useState('#000000');
  const [rgbInput, setRgbInput] = useState({ r: 0, g: 0, b: 0 });

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1]!, 16),
      g: parseInt(result[2]!, 16),
      b: parseInt(result[3]!, 16)
    } : null;
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  const extensions = useMemo(() => [
    StarterKit.configure({
      paragraph: {
        HTMLAttributes: {
          class: null,
        },
      },
      link: {
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary hover:underline cursor-pointer',
        },
      },
    }),
    Image.configure({
      HTMLAttributes: {
        class: 'rounded-2xl max-w-full h-auto border border-white/10 my-6 shadow-2xl',
      },
    }),
    TextAlign.configure({
      types: ['heading', 'paragraph'],
    }),
    Placeholder.configure({
      placeholder: 'اكتب محتوى المقال هنا...',
    }),
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    ImageSlider,
    SocialEmbed,
    Table.configure({
      resizable: true,
    }),
    TableRow,
    TableHeader,
    TableCell,
    Youtube.configure({
      width: 640,
      height: 480,
    }),
    Mention.configure({
      HTMLAttributes: {
        class: 'mention bg-primary/10 text-primary font-bold px-1 rounded',
      },
      suggestion: {
        char: '@',
        items: async ({ query }) => {
          const response = await fetch(`${API_URL}/users/search?q=${query}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`,
            },
          });
          return response.json();
        },
        render: () => {
          let component: any;
          let popup: any;

          return {
            onStart: (props: any) => {
              component = new ReactRenderer(MentionList, {
                props,
                editor: props.editor,
              });

              if (!props.clientRect) {
                return;
              }

              popup = tippy('body', {
                getReferenceClientRect: () => props.clientRect as DOMRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
              });
            },

            onUpdate(props: any) {
              component.updateProps(props);

              if (!props.clientRect) {
                return;
              }

              popup[0].setProps({
                getReferenceClientRect: () => props.clientRect as DOMRect,
              });
            },

            onKeyDown(props: any) {
              if (props.event.key === 'Escape') {
                popup[0].hide();
                return true;
              }

              return component.ref?.onKeyDown(props);
            },

            onExit() {
              popup[0].destroy();
              component.destroy();
            },
          };
        },
      },
    }),
    BubbleMenuExtension.configure({
      element: null, // We'll provide it in the JSX
    }),
    SlashCommand.configure({
      suggestion: {
        items: getSuggestionItems,
        render: renderItems,
      },
    }),
  ], []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const editor = useEditor({
    extensions,
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
      setCodeContent(html);
    },
  });
  


  // Sync external content changes
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  const addImage = useCallback(() => {
    setIsMediaLibraryOpen(true);
    setIsAddOpen(false);
  }, []);

  const onMediaSelect = useCallback((url: string) => {
    if (editor) {
      if (sliderTargetPos !== null) {
        const node = editor.state.doc.nodeAt(sliderTargetPos);
        if (node && node.type.name === 'imageSlider') {
          const currentImages = node.attrs.images || [];
          editor.chain()
            .focus()
            .setNodeSelection(sliderTargetPos)
            .updateAttributes('imageSlider', {
              images: [...currentImages, { src: url, alt: '' }]
            })
            .run();
        }
        setSliderTargetPos(null);
      } else {
        editor.chain().focus().setImage({ src: url }).run();
      }
    }
    setIsMediaLibraryOpen(false);
  }, [editor, sliderTargetPos]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('أدخل الرابط:', previousUrl);
    
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const addSocialEmbed = useCallback(() => {
    setInsertionType('social');
    setInsertionValue('');
    setIsAddOpen(false);
  }, []);

  const addForm = useCallback(() => {
    setInsertionType('form');
    setInsertionValue('');
    setIsAddOpen(false);
  }, []);

  useEffect(() => {
    const handleOpenMedia = (e: CustomEvent<{ pos: number }>) => {
      setSliderTargetPos(e.detail.pos);
      setIsMediaLibraryOpen(true);
    };
    window.addEventListener('tiptap-open-media-library', handleOpenMedia as EventListener);
    
    const handleOpenSocial = () => addSocialEmbed();
    window.addEventListener('tiptap-open-social-embed', handleOpenSocial);
    
    return () => {
      window.removeEventListener('tiptap-open-media-library', handleOpenMedia as EventListener);
      window.removeEventListener('tiptap-open-social-embed', handleOpenSocial);
    };
  }, [addSocialEmbed]);

  const isValidUrl = useMemo(() => {
    if (insertionType !== 'social' || !insertionValue) return true;
    try {
      new URL(insertionValue);
      return true;
    } catch {
      return false;
    }
  }, [insertionType, insertionValue]);

  const handleInsert = useCallback(() => {
    if (!editor || !insertionValue) return;

    if (insertionType === 'social') {
      if (!isValidUrl) return;
      editor.chain().focus().setSocialEmbed({ url: insertionValue }).run();
    } else if (insertionType === 'form') {
      editor.chain().focus().insertContent(`<p class="form-shortcode bg-primary/5 border-2 border-dashed border-primary/20 p-8 rounded-[2rem] text-center my-8 shadow-inner relative overflow-hidden group hover:border-primary/40 transition-all">
        <span class="absolute top-0 right-0 p-3 bg-primary/20 rounded-bl-2xl text-primary opacity-50"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.375 2.625a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"></path></svg></span>
        <span class="block text-[10px] font-black text-primary/40 uppercase tracking-[0.3em] mb-2">نموذج (Form Component)</span>
        <span class="text-xl font-black text-primary font-sans leading-tight block mb-1">${insertionValue}</span>
        <span class="text-[10px] text-muted-foreground font-medium opacity-60">سيتم عرض النموذج المجمع هنا في النسخة النهائية للمقال</span>
      </p><p></p>`).run();
    }

    setInsertionType(null);
    setInsertionValue('');
  }, [editor, insertionType, insertionValue, isValidUrl]);

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setCodeContent(val);
    onChange(val);
    if (editor) {
      editor.commands.setContent(val);
    }
  };

  if (!editor) return null;

  const currentHeading = () => {
    if (editor.isActive('heading', { level: 1 })) return 'عنوان رئيسي 1';
    if (editor.isActive('heading', { level: 2 })) return 'عنوان رئيسي 2';
    if (editor.isActive('heading', { level: 3 })) return 'عنوان 3';
    if (editor.isActive('heading', { level: 4 })) return 'عنوان 4';
    if (editor.isActive('heading', { level: 5 })) return 'عنوان 5';
    if (editor.isActive('heading', { level: 6 })) return 'عنوان 6';
    return 'فقرة نصية';
  };

  const editorLayout = (
    <div 
      style={isFullscreen ? { zIndex: 9999999, position: 'fixed', inset: 0 } : {}}
      className={`relative bg-card border border-border rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 flex flex-col ${
        isFullscreen ? 'overflow-y-auto rounded-none' : 'min-h-[600px]'
      }`}
    >
      {/* Header with Tabs & Fullscreen Toggle */}
      <div className={`flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border ${isFullscreen ? 'sticky top-0 z-[2000003] bg-card/90 backdrop-blur-xl px-12 py-6 shadow-2xl' : ''}`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 p-1 bg-muted border border-border rounded-xl">
            <button
              type="button"
              onClick={() => setView('visual')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
                view === 'visual' ? 'bg-primary text-primary-foreground shadow-lg' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Eye size={14} />
              الوضع المرئي
            </button>
            <button
              type="button"
              onClick={() => setView('code')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
                view === 'code' ? 'bg-primary text-primary-foreground shadow-lg' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Code size={14} />
              وضع الكود
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className={`p-2 rounded-lg transition-all ${isFullscreen ? 'bg-primary/20 text-primary border border-primary/30' : 'text-muted-foreground hover:text-foreground'}`}
              title={isFullscreen ? 'تصغير' : 'ملء الشاشة'}
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
            {isFullscreen && (
              <span className="text-[10px] font-black text-primary hidden sm:inline-block arabic-kerning">وضع التركيز الكامل</span>
            )}
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold text-muted-foreground bg-muted px-3 py-1 rounded-full border border-border">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          المعاينة المباشرة نشطة
        </div>
      </div>

      {view === 'visual' ? (
        <>
          {/* Enhanced Toolbar */}
          <div className={`flex flex-wrap items-center gap-1 p-3 border-b border-border bg-muted/30 sticky top-12 z-[100] overflow-visible ${isFullscreen ? 'top-[88px] z-[2000002] bg-card/80 backdrop-blur-md px-12 py-4' : ''}`}>
            {/* Formatting Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsFormatOpen(!isFormatOpen);
                  setIsAddOpen(false);
                  setShowColor(false);
                  setShowHighlight(false);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-xl text-xs font-black text-foreground border border-border whitespace-nowrap transition-all"
              >
                <Type size={16} className="text-primary" />
                {currentHeading()}
                <ChevronDown size={14} className={`transition-transform duration-300 ${isFormatOpen ? 'rotate-180' : ''}`} />
              </button>
              {isFormatOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 bg-card border border-border rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.5)] z-[2000005] p-3 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="mb-2 px-3 py-1 text-[10px] font-black text-muted-foreground arabic-kerning">تنسيق النص</div>
                  <button onClick={() => { editor.chain().focus().setParagraph().run(); setIsFormatOpen(false); }} className="w-full text-right px-4 py-3 hover:bg-primary/10 hover:text-primary rounded-xl text-sm font-bold transition-all flex items-center justify-between group text-foreground">
                    <span>فقرة نصية</span>
                    <span className="text-[10px] opacity-0 group-hover:opacity-50 font-mono">Alt+0</span>
                  </button>
                  {[1, 2, 3, 4, 5, 6].map(level => (
                    <button 
                      key={level} 
                      onClick={() => { editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 }).run(); setIsFormatOpen(false); }} 
                      className="w-full text-right px-4 py-3 hover:bg-primary/10 hover:text-primary rounded-xl text-sm font-bold transition-all flex items-center justify-between group text-foreground"
                    >
                      <span>عنوان {level}</span>
                      <span className="text-[10px] opacity-0 group-hover:opacity-50 font-mono">Alt+{level}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="w-px h-6 bg-border mx-1" />

            {/* Colors */}
            <div className="relative">
              <MenuButton 
                onClick={() => {
                  setShowColor(!showColor);
                  setIsFormatOpen(false);
                  setIsAddOpen(false);
                  setShowHighlight(false);
                }} 
                isActive={editor.isActive('textStyle')} 
                title="لون الخط"
              >
                <Palette size={18} />
              </MenuButton>
              {showColor && (
                <div className="absolute top-full right-0 mt-2 p-4 bg-card border border-border rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.5)] z-[2000005] w-[280px]">
                  <div className="mb-3 px-2 py-1 text-[10px] font-black text-muted-foreground arabic-kerning">ألوان النص</div>
                  <div className="grid grid-cols-6 gap-2 mb-4">
                    {colors.map(c => (
                      <button 
                        key={c} 
                        onClick={() => { editor.chain().focus().setColor(c).run(); setHexInput(c); setShowColor(false); }} 
                        className="w-7 h-7 rounded-md border border-border hover:scale-125 transition-transform" 
                        style={{ backgroundColor: c }} 
                      />
                    ))}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground w-8">HEX</span>
                      <input 
                        type="text" 
                        value={hexInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHexInput(val);
                          if (/^#?[0-9A-Fa-f]{6}$/.test(val)) {
                            const hex = val.startsWith('#') ? val : `#${val}`;
                            editor.chain().focus().setColor(hex).run();
                            const rgb = hexToRgb(hex);
                            if (rgb) setRgbInput(rgb);
                          }
                        }}
                        className="flex-1 bg-muted border border-border rounded-lg px-2 py-1.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-primary uppercase text-foreground"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground w-8">RGB</span>
                      <div className="flex gap-1.5 flex-1">
                        {['r', 'g', 'b'].map((channel) => (
                          <input 
                            key={channel}
                            type="number" 
                            min="0" 
                            max="255"
                            value={rgbInput[channel as keyof typeof rgbInput]}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              const newRgb = { ...rgbInput, [channel]: val };
                              setRgbInput(newRgb);
                              const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
                              setHexInput(newHex);
                              editor.chain().focus().setColor(newHex).run();
                            }}
                            className="w-full bg-muted border border-border rounded-lg px-1 py-1 text-center text-[10px] focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => { editor.chain().focus().unsetColor().run(); setShowColor(false); }} 
                    className="w-full mt-4 text-[10px] font-black text-center py-2 bg-muted hover:bg-muted/80 rounded-lg text-muted-foreground hover:text-foreground transition-all border border-border arabic-kerning"
                  >
                    إلغاء اللون
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <MenuButton 
                onClick={() => {
                  setShowHighlight(!showHighlight);
                  setIsFormatOpen(false);
                  setIsAddOpen(false);
                  setShowColor(false);
                }} 
                isActive={editor.isActive('highlight')} 
                title="خلفية النص"
              >
                <Highlighter size={18} />
              </MenuButton>
              {showHighlight && (
                <div className="absolute top-full right-0 mt-2 p-4 bg-card border border-border rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.5)] z-[2000005] w-[280px]">
                  <div className="mb-3 px-2 py-1 text-[10px] font-black text-muted-foreground arabic-kerning">ألوان التمييز</div>
                  <div className="grid grid-cols-6 gap-2 mb-4">
                    {colors.map(c => (
                      <button 
                        key={c} 
                        onClick={() => { editor.chain().focus().toggleHighlight({ color: c }).run(); setHexInput(c); setShowHighlight(false); }} 
                        className="w-7 h-7 rounded-md border border-border hover:scale-125 transition-transform" 
                        style={{ backgroundColor: c }} 
                      />
                    ))}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground w-8">HEX</span>
                      <input 
                        type="text" 
                        value={hexInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHexInput(val);
                          if (/^#?[0-9A-Fa-f]{6}$/.test(val)) {
                            const hex = val.startsWith('#') ? val : `#${val}`;
                            editor.chain().focus().toggleHighlight({ color: hex }).run();
                            const rgb = hexToRgb(hex);
                            if (rgb) setRgbInput(rgb);
                          }
                        }}
                        className="flex-1 bg-muted border border-border rounded-lg px-2 py-1.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-primary uppercase text-foreground"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-muted-foreground w-8">RGB</span>
                      <div className="flex gap-1.5 flex-1">
                        {['r', 'g', 'b'].map((channel) => (
                          <input 
                            key={channel}
                            type="number" 
                            min="0" 
                            max="255"
                            value={rgbInput[channel as keyof typeof rgbInput]}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              const newRgb = { ...rgbInput, [channel]: val };
                              setRgbInput(newRgb);
                              const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
                              setHexInput(newHex);
                              editor.chain().focus().toggleHighlight({ color: newHex }).run();
                            }}
                            className="w-full bg-muted border border-border rounded-lg px-1 py-1 text-center text-[10px] focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => { editor.chain().focus().unsetHighlight().run(); setShowHighlight(false); }} 
                    className="w-full mt-4 text-[10px] font-black text-center py-2 bg-muted hover:bg-muted/80 rounded-lg text-muted-foreground hover:text-foreground transition-all border border-border arabic-kerning"
                  >
                    إزالة الخلفية
                  </button>
                </div>
              )}
            </div>

            <div className="w-px h-6 bg-border mx-1" />

            <MenuButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Bold"><Bold size={18} /></MenuButton>
            <MenuButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Italic"><Italic size={18} /></MenuButton>
            <MenuButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Underline"><UnderlineIcon size={18} /></MenuButton>
            <MenuButton 
              onClick={() => editor.chain().focus().toggleStrike().run()} 
              isActive={editor.isActive('strike')}
              title="Strikethrough"
            >
              <Strikethrough size={18} />
            </MenuButton>

            <div className="w-px h-6 bg-border mx-1" />

            <MenuButton onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Align Left"><AlignLeft size={18} /></MenuButton>
            <MenuButton onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Align Center"><AlignCenter size={18} /></MenuButton>
            <MenuButton onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Align Right"><AlignRight size={18} /></MenuButton>
            <MenuButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} isActive={editor.isActive({ textAlign: 'justify' })} title="Align Justify"><AlignJustify size={18} /></MenuButton>

            <div className="w-px h-6 bg-border mx-1" />

            <MenuButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Bullet List"><List size={18} /></MenuButton>
            <MenuButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} title="Ordered List"><ListOrdered size={18} /></MenuButton>
            <MenuButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive('blockquote')} title="Blockquote"><Quote size={18} /></MenuButton>

            <div className="w-px h-6 bg-border mx-1" />

            <MenuButton onClick={setLink} isActive={editor.isActive('link')} title="Insert Link"><LinkIcon size={18} /></MenuButton>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(!isAddOpen);
                  setIsFormatOpen(false);
                  setShowColor(false);
                  setShowHighlight(false);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 rounded-xl text-xs font-black text-primary border border-primary/20 transition-all font-sans"
              >
                <Plus size={16} />
                إضافة محتوى
                <ChevronDown size={14} className={`transition-transform duration-300 ${isAddOpen ? 'rotate-180' : ''}`} />
              </button>
              {isAddOpen && (
                <div className="absolute top-full right-0 mt-2 w-72 bg-card border border-border rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.5)] z-[2000005] p-2 overflow-hidden animate-in fade-in slide-in-from-top-2 border-primary/20">
                  <div className="mb-2 px-3 py-2 text-[10px] font-black text-muted-foreground opacity-50 arabic-kerning">إدراج وسائط ومحتوى</div>
                  
                  <div className="grid grid-cols-1 gap-1">
                    <button onClick={addImage} className="flex items-center gap-3 w-full text-right px-4 py-3 hover:bg-primary/10 hover:text-primary rounded-xl text-xs font-bold transition-all group">
                      <div className="p-2 bg-muted group-hover:bg-primary/20 rounded-lg transition-colors">
                        <ImageIcon size={16} />
                      </div>
                      <div className="flex flex-col text-right">
                        <span>إدراج صورة</span>
                        <span className="text-[9px] opacity-50 font-medium">من مكتبة الوسائط</span>
                      </div>
                    </button>

                    <button onClick={() => { editor.chain().focus().setImageSlider({ images: [] }).run(); setIsAddOpen(false); }} className="flex items-center gap-3 w-full text-right px-4 py-3 hover:bg-primary/10 hover:text-primary rounded-xl text-xs font-bold transition-all group">
                      <div className="p-2 bg-muted group-hover:bg-primary/20 rounded-lg transition-colors">
                        <GalleryHorizontal size={16} />
                      </div>
                      <div className="flex flex-col text-right">
                        <span>ألبوم صور (Slider)</span>
                        <span className="text-[9px] opacity-50 font-medium">مجموعة من الصور المتنقلة</span>
                      </div>
                    </button>

                    <button onClick={addSocialEmbed} className="flex items-center gap-3 w-full text-right px-4 py-3 hover:bg-primary/10 hover:text-primary rounded-xl text-xs font-bold transition-all group">
                      <div className="p-2 bg-muted group-hover:bg-primary/20 rounded-lg transition-colors">
                        <Video size={16} />
                      </div>
                      <div className="flex flex-col text-right">
                        <span>فيديو يوتيوب</span>
                        <span className="text-[9px] opacity-50 font-medium">YouTube Embed</span>
                      </div>
                    </button>

                    <div className="h-px bg-border my-2 mx-2" />

                    <button onClick={addForm} className="flex items-center gap-3 w-full text-right px-4 py-3 hover:bg-primary/10 hover:text-primary rounded-xl text-xs font-bold transition-all group">
                      <div className="p-2 bg-muted group-hover:bg-primary/20 rounded-lg transition-colors">
                        <FormInput size={16} />
                      </div>
                      <div className="flex flex-col text-right">
                        <span>إدراج نموذج (Form)</span>
                        <span className="text-[9px] opacity-50 font-medium">خرائط، استبيانات، نماذج اتصال</span>
                      </div>
                    </button>

                    <button onClick={() => { editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(); setIsAddOpen(false); }} className="flex items-center gap-3 w-full text-right px-4 py-3 hover:bg-primary/10 hover:text-primary rounded-xl text-xs font-bold transition-all group">
                      <div className="p-2 bg-muted group-hover:bg-primary/20 rounded-lg transition-colors">
                        <TableIcon size={16} />
                      </div>
                      <div className="flex flex-col text-right">
                        <span>إدراج جدول</span>
                        <span className="text-[9px] opacity-50 font-medium">جدول بيانات 3×3</span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-grow" />
            
            <div className="flex items-center gap-0.5">
              <MenuButton onClick={() => editor.chain().focus().undo().run()} title="Undo"><Undo size={18} /></MenuButton>
              <MenuButton onClick={() => editor.chain().focus().redo().run()} title="Redo"><Redo size={18} /></MenuButton>
            </div>
          </div>

          <div 
            className={`prose prose-lg dark:prose-invert max-w-none outline-none editor-content scrollbar-hide cursor-text transition-all duration-500 flex-grow arabic-kerning ${
              isFullscreen 
                ? 'w-full max-w-7xl mx-auto py-24 px-12 bg-card shadow-[0_50px_100px_rgba(0,0,0,0.1)] dark:shadow-[0_50px_100px_rgba(0,0,0,0.6)] my-16 rounded-[40px] border border-border' 
                : 'p-8 min-h-[600px]'
            }`}
            onClick={() => editor.chain().focus().run()}
          >
            <EditorContent editor={editor} className="min-h-full" />
            
            {/* Floating Bubble Menu */}
            {editor && (
              <BubbleMenu editor={editor} options={{ placement: 'top', offset: 8 }}>
                <div className="flex items-center gap-1 p-1.5 bg-card border border-border rounded-2xl shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
                  <MenuButton 
                    onClick={() => editor.chain().focus().toggleBold().run()} 
                    isActive={editor.isActive('bold')} 
                    title="Bold"
                    className="p-1.5"
                  >
                    <Bold size={14} />
                  </MenuButton>
                  <MenuButton 
                    onClick={() => editor.chain().focus().toggleItalic().run()} 
                    isActive={editor.isActive('italic')} 
                    title="Italic"
                    className="p-1.5"
                  >
                    <Italic size={14} />
                  </MenuButton>
                  <MenuButton 
                    onClick={() => editor.chain().focus().toggleUnderline().run()} 
                    isActive={editor.isActive('underline')} 
                    title="Underline"
                    className="p-1.5"
                  >
                    <UnderlineIcon size={14} />
                  </MenuButton>
                  <div className="w-px h-4 bg-border mx-1" />
                  <MenuButton 
                    onClick={setLink} 
                    isActive={editor.isActive('link')} 
                    title="Link"
                    className="p-1.5"
                  >
                    <LinkIcon size={14} />
                  </MenuButton>
                  {editor.isActive('image') && (
                    <>
                      <div className="w-px h-4 bg-border mx-1" />
                      <button
                        onClick={() => {
                          const previousAlt = editor.getAttributes('image').alt;
                          const alt = window.prompt(locale === 'ar' ? 'أدخل النص البديل للصورة (SEO):' : 'Enter image alt text (SEO):', previousAlt);
                          if (alt !== null) {
                            editor.chain().focus().updateAttributes('image', { alt }).run();
                          }
                        }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                          editor.getAttributes('image').alt 
                            ? 'text-emerald-500 bg-emerald-500/10 border border-emerald-500/20' 
                            : 'text-amber-500 bg-amber-500/10 border border-amber-500/20 animate-pulse'
                        }`}
                      >
                        <Accessibility size={14} />
                        {editor.getAttributes('image').alt ? (isRtl ? 'تعديل النص البديل' : 'Edit Alt Text') : (isRtl ? 'إضافة نص بديل (هام للـ SEO)' : 'Add Alt Text (SEO Critical)')}
                      </button>
                    </>
                  )}
                </div>
              </BubbleMenu>
            )}
          </div>

          {isFullscreen && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-3 bg-card/90 backdrop-blur-2xl border border-border rounded-2xl shadow-2xl z-[2000003] animate-in slide-in-from-bottom-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground underline decoration-primary decoration-2 underline-offset-4">Focus Mode</span>
              <div className="w-px h-4 bg-border" />
              <button 
                onClick={() => setIsFullscreen(false)}
                className="text-[10px] font-black text-primary hover:text-white transition-colors arabic-kerning"
              >
                Exit (Esc)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="relative p-0 flex-grow">
          <textarea
            value={codeContent}
            onChange={handleCodeChange}
            className="w-full h-full min-h-[600px] p-8 bg-black text-emerald-400 font-mono text-sm border-none focus:ring-0 resize-none outline-none leading-relaxed"
            placeholder="<html>...</html>"
          />
          <div className="absolute top-4 right-4 text-[10px] font-black uppercase tracking-widest text-emerald-500/30">
            Source Code Mode
          </div>
        </div>
      )}

      <style jsx global>{`
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: right;
          color: var(--muted-foreground);
          opacity: 0.3;
          pointer-events: none;
          height: 0;
          font-style: italic;
          text-align: right;
          width: 100%;
        }
        .ProseMirror { outline: none !important; }
        .ProseMirror blockquote {
          border-right: 4px solid var(--primary);
          border-left: none;
          padding: 2rem;
          margin: 3rem 0;
          background: var(--muted);
          font-style: italic;
          border-radius: 0 1.5rem 1.5rem 0;
        }
        .ProseMirror pre {
          background: #0f172a;
          color: #94a3b8;
          padding: 2rem;
          border-radius: 1.5rem;
          font-family: 'Fira Code', monospace;
          margin: 3rem 0;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .ProseMirror code {
          background: var(--primary);
          opacity: 0.1;
          color: var(--primary);
          padding: 0.2rem 0.5rem;
          border-radius: 0.5rem;
          font-weight: 700;
        }
        .ProseMirror h1 { font-weight: 900; font-size: 3.5rem; margin-bottom: 2.5rem; line-height: 1.2; color: var(--foreground); }
        .ProseMirror h2 { font-weight: 900; font-size: 2.5rem; margin-bottom: 2rem; line-height: 1.3; color: var(--foreground); }
        .ProseMirror h3 { font-weight: 800; font-size: 2rem; margin-bottom: 1.5rem; color: var(--foreground); }
        .ProseMirror p { line-height: 1.8; margin-bottom: 1.8rem; color: var(--foreground); font-size: 1.15rem; }
        .ProseMirror ul, .ProseMirror ol { margin-bottom: 2rem; padding-right: 2rem; }
        .ProseMirror li { margin-bottom: 1rem; }
        
          text-align: right !important;
          width: 100%;
        }

        .editor-content {
          min-height: 600px;
          cursor: text;
        }
      `}</style>
    </div>
  );

  return (
    <>
      {isFullscreen ? <Portal>{editorLayout}</Portal> : editorLayout}
      <MediaLibraryModal 
        isOpen={isMediaLibraryOpen}
        onClose={() => setIsMediaLibraryOpen(false)}
        onSelect={onMediaSelect}
      />

      {/* Custom Insertion Modal */}
      {insertionType && (
        <Portal>
          <div className="fixed inset-0 z-[10000000] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-300" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <div className="w-full max-w-lg bg-card border border-border rounded-[2.5rem] shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-primary/10 rounded-2xl text-primary">
                    {insertionType === 'social' ? <Share2 size={24} /> : <FormInput size={24} />}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-foreground">{insertionType === 'social' ? 'تضمين سوشيال ميديا' : 'إدراج نموذج'}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{insertionType === 'social' ? 'أدخل رابط (YouTube, X, FB, Instagram, TikTok)' : 'أدخل الشورت كود الخاص بالنموذج'}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <input 
                    type="text"
                    autoFocus
                    value={insertionValue}
                    onChange={(e) => setInsertionValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && insertionValue && (insertionType !== 'social' || isValidUrl)) handleInsert();
                      if (e.key === 'Escape') setInsertionType(null);
                    }}
                    placeholder={insertionType === 'social' ? 'https://...' : '[form id="123"]'}
                    className={`w-full bg-muted border-2 rounded-2xl p-4 text-sm font-bold outline-none transition-all shadow-inner text-foreground ${
                      insertionType === 'social' && insertionValue && !isValidUrl 
                        ? 'border-red-500/50 focus:border-red-500' 
                        : 'border-border focus:border-primary/50'
                    }`}
                  />
                  {insertionType === 'social' && insertionValue && !isValidUrl && (
                    <p className="text-[10px] font-bold text-red-500 mr-2">يرجى إدخال رابط صحيح</p>
                  )}
                  
                  <div className="flex gap-3">
                    <button 
                      onClick={handleInsert}
                      disabled={!insertionValue || (insertionType === 'social' && !isValidUrl)}
                      className="flex-1 py-4 bg-primary text-primary-foreground rounded-2xl font-black text-[10px] shadow-lg shadow-primary/20 hover:shadow-primary/40 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none arabic-kerning"
                    >
                      إدراج المحتوى
                    </button>
                    <button 
                      onClick={() => setInsertionType(null)}
                      className="px-8 py-4 bg-muted text-muted-foreground rounded-2xl font-black text-[10px] hover:text-foreground transition-all arabic-kerning"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
