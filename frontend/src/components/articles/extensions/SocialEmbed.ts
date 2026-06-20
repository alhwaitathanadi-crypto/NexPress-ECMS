import { Node, mergeAttributes, CommandProps } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';

import SocialEmbedView from './SocialEmbedView';

export interface SocialEmbedOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    socialEmbed: {
      /**
       * Add a social media embed
       */
      setSocialEmbed: (options: { url: string }) => ReturnType;
    };
  }
}

export const SocialEmbed = Node.create<SocialEmbedOptions>({
  name: 'socialEmbed',

  group: 'block',

  atom: true,

  addAttributes() {
    return {
      url: {
        default: null,
      },
      platform: {
        default: 'generic',
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="social-embed"]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'social-embed' })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(SocialEmbedView);
  },

  addCommands() {
    return {
      setSocialEmbed: (options: { url: string }) => ({ chain }: CommandProps) => {
        let platform = 'generic';
        const url = options.url;

        if (url.includes('youtube.com') || url.includes('youtu.be')) {
          platform = 'youtube';
        } else if (url.includes('twitter.com') || url.includes('x.com')) {
          platform = 'x';
        } else if (url.includes('instagram.com')) {
          platform = 'instagram';
        } else if (url.includes('facebook.com')) {
          platform = 'facebook';
        } else if (url.includes('tiktok.com')) {
          platform = 'tiktok';
        }

        return chain()
          .insertContent({
            type: this.name,
            attrs: { url, platform },
          })
          .run();
      },
    };
  },
});
