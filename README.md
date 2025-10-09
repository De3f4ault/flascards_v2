# 🎨 FlashFlow Frontend Implementation Plan
## Card Carousel Design System with Next.js 14

---

## 📋 Table of Contents
1. [Design System Foundation](#design-system-foundation)
2. [Architecture Overview](#architecture-overview)
3. [Technology Stack Maximization](#technology-stack-maximization)
4. [Backend Communication Strategy](#backend-communication-strategy)
5. [Component Hierarchy](#component-hierarchy)
6. [Animation & Motion System](#animation-motion-system)
7. [State Management Strategy](#state-management-strategy)
8. [Implementation Phases](#implementation-phases)

---

## 1. Design System Foundation

### 1.1 Extended Color System

```css
/* Base Colors */
--color-primary: #667eea;              /* Core brand */
--color-primary-hover: #764ba2;        /* Interactive states */
--color-primary-light: #a5b4fc;        /* Accents */

/* Extended Palette (Auto-generated from primary) */
--color-primary-50: #f5f7ff;          /* Ultra-light backgrounds */
--color-primary-100: #e8ebff;         /* Subtle backgrounds */
--color-primary-200: #d1d6ff;         /* Borders, dividers */
--color-primary-300: #a5b4fc;         /* Light accents */
--color-primary-400: #8895f0;         /* Medium accents */
--color-primary-500: #667eea;         /* PRIMARY */
--color-primary-600: #5a6fd4;         /* Hover states */
--color-primary-700: #4e5fbe;         /* Active states */
--color-primary-800: #764ba2;         /* Deep purple */
--color-primary-900: #5e3c82;         /* Deepest shade */

/* Gradients */
--gradient-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--gradient-primary-hover: linear-gradient(135deg, #7c8ef0 0%, #8a5bb0 100%);
--gradient-radial: radial-gradient(circle at top right, #667eea, #764ba2);
--gradient-mesh: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
--gradient-animated: linear-gradient(270deg, #667eea, #764ba2, #f093fb);

/* Semantic Colors */
--color-success: #10b981;              /* Green for correct answers */
--color-success-light: #d1fae5;
--color-warning: #f59e0b;              /* Orange for warnings */
--color-warning-light: #fef3c7;
--color-error: #ef4444;                /* Red for errors */
--color-error-light: #fee2e2;
--color-info: #3b82f6;                 /* Blue for info */
--color-info-light: #dbeafe;

/* Neutrals (Dark Mode Support) */
--color-background: #ffffff;
--color-background-secondary: #f9fafb;
--color-background-tertiary: #f3f4f6;
--color-surface: #ffffff;
--color-border: #e5e7eb;
--color-text-primary: #111827;
--color-text-secondary: #6b7280;
--color-text-tertiary: #9ca3af;

/* Dark Mode Overrides */
[data-theme="dark"] {
  --color-background: #0f172a;
  --color-background-secondary: #1e293b;
  --color-background-tertiary: #334155;
  --color-surface: #1e293b;
  --color-border: #334155;
  --color-text-primary: #f1f5f9;
  --color-text-secondary: #cbd5e1;
  --color-text-tertiary: #94a3b8;
}
```

### 1.2 Typography System

```css
/* Font Families */
--font-display: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;

/* Font Sizes (Fluid Typography) */
--text-xs: clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);      /* 12-14px */
--text-sm: clamp(0.875rem, 0.825rem + 0.25vw, 1rem);       /* 14-16px */
--text-base: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);      /* 16-18px */
--text-lg: clamp(1.125rem, 1.05rem + 0.375vw, 1.25rem);    /* 18-20px */
--text-xl: clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem);        /* 20-24px */
--text-2xl: clamp(1.5rem, 1.35rem + 0.75vw, 1.875rem);     /* 24-30px */
--text-3xl: clamp(1.875rem, 1.65rem + 1.125vw, 2.25rem);   /* 30-36px */
--text-4xl: clamp(2.25rem, 1.95rem + 1.5vw, 3rem);         /* 36-48px */
--text-5xl: clamp(3rem, 2.5rem + 2.5vw, 4rem);             /* 48-64px */

/* Line Heights */
--leading-tight: 1.25;
--leading-snug: 1.375;
--leading-normal: 1.5;
--leading-relaxed: 1.625;
--leading-loose: 2;

/* Font Weights */
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
--font-extrabold: 800;
```

### 1.3 Spacing & Sizing System

```css
/* Spacing Scale (Based on 4px base unit) */
--space-0: 0;
--space-1: 0.25rem;    /* 4px */
--space-2: 0.5rem;     /* 8px */
--space-3: 0.75rem;    /* 12px */
--space-4: 1rem;       /* 16px */
--space-5: 1.25rem;    /* 20px */
--space-6: 1.5rem;     /* 24px */
--space-8: 2rem;       /* 32px */
--space-10: 2.5rem;    /* 40px */
--space-12: 3rem;      /* 48px */
--space-16: 4rem;      /* 64px */
--space-20: 5rem;      /* 80px */
--space-24: 6rem;      /* 96px */

/* Border Radius */
--radius-sm: 0.25rem;   /* 4px - Small elements */
--radius-md: 0.5rem;    /* 8px - Buttons, inputs */
--radius-lg: 0.75rem;   /* 12px - Cards */
--radius-xl: 1rem;      /* 16px - Large cards */
--radius-2xl: 1.5rem;   /* 24px - Hero sections */
--radius-full: 9999px;  /* Pills, avatars */

/* Shadows (Layered depth system) */
--shadow-xs: 0 1px 2px 0 rgba(102, 126, 234, 0.05);
--shadow-sm: 0 1px 3px 0 rgba(102, 126, 234, 0.1), 
             0 1px 2px -1px rgba(102, 126, 234, 0.1);
--shadow-md: 0 4px 6px -1px rgba(102, 126, 234, 0.1), 
             0 2px 4px -2px rgba(102, 126, 234, 0.1);
--shadow-lg: 0 10px 15px -3px rgba(102, 126, 234, 0.1), 
             0 4px 6px -4px rgba(102, 126, 234, 0.1);
--shadow-xl: 0 20px 25px -5px rgba(102, 126, 234, 0.1), 
             0 8px 10px -6px rgba(102, 126, 234, 0.1);
--shadow-2xl: 0 25px 50px -12px rgba(102, 126, 234, 0.25);
--shadow-glow: 0 0 20px rgba(102, 126, 234, 0.4);
--shadow-glow-hover: 0 0 30px rgba(118, 75, 162, 0.6);
```

---

## 2. Architecture Overview

### 2.1 Application Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  ┌──────────────────────────────────────────────────┐  │
│  │           Next.js 14 App Router Pages            │  │
│  │  (Server Components + Client Components)         │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                   Component Layer                        │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐   │
│  │  shadcn/ui  │  │   Custom    │  │  Animation   │   │
│  │ Components  │  │  Components │  │  Wrappers    │   │
│  └─────────────┘  └─────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                   Business Logic Layer                   │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐   │
│  │   Custom    │  │   Zustand   │  │   React      │   │
│  │   Hooks     │  │   Stores    │  │   Query      │   │
│  └─────────────┘  └─────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                   Data Access Layer                      │
│  ┌──────────────────────────────────────────────────┐  │
│  │              API Client (Axios)                   │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │  │
│  │  │   Auth   │  │  Decks   │  │    Study     │   │  │
│  │  │  Module  │  │  Module  │  │    Module    │   │  │
│  │  └──────────┘  └──────────┘  └──────────────┘   │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                   Flask REST API                         │
│           http://localhost:5000/api/v1                   │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Routing Strategy

```typescript
// Route Structure
/                          → Landing page (public)
/auth/login                → Login page (public)
/auth/register             → Registration page (public)

/dashboard                 → Main dashboard (protected)

/dashboard/decks           → Deck library (protected)
/dashboard/decks/new       → Create deck
/dashboard/decks/[id]      → View specific deck
/dashboard/decks/[id]/edit → Edit deck

/dashboard/study           → Study hub (protected)
/dashboard/study/[deckId]  → Active study session with carousel

/dashboard/documents       → Document library
/dashboard/chat            → AI chat interface
/dashboard/mc              → Multiple choice hub
/dashboard/profile         → User profile & settings

// Route Protection Strategy:
- Public routes: No auth required
- Protected routes: Wrapped in auth guard middleware
- Dynamic routes: Use Next.js 14 dynamic segments [id]
```

---

## 3. Technology Stack Maximization

### 3.1 Next.js 14 Features

```typescript
// App Router Features
├── Server Components (Default)
│   ├── Automatic code splitting
│   ├── Zero JavaScript to client by default
│   ├── Direct database/API access (if needed)
│   └── Streaming with Suspense
│
├── Client Components ('use client')
│   ├── Interactive components only
│   ├── Hooks (useState, useEffect, custom hooks)
│   ├── Event handlers
│   └── Browser APIs
│
├── Server Actions
│   ├── Form submissions without API routes
│   ├── Progressive enhancement
│   └── Optimistic UI updates
│
├── Parallel Routes & Intercepting Routes
│   ├── Modal overlays for deck creation
│   ├── Split dashboards (sidebar + main content)
│   └── Loading states per route segment
│
└── Metadata API
    ├── Dynamic page titles
    ├── Open Graph tags
    └── SEO optimization
```

### 3.2 React 18 Features

```typescript
// Concurrent Rendering
├── useTransition()
│   ├── Non-blocking state updates
│   ├── Smooth page transitions
│   └── Staggered card reveals
│
├── useDeferredValue()
│   ├── Debounced search inputs
│   ├── Delayed filtering
│   └── Performance optimization
│
├── Suspense Boundaries
│   ├── Code splitting
│   ├── Lazy loading components
│   ├── Streaming SSR
│   └── Skeleton loaders
│
└── Error Boundaries
    ├── Graceful error handling
    ├── Component-level fallbacks
    └── Error reporting
```

### 3.3 Tailwind CSS + CSS Variables

```typescript
// Hybrid Approach
├── Tailwind Utility Classes
│   ├── Rapid prototyping
│   ├── Consistent spacing
│   └── Responsive utilities
│
├── CSS Variables (Custom Properties)
│   ├── Dynamic theming
│   ├── Dark mode switching
│   ├── Color scheme generation
│   └── Runtime customization
│
└── CSS Modules (When needed)
    ├── Complex animations
    ├── Keyframe definitions
    └── Component-scoped styles
```

### 3.4 Framer Motion Integration

```typescript
// Animation Capabilities
├── Layout Animations
│   ├── Automatic FLIP animations
│   ├── Shared layout transitions
│   └── Card carousel morphing
│
├── Gesture Animations
│   ├── Drag interactions
│   ├── Swipe to flip cards
│   ├── Pan gestures
│   └── Pinch to zoom
│
├── Orchestration
│   ├── Staggered children
│   ├── Sequence animations
│   └── Timeline control
│
├── Viewport Animations
│   ├── Scroll-triggered reveals
│   ├── Parallax effects
│   └── Scroll-linked progress
│
└── Variants System
    ├── Reusable animation configs
    ├── State-based animations
    └── Responsive animations
```

---

## 4. Backend Communication Strategy

### 4.1 API Client Architecture

```typescript
// lib/api/client.ts - Axios Instance
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor (Add JWT token)
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken(); // From Zustand store
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor (Handle token refresh)
apiClient.interceptors.response.use(
  (response) => response.data, // Extract data
  async (error) => {
    const originalRequest = error.config;

    // Token expired - attempt refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        const newTokens = await refreshAccessToken(refreshToken);
        setTokens(newTokens);
        originalRequest.headers.Authorization = `Bearer ${newTokens.access_token}`;
        return apiClient(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);
```

### 4.2 React Query Integration

```typescript
// Caching & State Management Strategy

// Query Keys Structure
const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
  decks: {
    all: ['decks'],
    detail: (id: number) => ['decks', id],
    cards: (deckId: number) => ['decks', deckId, 'cards'],
    statistics: (deckId: number) => ['decks', deckId, 'statistics'],
  },
  study: {
    session: (sessionId: string) => ['study', sessionId],
    dueCards: (deckId: number) => ['study', 'due', deckId],
  },
  // ... more keys
};

// Query Configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,     // 5 minutes
      cacheTime: 10 * 60 * 1000,    // 10 minutes
      refetchOnWindowFocus: false,
      retry: 2,
    },
    mutations: {
      onError: (error) => {
        toast.error(error.message);
      },
    },
  },
});

// Prefetching Strategy
// - Prefetch deck list on dashboard mount
// - Prefetch cards when hovering over deck
// - Prefetch next due card during study session
```

### 4.3 Optimistic Updates

```typescript
// Example: Deck Creation with Optimistic UI

const createDeckMutation = useMutation({
  mutationFn: (data: CreateDeckInput) => decksApi.create(data),
  
  // Optimistic update
  onMutate: async (newDeck) => {
    await queryClient.cancelQueries({ queryKey: queryKeys.decks.all });
    
    const previousDecks = queryClient.getQueryData(queryKeys.decks.all);
    
    // Optimistically add deck with temporary ID
    queryClient.setQueryData(queryKeys.decks.all, (old: Deck[]) => [
      ...old,
      { ...newDeck, id: 'temp-' + Date.now(), card_count: 0 },
    ]);
    
    return { previousDecks };
  },
  
  // Rollback on error
  onError: (err, newDeck, context) => {
    queryClient.setQueryData(queryKeys.decks.all, context.previousDecks);
  },
  
  // Refetch on success
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.decks.all });
  },
});
```

### 4.4 WebSocket Strategy (Future Enhancement)

```typescript
// For Real-time Features
// - Live study session updates
// - Real-time chat streaming
// - Collaborative deck editing

const useWebSocket = (endpoint: string) => {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:5000${endpoint}`);
    
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setMessages((prev) => [...prev, message]);
    };
    
    setSocket(ws);
    return () => ws.close();
  }, [endpoint]);

  const send = (data: any) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(data));
    }
  };

  return { messages, send };
};
```

---

## 5. Component Hierarchy

### 5.1 Core Components

```
App Root
├── Providers
│   ├── ReactQueryProvider
│   ├── ThemeProvider
│   └── AuthProvider
│
├── Layout Components
│   ├── RootLayout (app/layout.tsx)
│   │   ├── Global styles
│   │   ├── Font loading
│   │   └── Metadata
│   │
│   ├── AuthLayout (auth/layout.tsx)
│   │   ├── Centered container
│   │   ├── Background gradient
│   │   └── Animated entry
│   │
│   └── DashboardLayout (dashboard/layout.tsx)
│       ├── Sidebar (collapsible)
│       ├── TopNavbar
│       ├── Breadcrumbs
│       └── Main content area
│
└── Page Components
    ├── Landing Page
    │   ├── Hero Section (with gradient mesh)
    │   ├── Features Grid
    │   ├── Testimonials Carousel
    │   └── CTA Section
    │
    ├── Auth Pages
    │   ├── Login Form
    │   └── Register Form
    │
    └── Dashboard Pages
        ├── Dashboard Home
        │   ├── Stats Cards (animated counters)
        │   ├── Recent Decks
        │   └── Study Progress Chart
        │
        ├── Deck Pages
        │   ├── Deck List (masonry grid)
        │   ├── Deck Detail
        │   └── Card Editor
        │
        └── Study Pages
            └── Card Carousel (main feature)
