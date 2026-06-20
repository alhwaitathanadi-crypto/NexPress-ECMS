import { Extension, Editor, Range } from '@tiptap/core'
import { ReactRenderer } from '@tiptap/react'
import Suggestion from '@tiptap/suggestion'
import {
  FileText,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Layout,
  Code,
  Image as ImageIcon,
  Minus,
  Table as TableIcon,
  Video,
} from 'lucide-react'
import React from 'react'
import tippy, { Instance as TippyInstance, Props as TippyProps } from 'tippy.js'

import SuggestionList, { SuggestionItem, SuggestionListRef, SuggestionListProps } from './SuggestionList'

export default Extension.create({
  name: 'slashCommand',

  addOptions() {
    return {
      suggestion: {
        char: '/',
        command: ({ editor, range, props }: { editor: Editor; range: Range; props: { command: (props: { editor: Editor; range: Range }) => void } }) => {
          props.command({ editor, range })
        },
      },
    }
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ]
  },
})

export const getSuggestionItems = ({ query }: { query: string }) => {
  return [
    {
      title: 'فقرة نصية',
      description: 'نص عادي للكتابة',
      icon: <FileText size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).setParagraph().run()
      },
    },
    {
      title: 'عنوان رئيسي 1',
      description: 'أكبر حجم للعنوان',
      icon: <Heading1 size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).setNode('heading', { level: 1 }).run()
      },
    },
    {
      title: 'عنوان رئيسي 2',
      description: 'عنوان للمقاطع الرئيسية',
      icon: <Heading2 size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run()
      },
    },
    {
      title: 'عنوان 3',
      description: 'عنوان فرعي',
      icon: <Heading3 size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).setNode('heading', { level: 3 }).run()
      },
    },
    {
      title: 'قائمة نقطية',
      description: 'قائمة عادية بالنقاط',
      icon: <List size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run()
      },
    },
    {
      title: 'قائمة رقمية',
      description: 'قائمة مرقمة بالتسلسل',
      icon: <ListOrdered size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run()
      },
    },
    {
      title: 'اقتباس',
      description: 'إدراج نص كمقولة أو اقتباس',
      icon: <Quote size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).toggleBlockquote().run()
      },
    },
    {
      title: 'إدراج صورة',
      description: 'من مكتبة الوسائط',
      icon: <ImageIcon size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).run()
        // Trigger media library
        window.dispatchEvent(new CustomEvent('tiptap-open-media-library', { detail: { pos: range.from } }))
      },
    },
    {
      title: 'ألبوم صور (Slider)',
      description: 'مجموعة صور متنقلة',
      icon: <Layout size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).setImageSlider({ images: [] }).run()
      },
    },
    {
      title: 'تضمين خارجي',
      description: 'YouTube, X, Facebook',
      icon: <Code size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).run()
        // Here we'd ideally trigger the social embed modal
        // For simplicity, we trigger the click of the social button in TipTapEditor if possible
        window.dispatchEvent(new CustomEvent('tiptap-open-social-embed', { detail: { pos: range.from } }))
      },
    },
    {
      title: 'جدول',
      description: 'إدراج جدول بيانات 3×3',
      icon: <TableIcon size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
      },
    },
    {
      title: 'YouTube',
      description: 'إدراج فيديو من يوتيوب',
      icon: <Video size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).run()
        window.dispatchEvent(new CustomEvent('tiptap-open-social-embed', { detail: { pos: range.from } }))
      },
    },
    {
      title: 'فاصل',
      description: 'خط فاصل',
      icon: <Minus size={14} />,
      command: ({ editor, range }: { editor: Editor; range: Range }) => {
        editor.chain().focus().deleteRange(range).setHorizontalRule().run()
      },
    },
  ].filter(item => item.title.toLowerCase().startsWith(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase())) as SuggestionItem[]
}

export const renderItems = () => {
  let component: ReactRenderer<SuggestionListRef, SuggestionListProps> | null = null
  let popup: TippyInstance<TippyProps>[] | null = null

  return {
    onStart: (props: { editor: Editor; clientRect: unknown; items: SuggestionItem[] }) => {
      component = new ReactRenderer(SuggestionList, {
        props,
        editor: props.editor,
      })

      if (!props.clientRect) {
        return
      }

      popup = tippy('body', {
        getReferenceClientRect: () => props.clientRect as DOMRect,
        appendTo: () => document.body,
        content: (component as ReactRenderer).element,
        showOnCreate: true,
        interactive: true,
        trigger: 'manual',
        placement: 'bottom-start',
      })
    },

    onUpdate(props: { editor: Editor; clientRect: unknown; items: SuggestionItem[] }) {
      component?.updateProps(props)

      if (!props.clientRect) {
        return
      }

      popup?.[0]?.setProps({
        getReferenceClientRect: () => props.clientRect as DOMRect,
      })
    },

    onKeyDown(props: { event: KeyboardEvent }) {
      if (props.event.key === 'Escape') {
        popup?.[0]?.hide()
        return true
      }

      return (component?.ref as SuggestionListRef | null)?.onKeyDown(props)
    },

    onExit() {
      popup?.[0]?.destroy()
      component?.destroy()
    },
  }
}
