import { Editor, Range } from '@tiptap/core'
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'

export interface SuggestionItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  command: (props: { editor: Editor; range: Range }) => void;
}

export interface SuggestionListProps {
  items: SuggestionItem[];
  command: (item: SuggestionItem) => void;
  editor: Editor;
}

export interface SuggestionListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

const SuggestionList = forwardRef<SuggestionListRef, SuggestionListProps>((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const selectItem = (index: number) => {
    const item = props.items[index]
    if (item) {
      props.command(item)
    }
  }

  const upHandler = () => {
    setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length)
  }

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length)
  }

  const enterHandler = () => {
    selectItem(selectedIndex)
  }

  // Reset selected index when items change, but use microtask or similar if needed.
  // Actually, for a simple list, useEffect is fine but let's avoid the lint warning if possible
  // by using a stable reference or just ignoring if it's correct for the logic.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedIndex(0);
  }, [props.items]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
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
    <div className="bg-card border border-border rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.4)] overflow-hidden min-w-[240px] p-1 flex flex-col animate-in fade-in zoom-in-95 duration-200">
      {props.items.length
        ? props.items.map((item, index) => (
          <button
            className={`flex items-center gap-3 w-full text-right px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
              index === selectedIndex ? 'bg-primary text-primary-foreground shadow-lg' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
            key={index}
            onClick={() => selectItem(index)}
          >
            <div className={`p-2 rounded-lg ${index === selectedIndex ? 'bg-white/20' : 'bg-muted'}`}>
              {item.icon}
            </div>
            <div className="flex flex-col items-start text-right">
              <span className="leading-none">{item.title}</span>
              <span className={`text-[9px] mt-1 opacity-60 font-medium ${index === selectedIndex ? 'text-white' : ''}`}>
                {item.description}
              </span>
            </div>
          </button>
        ))
        : <div className="p-4 text-xs text-muted-foreground italic text-center">لا توجد نتائج مطابقة...</div>
      }
    </div>
  )
})

SuggestionList.displayName = 'SuggestionList'

export default SuggestionList