```

### 5.2 Card Carousel Component

```
<CardCarousel>
├── <CarouselContainer>
│   ├── Navigation Controls
│   │   ├── Previous Button
│   │   ├── Card Counter (3/20)
│   │   └── Next Button
│   │
│   ├── <FlashcardStack>
│   │   ├── <Card index={0} active={true}>
│   │   │   ├── <CardFront>
│   │   │   │   ├── Gradient background
│   │   │   │   ├── Content text
│   │   │   │   └── Flip indicator
│   │   │   │
│   │   │   └── <CardBack>
│   │   │       ├── Answer text
│   │   │       ├── Explanation
│   │   │       └── Quality buttons
│   │   │
│   │   ├── <Card index={1} queued={true}>
│   │   │   └── Scaled & offset behind
│   │   │
│   │   └── <Card index={2} queued={true}>
│   │       └── Further scaled & offset
│   │
│   ├── Progress Indicator
│   │   ├── Progress bar
│   │   ├── Time elapsed
│   │   └── Cards remaining
│   │
│   └── Quality Rating Panel
│       ├── Again (0)
│       ├── Hard (1)
│       ├── Good (3)
│       └── Easy (5)
│
└── Session Controls
    ├── Pause button
    ├── Settings dropdown
    └── End session button
```

---

## 6. Animation & Motion System

### 6.1 Card Carousel Animations

```typescript
// Card Flip Animation (3D Transform)
const cardFlipVariants = {
  front: {
    rotateY: 0,
    transition: {
      duration: 0.6,
      ease: [0.43, 0.13, 0.23, 0.96], // Custom cubic-bezier
    },
  },
  back: {
    rotateY: 180,
    transition: {
      duration: 0.6,
      ease: [0.43, 0.13, 0.23, 0.96],
    },
  },
};

