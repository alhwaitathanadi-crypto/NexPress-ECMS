'use client';

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'

export interface MentionListProps {
  items: any[]
  command: (props: any) => void
}

export interface MentionListRef {
    onKeyDown: (props: { event: KeyboardEvent }) => boolean
}

const MentionList = forwardRef<MentionListRef, MentionListProps>((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const selectItem = (index: number) => {
    const item = props.items[index]

    if (item) {
      props.command({ id: item.id, label: item.fullName })
    }
  }

  const upHandler = () => {
    setSelectedIndex(((selectedIndex + props.items.length) - 1) % props.items.length)
  }

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length)
  }

  const enterHandler = () => {
    selectItem(selectedIndex)
  }

  useEffect(() => setSelectedIndex(0), [props.items])

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        upHandler()
        return true
      }

      if (event.key === 'ArrowDown') {
        downHandler()
        return true
      }

      if (event.key === 'Enter') {
        enterHandler()
        return true
      }

      return false
    },
  }))

  return (
    <div className="bg-card border border-border rounded-2xl shadow-2xl p-2 overflow-hidden min-w-[240px] animate-in fade-in zoom-in-95 duration-200">
      {props.items.length
        ? props.items.map((item, index) => (
          <button
            className={`flex items-center gap-3 w-full text-right px-4 py-2.5 rounded-xl text-sm transition-all ${
              index === selectedIndex ? 'bg-primary text-primary-foreground shadow-lg scale-[1.02]' : 'hover:bg-muted text-foreground'
            }`}
            key={index}
            onClick={() => selectItem(index)}
          >
            <div className={`w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black ${index === selectedIndex ? 'bg-white/20 text-white' : 'text-primary'}`}>
              {item.fullName?.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col text-right">
              <span className="font-black text-xs">{item.fullName}</span>
              <span className={`text-[9px] font-medium opacity-60 ${index === selectedIndex ? 'text-white' : ''}`}>{item.email}</span>
            </div>
          </button>
        ))
        : <div className="p-4 text-xs font-bold text-muted-foreground text-center arabic-kerning opacity-50">لا يوجد مستخدمون مطابقون</div>
      }
    </div>
  )
})

MentionList.displayName = 'MentionList'

export default MentionList
