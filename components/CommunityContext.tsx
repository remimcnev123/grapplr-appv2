import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SupabaseCommunity from '@/database/supabaseCommunityService';
import { useAuth } from './AuthContext';

export type Post = {
  id: string;
  authorName: string;
  authorBelt: string;
  content: string;
  timeAgo: string;
  likes: number;
  likedByUser: boolean;
  comments: Comment[];
};

export type Comment = {
  id: string;
  authorName: string;
  content: string;
  timeAgo: string;
};

export type Challenge = {
  id: string;
  challengerName: string;
  challengerBelt: string;
  targetName: string;
  gym: string;
  distance: string;
  timeAgo: string;
  status: 'pending' | 'accepted' | 'declined';
  message?: string;
};

export type CommunityContextType = {
  posts: Post[];
  challenges: Challenge[];
  addPost: (content: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  createChallenge: (targetId: string, targetName: string, gym: string, message?: string) => void;
  respondToChallenge: (challengeId: string, accept: boolean) => void;
};

const CommunityContext = createContext<CommunityContextType | undefined>(undefined);

const MOCK_POSTS: Post[] = [
  {
    id: '1',
    authorName: 'Marcus Silva',
    authorBelt: 'Purple Belt',
    content: 'Finally hit my first flying armbar in live rolling! 🔥 Been drilling this for months. Timing is everything!',
    timeAgo: '2h ago',
    likes: 24,
    likedByUser: false,
    comments: [
      { id: 'c1', authorName: 'Sarah J', content: 'Congrats! That takes serious practice', timeAgo: '1h ago' },
      { id: 'c2', authorName: 'David Kim', content: 'Any tips on the setup?', timeAgo: '45m ago' }
    ]
  },
  {
    id: '2',
    authorName: 'Sarah Johnson',
    authorBelt: 'Blue Belt',
    content: 'Morning training: guard retention for 90 minutes. My legs are dead but feeling the progress 💪 Who else loves spider guard?',
    timeAgo: '5h ago',
    likes: 18,
    likedByUser: true,
    comments: [
      { id: 'c3', authorName: 'Emma T', content: 'Spider guard gang! 🕷️', timeAgo: '3h ago' }
    ]
  },
  {
    id: '3',
    authorName: 'James Wilson',
    authorBelt: 'White Belt',
    content: 'Just survived my first live rolling session without tapping to the same person 5 times. Progress! 😅',
    timeAgo: '8h ago',
    likes: 31,
    likedByUser: false,
    comments: []
  },
  {
    id: '4',
    authorName: 'Emma Thompson',
    authorBelt: 'Blue Belt',
    content: 'Competed yesterday and got silver in my division! Lost to a tough opponent but learned so much. Already excited for the next one 🥈',
    timeAgo: '1d ago',
    likes: 42,
    likedByUser: true,
    comments: [
      { id: 'c4', authorName: 'Marcus Silva', content: 'Great job! What was your key takeaway?', timeAgo: '20h ago' },
      { id: 'c5', authorName: 'David Kim', content: 'Congrats Emma! 🔥', timeAgo: '18h ago' }
    ]
  }
];

const MOCK_CHALLENGES: Challenge[] = [
  {
    id: 'ch1',
    challengerName: 'Marcus Silva',
    challengerBelt: 'Purple Belt',
    targetName: 'You',
    gym: 'Alliance BJJ',
    distance: '2.5 km away',
    timeAgo: '1h ago',
    status: 'pending',
    message: 'Light rolling session? Want to work on spider guard passes'
  },
  {
    id: 'ch2',
    challengerName: 'David Kim',
    challengerBelt: 'Purple Belt',
    targetName: 'Sarah Johnson',
    gym: 'Roger Gracie Academy',
    distance: '1.8 km away',
    timeAgo: '3h ago',
    status: 'accepted'
  },
  {
    id: 'ch3',
    challengerName: 'Emma Thompson',
    challengerBelt: 'Blue Belt',
    targetName: 'James Wilson',
    gym: 'Checkmat London',
    distance: '4.2 km away',
    timeAgo: '1d ago',
    status: 'accepted',
    message: 'Looking for positional sparring partners!'
  }
];

const STORAGE_KEYS = {
  POSTS: '@grapplr_community_posts',
  CHALLENGES: '@grapplr_community_challenges'
};

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user } = useAuth();

  // Load data from Supabase on mount
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // Load from Supabase for cross-device sync
        const [supabasePosts, supabaseChallenges] = await Promise.all([
          SupabaseCommunity.getPosts(),
          SupabaseCommunity.getChallenges()
        ]);

        if (supabasePosts.length > 0) {
          setPosts(supabasePosts.map(p => ({
            id: p.id,
            authorName: p.authorName,
            authorBelt: p.authorBelt,
            content: p.content,
            timeAgo: formatTimeAgo(p.createdAt),
            likes: p.likesCount,
            likedByUser: p.likedByUser,
            comments: [] // Load separately if needed
          })));
        } else {
          // Fallback to mock data if no posts
          setPosts(MOCK_POSTS);
        }

        if (supabaseChallenges.length > 0) {
          setChallenges(supabaseChallenges.map(c => ({
            id: c.id,
            challengerName: c.challengerName,
            challengerBelt: c.challengerBelt,
            targetName: c.targetId === user.id ? 'You' : c.targetName,
            gym: c.challengerGym,
            distance: 'Nearby',
            timeAgo: formatTimeAgo(c.createdAt),
            status: c.status,
            message: c.message
          })));
        } else {
          setChallenges(MOCK_CHALLENGES);
        }

        setIsLoaded(true);
      } catch (error) {
        console.error('Failed to load community data:', error);
        // Fallback to mock data
        setPosts(MOCK_POSTS);
        setChallenges(MOCK_CHALLENGES);
        setIsLoaded(true);
      }
    };

    loadData();

    // Subscribe to new posts and challenges
    const postsChannel = SupabaseCommunity.subscribeToNewPosts((newPost) => {
      setPosts(prev => [{
        id: newPost.id,
        authorName: newPost.authorName,
        authorBelt: newPost.authorBelt,
        content: newPost.content,
        timeAgo: 'Just now',
        likes: 0,
        likedByUser: false,
        comments: []
      }, ...prev]);
    });

    const challengesChannel = SupabaseCommunity.subscribeToNewChallenges((newChallenge) => {
      setChallenges(prev => [{
        id: newChallenge.id,
        challengerName: newChallenge.challengerName,
        challengerBelt: newChallenge.challengerBelt,
        targetName: 'You',
        gym: newChallenge.challengerGym,
        distance: 'Nearby',
        timeAgo: 'Just now',
        status: newChallenge.status,
        message: newChallenge.message
      }, ...prev]);
    });

    return () => {
      postsChannel?.then(ch => ch?.unsubscribe());
      challengesChannel?.then(ch => ch?.unsubscribe());
    };
  }, [user]);

  // Helper function to format time ago
  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const addPost = async (content: string) => {
    try {
      // Create in Supabase
      await SupabaseCommunity.createPost(content);
      
      // Optimistically add to UI
      const newPost: Post = {
        id: `temp-${Date.now()}`,
        authorName: 'You',
        authorBelt: 'White Belt',
        content,
        timeAgo: 'Just now',
        likes: 0,
        likedByUser: false,
        comments: []
      };
      setPosts(prev => [newPost, ...prev]);

      // Reload to get real data
      setTimeout(async () => {
        const posts = await SupabaseCommunity.getPosts();
        setPosts(posts.map(p => ({
          id: p.id,
          authorName: p.authorName,
          authorBelt: p.authorBelt,
          content: p.content,
          timeAgo: formatTimeAgo(p.createdAt),
          likes: p.likesCount,
          likedByUser: p.likedByUser,
          comments: []
        })));
      }, 1000);
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  const toggleLike = async (postId: string) => {
    try {
      // Update in Supabase
      await SupabaseCommunity.toggleLike(postId);
      
      // Update UI optimistically
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            likes: p.likedByUser ? p.likes - 1 : p.likes + 1,
            likedByUser: !p.likedByUser
          };
        }
        return p;
      }));
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  const addComment = async (postId: string, content: string) => {
    try {
      // Add to Supabase
      await SupabaseCommunity.addComment(postId, content);
      
      // Update UI optimistically
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          const newComment: Comment = {
            id: `${Date.now()}`,
            authorName: 'You',
            content,
            timeAgo: 'Just now'
          };
          return {
            ...p,
            comments: [...p.comments, newComment]
          };
        }
        return p;
      }));
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const createChallenge = async (targetId: string, targetName: string, gym: string, message?: string) => {
    try {
      // Create in Supabase
      await SupabaseCommunity.createChallenge(targetId, message);
      
      // Update UI optimistically
      const newChallenge: Challenge = {
        id: `temp-${Date.now()}`,
        challengerName: 'You',
        challengerBelt: 'White Belt',
        targetName,
        gym,
        distance: 'Nearby',
        timeAgo: 'Just now',
        status: 'pending',
        message
      };
      setChallenges(prev => [newChallenge, ...prev]);
    } catch (error) {
      console.error('Failed to create challenge:', error);
    }
  };

  const respondToChallenge = async (challengeId: string, accept: boolean) => {
    try {
      // Update in Supabase
      await SupabaseCommunity.respondToChallenge(challengeId, accept);
      
      // Update UI
      setChallenges(prev => prev.map(ch => {
        if (ch.id === challengeId) {
          return { ...ch, status: accept ? 'accepted' : 'declined' };
        }
        return ch;
      }));
    } catch (error) {
      console.error('Failed to respond to challenge:', error);
    }
  };

  const value: CommunityContextType = {
    posts,
    challenges,
    addPost,
    toggleLike,
    addComment,
    createChallenge,
    respondToChallenge
  };

  return <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>;
}

export function useCommunity() {
  const ctx = useContext(CommunityContext);
  if (!ctx) throw new Error('useCommunity must be used within CommunityProvider');
  return ctx;
}
