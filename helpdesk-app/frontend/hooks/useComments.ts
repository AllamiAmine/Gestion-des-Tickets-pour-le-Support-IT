import { useState, useEffect } from 'react';
import { Comment } from '@/lib/types';
import { ticketDetailsApi } from '@/lib/api';

interface UseCommentsState {
  comments: Comment[];
  loading: boolean;
  error: string | null;
}

export function useComments(ticketId: number) {
  const [state, setState] = useState<UseCommentsState>({
    comments: [],
    loading: true,
    error: null
  });

  const fetchComments = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      const response = await ticketDetailsApi.getComments(ticketId);
      setState({
        comments: response.data,
        loading: false,
        error: null
      });
    } catch (error: any) {
      setState({
        comments: [],
        loading: false,
        error: error.response?.data?.message || 'Failed to load comments'
      });
    }
  };

  const refreshComments = () => {
    fetchComments();
  };

  // Optimistically add a comment
  const addCommentOptimistic = (comment: Omit<Comment, 'id'>) => {
    const optimisticComment: Comment = {
      ...comment,
      id: Date.now(), // Temporary ID
    };
    
    setState(prev => ({
      ...prev,
      comments: [optimisticComment, ...prev.comments]
    }));

    return optimisticComment.id;
  };

  // Remove optimistic comment (on error)
  const removeOptimisticComment = (tempId: number) => {
    setState(prev => ({
      ...prev,
      comments: prev.comments.filter(comment => comment.id !== tempId)
    }));
  };

  // Update comment with real data from server
  const updateOptimisticComment = (tempId: number, realComment: Comment) => {
    setState(prev => ({
      ...prev,
      comments: prev.comments.map(comment => 
        comment.id === tempId ? realComment : comment
      )
    }));
  };

  useEffect(() => {
    if (ticketId) {
      fetchComments();
    }
  }, [ticketId]);

  return {
    comments: state.comments,
    loading: state.loading,
    error: state.error,
    refreshComments,
    addCommentOptimistic,
    removeOptimisticComment,
    updateOptimisticComment
  };
}
