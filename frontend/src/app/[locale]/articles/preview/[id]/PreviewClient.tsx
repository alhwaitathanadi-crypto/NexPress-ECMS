"use client";

import { useEffect, useState } from 'react';

import { useSocket } from '@/context/SocketContext';

import PublicArticlePage from '../../[slug]/PublicArticlePage';

interface PreviewClientProps {
  initialArticle: any;
  articleId: string;
}

export default function PreviewClient({ initialArticle, articleId }: PreviewClientProps) {
  const [article, setArticle] = useState(initialArticle);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    // Join the preview room for this article
    socket.emit('join-article-preview', articleId);

    // Listen for live updates
    socket.on('article:preview-update', (updatedArticle: any) => {
      console.log('Received live preview update:', updatedArticle);
      setArticle(updatedArticle);
    });

    return () => {
      socket.emit('leave-article-preview', articleId);
      socket.off('article:preview-update');
    };
  }, [socket, articleId]);

  return <PublicArticlePage article={article} slug={article?.slug || 'preview'} />;
}
