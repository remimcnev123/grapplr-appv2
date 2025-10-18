import React, { createContext, useContext, useState } from 'react';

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
  createChallenge: (targetName: string, gym: string, message?: string) => void;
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

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [challenges, setChallenges] = useState<Challenge[]>(MOCK_CHALLENGES);

  const addPost = (content: string) => {
    const newPost: Post = {
      id: `${Date.now()}`,
      authorName: 'You',
      authorBelt: 'White Belt',
      content,
      timeAgo: 'Just now',
      likes: 0,
      likedByUser: false,
      comments: []
    };
    setPosts(prev => [newPost, ...prev]);
  };

  const toggleLike = (postId: string) => {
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
  };

  const addComment = (postId: string, content: string) => {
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
  };

  const createChallenge = (targetName: string, gym: string, message?: string) => {
    const newChallenge: Challenge = {
      id: `${Date.now()}`,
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
  };

  const respondToChallenge = (challengeId: string, accept: boolean) => {
    setChallenges(prev => prev.map(ch => {
      if (ch.id === challengeId) {
        return { ...ch, status: accept ? 'accepted' : 'declined' };
      }
      return ch;
    }));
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