// Card Swipe Gesture
const cardSwipeConstraints = {
  left: { x: -300 },   // Swipe left = "Again"
  right: { x: 300 },   // Swipe right = "Easy"
  up: { y: -200 },     // Swipe up = "Good"
};

// Stack Reordering Animation
const stackVariants = {
  active: {
    scale: 1,
    y: 0,
    zIndex: 3,
    opacity: 1,
    rotateZ: 0,
  },
  queued: (index: number) => ({
    scale: 1 - (index * 0.05),          // Shrink progressively
    y: index * 20,                       // Offset vertically
    zIndex: 3 - index,                   // Layer behind
    opacity: 1 - (index * 0.2),          // Fade slightly
    rotateZ: (Math.random() - 0.5) * 2,  // Subtle random rotation
  }),
  exiting: (direction: 'left' | 'right') => ({
    x: direction === 'left' ? -500 : 500,
    opacity: 0,
    rotateZ: direction === 'left' ? -15 : 15,
    transition: { duration: 0.4 },
  }),
};
```

### 6.2 Page Transition Animations

```typescript
// Route Change Animations
const pageVariants = {
  initial: {
    opacity: 0,
    y: 20,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.3,
      ease: 'easeIn',
    },
  },
};

// Staggered List Animation
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1, // 100ms delay between children
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0 },
};
```

### 6.3 Micro-interactions

```typescript
// Button Hover Effects
const buttonVariants = {
  rest: {
    scale: 1,
    boxShadow: 'var(--shadow-md)',
  },
  hover: {
    scale: 1.05,
    boxShadow: 'var(--shadow-glow-hover)',
    transition: {
      duration: 0.2,
      ease: 'easeOut',
    },
  },
  tap: {
    scale: 0.95,
  },
};

