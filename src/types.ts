export interface TranscriptSegment {
  speaker: string;
  text: string;
  timestamp: string;
  insightId?: string;
}

export interface Interview {
  id: string;
  title: string;
  interviewee: string;
  role: string;
  company: string;
  date: string;
  duration: string;
  summary: string;
  sentiment: 'positive' | 'neutral' | 'constructive';
  transcript: TranscriptSegment[];
  raw_transcript?: string;
  concepts: string[]; // List of Concept IDs
  quotesCount: number;
  interviewType?: string;
  interviewerName?: string;
}

export interface ConceptQuote {
  interviewId: string;
  interviewee: string;
  company: string;
  quote: string;
  timestamp: string;
}

export interface Concept {
  id: string;
  name: string;
  description: string;
  frequency: number;
  category: 'friction' | 'need' | 'feature_request' | 'delighter' | 'workflow';
  quotes: ConceptQuote[];
  timeline: { month: string; count: number }[];
  similarityWithOthers: { conceptId: string; score: number }[]; // Semantic overlaps
  markdownInsight: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'concept' | 'interview';
  size: number;
  color: string;
  category?: string;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphEdge {
  source: string;
  target: string;
  value: number; // strength
  animated?: boolean;
}

export interface BillingPlan {
  name: string;
  price: string;
  interval: 'month' | 'year';
  features: string[];
  isPro: boolean;
  limitText: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string | null;
  role: string;
  company: string;
  gender?: string;
  dob?: string;
  notificationSettings: {
    weeklyDigest: boolean;
    realtimeAlerts: boolean;
    workspaceActivity: boolean;
  };
}

export interface AppSettings {
  animationSpeed: 'cinematic' | 'standard' | 'performance';
  neuralDensity: 'high' | 'medium' | 'low';
  language: string;
  keyboardShortcuts: boolean;
}
