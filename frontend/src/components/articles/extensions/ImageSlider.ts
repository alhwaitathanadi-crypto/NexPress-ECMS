import { Node, mergeAttributes, CommandProps } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';

import ImageSliderView from './ImageSliderView';

export interface ImageSliderOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    imageSlider: {
      /**
       * Add an image slider
       */
      setImageSlider: (options: { images: { src: string; alt?: string }[] }) => ReturnType;
    };
  }
}

export const ImageSlider = Node.create<ImageSliderOptions>({
  name: 'imageSlider',

  group: 'block',

  atom: true,

  addAttributes() {
    return {
      images: {
        default: [],
        parseHTML: (element: HTMLElement) => {
          const imagesStr = element.getAttribute('data-images');
          return imagesStr ? JSON.parse(imagesStr) : [];
        },
        renderHTML: (attributes: Record<string, unknown>) => ({
          'data-images': JSON.stringify(attributes.images),
        }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="image-slider"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'image-slider' })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageSliderView);
  },

  addCommands() {
    return {
      setImageSlider: (options: { images: { src: string; alt?: string }[] }) => (props: CommandProps) => {
        return props.chain()
          .insertContent({
            type: this.name,
            attrs: options,
          })
          .run();
      },
    };
  },
});