// Loading Spinner Animation
const spinnerVariants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Success Checkmark Animation
const checkmarkVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.5, ease: 'easeInOut' },
      opacity: { duration: 0.2 },
    },
  },
};
```

### 6.4 Scroll-based Animations

```typescript
// Parallax Scrolling
const useParallax = (ref: RefObject<HTMLElement>, speed: number = 0.5) => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, -1000 * speed]);
  return y;
};

// Fade-in on Scroll
const fadeInOnScrollVariants = {
  offscreen: {
    y: 50,
    opacity: 0,
  },
  onscreen: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

// Usage with IntersectionObserver
<motion.div
  initial="offscreen"
  whileInView="onscreen"
  viewport={{ once: true, amount: 0.3 }}
  variants={fadeInOnScrollVariants}
>
  Content
</motion.div>
```

---

## 7. State Management Strategy

### 7.1 Zustand Stores

```typescript
// Auth Store (Global)
interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  
  // Actions
  setUser: (user: User) => void;
  setTokens: (tokens: Tokens) => void;
  logout: () => void;
  
  // Computed
  isAuthenticated: boolean;
}

// UI Store (Global)
interface UIState {
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  
  // Actions
  toggleTheme: () => void;
  toggleSidebar: () => void;
  
  // Toast notifications
  toasts: Toast[];
  addToast: (toast: Toast) => void;
  removeToast: (id: string) => void;
}

// Study Session Store (Scoped)
interface StudyState {
  deckId: number | null;
  cards: Flashcard[];
  currentIndex: number;
  flippedState: boolean;
  sessionStartTime: Date | null;
  
  // Actions
  startSession: (deckId: number, cards: Flashcard[]) => void;
  flipCard: () => void;
  submitQuality: (quality: number) => void;
  nextCard: () => void;
  endSession: () => void;
  
  // Computed
  currentCard: Flashcard | null;
  progress: number;
  cardsRemaining: number;
  timeElapsed: number;
}
```

### 7.2 State Ownership Matrix

```
┌─────────────────────┬──────────────┬─────────────┬──────────────┐
│ State Type          │ Storage      │ Persistence │ Sync Strategy│
├─────────────────────┼──────────────┼─────────────┼──────────────┤
│ User Auth           │ Zustand      │ localStorage│ On mount     │
│ JWT Tokens          │ Zustand      │ localStorage│ On mount     │
│ Theme Preference    │ Zustand      │ localStorage│ On mount     │
│ Sidebar State       │ Zustand      │ localStorage│ On mount     │
│ Active Study Session│ Zustand      │ sessionStor │ On refresh   │
│ Server Data (Decks) │ React Query  │ Cache only  │ Auto refetch │
│ Form State          │ React Hook F │ None        │ N/A          │
│ Component UI State  │ useState     │ None        │ N/A          │
└─────────────────────┴──────────────┴─────────────┴──────────────┘
```

### 7.3 Data Flow Diagram

```
User Interaction
       ↓
   Component Event Handler
       ↓
   ┌──────────────────────┐
   │ Is it server data?   │
   └──────────────────────┘
       ↓           ↓
     YES          NO
       ↓           ↓
   React Query   Zustand Store
   Mutation      Action
       ↓           ↓
   API Call      Local Update
       ↓           ↓
   Backend       Component
       ↓          Re-render
   Response
       ↓
   Cache Update
       ↓
   Component Re-render
```

---

## 8. Implementation Phases

### Phase 1: Foundation Setup (Week 1)

#### 1.1 Project Initialization
```bash
# Tasks
- Create Next.js 14 app with TypeScript
- Install dependencies (React Query, Zustand, Framer Motion, shadcn/ui)
- Configure Tailwind with custom color tokens
- Setup ESLint + Prettier
- Configure environment variables
- Setup Git hooks (Husky)
```

#### 1.2 Design System Implementation
```typescript
// Deliverables
- CSS Variables file (colors, spacing, typography)
- Tailwind config with custom tokens
- shadcn/ui base components installed
- Custom color palette generator utility
- Theme toggle functionality
- Typography scale components
```

#### 1.3 Project Structure
```bash
# Tasks
- Create folder structure as per architecture
- Setup API client with interceptors
- Configure React Query client
- Create Zustand stores (auth, ui)
- Setup route protection middleware
- Create base layout components
```

---

### Phase 2: Authentication & Core Layout (Week 2)

#### 2.1 Authentication Flow
```typescript
// Components to Build
- LoginForm (with validation)
- RegisterForm (with validation)
- ForgotPassword form
- AuthLayout with gradient background
- Protected route wrapper
- Token refresh logic

// API Integration
- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- GET /auth/me

// Animations
- Form field focus animations
- Submit button loading state
- Success/error toast notifications
- Page transition effects
```

#### 2.2 Dashboard Layout
```typescript
// Components to Build
- DashboardLayout wrapper
- Sidebar (collapsible, animated)
- TopNavbar (search, notifications, profile)
- Breadcrumbs component
- Footer component

// Features
- Sidebar collapse animation (slide + fade)
- Active route highlighting
- Responsive mobile menu (drawer)
- User dropdown menu
- Theme toggle button

// Animations
- Sidebar collapse/expand (200ms ease-out)
- Menu item hover effects
- Dropdown slide-down animation
- Page transition between routes
```

---

### Phase 3: Deck Management (Week 3)

#### 3.1 Deck List View
```typescript
// Components to Build
- DeckCard (with gradient background)
- DeckGrid (masonry layout)
- DeckFilters (search, sort, tags)
- EmptyState component
- CreateDeckButton (FAB style)

// Features
- Grid view with hover animations
- Card flip on hover (show stats)
- Drag to reorder decks
- Bulk actions (delete, export)
- Infinite scroll pagination

// Animations
- Staggered card entrance (100ms delay)
- Hover lift effect (scale + shadow)
- Card flip animation (3D transform)
- Shimmer loading skeleton
- Delete swipe gesture
```

#### 3.2 Deck Detail & Card Management
```typescript
// Components to Build
- DeckHeader (title, stats, actions)
- CardList (virtualized for performance)
- CardEditor (modal)
- BulkCardImporter
- CardSearchBar

// Features
- Edit deck metadata
- Add/edit/delete cards
- Bulk import (paste format: front|back)
- Card statistics display
- Export to CSV/JSON

// Animations
- Modal slide-up entrance
- Card list item slide-in
- Success feedback (checkmark animation)
- Delete confirmation modal
- Optimistic UI updates
```

---

### Phase 4: Card Carousel & Study System (Week 4-5) 🎯

#### 4.1 Card Carousel Component (Main Feature)
```typescript
// Core Components
- FlashcardStack (manages card layers)
- FlashcardCard (flippable 3D card)
- QualityRatingPanel (SM-2 buttons)
- ProgressBar (animated)
- SessionControls

// Animations & Interactions
┌─────────────────────────────────────────────────────┐
│ Card Flip (Space bar or Click)                      │
│ - 3D rotateY transform (0° → 180°)                  │
│ - 600ms duration with custom cubic-bezier           │
│ - Front/back face culling                           │
│ - Gradient shifts during flip                       │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Swipe Gestures (Touch & Mouse)                      │
│ - Drag X axis: -300px (left) to +300px (right)      │
│ - Velocity detection for flick gestures             │
│ - Spring physics for snap-back                      │
│ - Threshold: 150px or velocity > 500px/s            │
│                                                      │
│ Gesture Mapping:                                     │
│ ← Swipe Left  = Quality 0 (Again)                   │
│ → Swipe Right = Quality 5 (Easy)                    │
│ ↑ Swipe Up    = Quality 3 (Good)                    │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Stack Reordering (After Submission)                 │
│ - Active card exits (slide + rotate)                │
│ - Queued cards move forward                         │
│ - Next card becomes active (scale up)               │
│ - Layout animation (automatic FLIP)                 │
│ - Duration: 400ms with ease-out                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Card Entrance (Session Start)                       │
│ - Cards enter from top with stagger                 │
│ - Each card: opacity 0→1, y: -100→0                 │
│ - Stagger delay: 50ms per card                      │
│ - Total duration: 600ms                             │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Progress Indicator                                   │
│ - Animated progress bar (width transition)          │
│ - Color gradient shifts (green as progress grows)   │
│ - Counter animation (number increment)              │
│ - Circular timer (if timed mode)                    │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Quality Button Feedback                              │
│ - Ripple effect on click                            │
│ - Color pulse animation                             │
│ - Haptic feedback (mobile)                          │
│ - Keyboard shortcuts (1-5 keys)                     │
└─────────────────────────────────────────────────────┘
```

#### 4.2 Study Session Logic
```typescript
// State Management
interface StudySession {
  deckId: number;
  cards: Flashcard[];
  currentIndex: number;
  answers: QualitySubmission[];
  startTime: Date;
  endTime: Date | null;
  
  // Statistics
  totalCards: number;
  cardsStudied: number;
  correctCount: number;
  averageQuality: number;
}

// API Integration Flow
1. GET /api/v1/decks/{deckId}/cards/due
   ↓
2. Initialize study session (Zustand)
   ↓
3. Display first card
   ↓
4. User submits quality rating
   ↓
5. POST /api/v1/decks/{deckId}/cards/{cardId}/review
   ↓
6. Update local state (optimistic)
   ↓
7. Move to next card
   ↓
8. Repeat 3-7 until all cards done
   ↓
9. Show session summary (stats)
```

#### 4.3 Advanced Features
```typescript
// Study Modes
- All Cards Mode (review entire deck)
- Due Cards Only (SM-2 scheduled)
- New Cards Only (never studied)
- Difficult Cards (low accuracy)
- Random Mode (shuffle order)

// Session Settings
- Auto-flip after N seconds
- Time limit per card
- Sound effects on/off
- Keyboard shortcuts enabled/disabled
- Swipe gestures enabled/disabled

// Accessibility
- Keyboard navigation (arrow keys, space, numbers)
- Screen reader announcements
- High contrast mode support
- Reduced motion preference detection
```

---

### Phase 5: Document & Chat Features (Week 6)

#### 5.1 Document Management
```typescript
// Components
- DocumentUploader (drag & drop)
- DocumentList (grid view)
- DocumentViewer (PDF/EPUB preview)
- QAInterface (ask questions)

// Features
- Multi-file upload with progress
- File type validation (PDF, EPUB, TXT)
- Document processing status
- Generate flashcards from document
- Ask AI questions about content

// Animations
- Upload progress animation
- Processing spinner
- Success/error feedback
- Document card hover effects
```

#### 5.2 AI Chat Interface
```typescript
// Components
- ChatSessionList (sidebar)
- ChatInterface (main view)
- MessageBubble (sender/receiver)
- ChatInput (with attachments)
- TypingIndicator (animated dots)

// Features
- Create new chat session
- Send text messages
- Upload images (vision API)
- Stream AI responses (word-by-word)
- Message history pagination
- Export conversation

// Animations
- Message entrance (slide + fade)
- Typing indicator (bouncing dots)
- Streaming text effect
- Scroll to bottom on new message
- Message bubble hover effects
```

---

### Phase 6: Multiple Choice System (Week 7)

#### 6.1 MC Generation
```typescript
// Components
- MCGeneratorForm (topic, count, difficulty)
- GeneratingAnimation (progress indicator)
- PreviewCards (review before saving)

// Features
- AI-powered question generation
- Custom difficulty levels (1-5)
- Subject area selection
- Batch generation (up to 20)
- Edit generated questions

// Animations
- Generation progress (animated bar)
- Card preview flip
- Success confetti effect
```

#### 6.2 MC Study Interface
```typescript
// Components
- MCQuestionCard (4 options)
- OptionButton (A/B/C/D)
- FeedbackPanel (correct/incorrect)
- MCProgressTracker
- ResultsSummary

// Features
- Timed sessions (optional)
- Immediate feedback mode
- Explanation for wrong answers
- Misconception tracking
- Performance analytics

// Animations
- Option selection (highlight + scale)
- Correct answer reveal (green glow)
- Wrong answer feedback (red shake)
- Progress bar animation
- Results confetti celebration
```

---

### Phase 7: Statistics & Analytics (Week 8)

#### 7.1 Dashboard Widgets
```typescript
// Components
- StatsCard (animated counters)
- StudyStreakCalendar (heatmap)
- AccuracyChart (line graph)
- DifficultyDistribution (bar chart)
- UpcomingReviews (list)

// Libraries
- Recharts for data visualization
- Framer Motion for counter animations
- Custom SVG for streak calendar

// Animations
- Counter increment animation
- Chart entrance animations
- Tooltip hover effects
- Data point highlights
```

#### 7.2 Advanced Analytics
```typescript
// Metrics to Display
- Total study time
- Cards mastered
- Average accuracy
- Study streak (days)
- Cards due today/week
- Most difficult cards
- Category performance
- Time distribution

// Visualizations
- Line charts (progress over time)
- Bar charts (difficulty distribution)
- Pie charts (category breakdown)
- Heatmaps (study patterns)
- Radial progress (goals)
```

---

## 9. Advanced Features & Polish

### 9.1 Performance Optimization

```typescript
// Code Splitting
- Route-based splitting (automatic with App Router)
- Component lazy loading (React.lazy)
- Dynamic imports for heavy libraries

// Image Optimization
- Next.js Image component (automatic optimization)
- Lazy loading images below fold
- WebP format with fallbacks
- Responsive image sizes

// Bundle Optimization
- Tree shaking unused code
- Minimize third-party dependencies
- Analyze bundle size (next/bundle-analyzer)
- Preload critical resources

// Runtime Optimization
- Virtualized lists (react-window)
- Debounced search inputs
- Throttled scroll handlers
- Memoized expensive calculations
```

### 9.2 Accessibility (a11y)

```typescript
// WCAG 2.1 AA Compliance
- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Focus management (trapped modals)
- Skip to main content link
- Color contrast ratios (4.5:1 minimum)
- Screen reader announcements
- Reduced motion preference
- High contrast mode support
- Text scaling support
```

### 9.3 Progressive Web App (PWA)

```typescript
// Features
- Service Worker (offline support)
- Installable (Add to Home Screen)
- Push notifications (study reminders)
- Background sync (queue API calls)
- Offline study mode (cached cards)

// Manifest.json
{
  "name": "FlashFlow",
  "short_name": "FlashFlow",
  "theme_color": "#667eea",
  "background_color": "#ffffff",
  "display": "standalone",
  "orientation": "portrait",
  "icons": [...]
}
```

---

## 10. Testing Strategy

### 10.1 Unit Testing
```typescript
// Tools: Vitest + React Testing Library

// Test Coverage
- Component rendering
- User interactions
- Form validation
- API client functions
- Utility functions
- Zustand store actions
```

### 10.2 Integration Testing
```typescript
// Test Scenarios
- Complete auth flow (register → login → dashboard)
- Deck CRUD operations
- Study session workflow
- Card carousel interactions
- API error handling
```

### 10.3 E2E Testing
```typescript
// Tools: Playwright

// Critical Paths
- User registration and login
- Create deck and add cards
- Complete study session
- Submit quality ratings
- View statistics
```

---

## 11. Deployment Strategy

### 11.1 Frontend Hosting
```typescript
// Vercel (Recommended)
- Automatic deployments from Git
- Preview deployments for PRs
- Edge Functions support
- Built-in analytics
- Custom domain support

// Environment Variables
NEXT_PUBLIC_API_URL=https://api.flashflow.app
NEXT_PUBLIC_GEMINI_API_KEY=(if client-side AI)
```

### 11.2 Backend Integration
```typescript
// Production Setup
- Backend on separate server/cloud
- CORS configured for frontend domain
- HTTPS enforced
- Rate limiting enabled
- API versioning strategy
- Health check endpoint
```

---

## 12. Success Metrics

### 12.1 Performance Targets
```
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- Time to Interactive (TTI): < 3.5s
- Cumulative Layout Shift (CLS): < 0.1
- First Input Delay (FID): < 100ms
```

### 12.2 User Experience Goals
```
- Card flip animation: < 600ms (smooth)
- Page transitions: < 400ms (snappy)
- API response handling: < 200ms (optimistic UI)
- Search debounce: 300ms (responsive)
- Zero layout shifts during navigation
```

---

## 🎯 SUMMARY

This implementation plan delivers:

✅ **Modern Architecture**
- Next.js 14 App Router with Server/Client Components
- Type-safe TypeScript throughout
- Scalable folder structure

✅ **Stunning Design System**
- Violet-to-indigo gradient brand identity
- Comprehensive CSS variable system
- Dark mode support
- Fluid typography and spacing

✅ **Smooth Animations**
- Framer Motion for complex interactions
- 3D card flip animations
- Gesture-based controls
- Page transitions
- Micro-interactions everywhere

✅ **Robust Backend Integration**
- Axios with interceptors
- React Query for caching
- JWT authentication with refresh
- Optimistic UI updates
- WebSocket support (future)

✅ **Core Features**
- Card Carousel study system (flagship feature)
- Deck management with animations
- Document processing
- AI chat interface
- Multiple choice system
- Comprehensive analytics

✅ **Production Ready**
- Performance optimized
- Accessible (WCAG AA)
- PWA capabilities
- Comprehensive testing
- Easy deployment

**Next Steps**: Begin Phase 1 - Foundation Setup! 🚀
  