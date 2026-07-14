import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Interview, Concept, BillingPlan, UserProfile, AppSettings } from '../types';
import { initialInterviews, initialConcepts, defaultProfile } from '../data';

const API_BASE = import.meta.env.VITE_API_URL || '';

const apiFetch = (path: string, init: RequestInit = {}) =>
  fetch(`${API_BASE}${path}`, { ...init, credentials: 'include' });

export type PageType =
  | 'landing'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'verification'
  | 'dashboard'
  | 'interviews'
  | 'knowledge-graph'
  | 'concepts'
  | 'analytics'
  | 'billing'
  | 'pricing'
  | 'profile'
  | 'settings'
  | 'help'
  | 'interview-detail'
  | 'concept-detail'
  | 'empty-state-demo'
  | 'payment-checkout';

interface AppContextType {
  currentPage: PageType;
  prevPage: PageType;
  interviews: Interview[];
  concepts: Concept[];
  selectedInterviewId: string | null;
  selectedConceptId: string | null;
  userProfile: UserProfile;
  appSettings: AppSettings;
  isProUser: boolean;
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  completedProfileRedirect: boolean;
  setCompletedProfileRedirect: (val: boolean) => void;
  selectedPlan: { name: string; price: number; interval: 'month' | 'year' } | null;
  setSelectedPlan: (plan: { name: string; price: number; interval: 'month' | 'year' } | null) => void;

  // Processing & Portal State
  processingState: {
    status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
    currentStep: number;
    steps: { name: string; desc: string; status: 'pending' | 'active' | 'completed' }[];
    transcriptPreview: string;
    extractedTitle: string;
    interviewee?: string;
    company?: string;
    date?: string;
    duration?: string;
    interviewType?: string;
    interviewerName?: string;
  };

  // App Notifications/Alerts
  toastMessage: { text: string; type: 'success' | 'error' | 'info' } | null;

  // Actions
  navigate: (page: PageType, options?: { id?: string }) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
  triggerUpload: (
    title: string,
    interviewee: string,
    company: string,
    text: string,
    date?: string,
    duration?: string,
    interviewType?: string,
    interviewerName?: string
  ) => void;
  simulateProcessingStep: () => void;
  refreshInterviews: () => Promise<void>;
  cancelUpload: () => void;
  deleteInterview: (id: string) => void;
  upgradeToPro: () => void;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetToDefault: () => void;
  loginUser: (email: string, password: string) => Promise<boolean>;
  signupUser: (name: string, email: string, password: string) => Promise<boolean>;
  logoutUser: () => Promise<void>;
  initiateCheckout: () => Promise<string>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageType>(() => {
    const saved = localStorage.getItem('debrief_page');
    return (saved as PageType) || 'landing';
  });
  const [prevPage, setPrevPage] = useState<PageType>('landing');
  const [interviews, setInterviews] = useState<Interview[]>(initialInterviews);
  const [concepts, setConcepts] = useState<Concept[]>(initialConcepts);
  const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(() => {
    return localStorage.getItem('debrief_selected_interview_id');
  });
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(() => {
    return localStorage.getItem('debrief_selected_concept_id');
  });
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const savedProfile = localStorage.getItem('debrief_user_profile');
    if (savedProfile) {
      try {
        return JSON.parse(savedProfile) as UserProfile;
      } catch {
        // ignore invalid persisted profile data
      }
    }
    return defaultProfile;
  });
  const [isProUser, setIsProUser] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [completedProfileRedirect, setCompletedProfileRedirect] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: number; interval: 'month' | 'year' } | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [appSettings, setAppSettings] = useState<AppSettings>({
    animationSpeed: 'standard',
    neuralDensity: 'high',
    language: 'English (US)',
    keyboardShortcuts: true,
  });

  const uploadTimerRef = useRef<any>(null);

  const [processingState, setProcessingState] = useState<AppContextType['processingState']>({
    status: 'idle',
    currentStep: 0,
    steps: [
      { name: 'Extract Insights', desc: 'Isolating pain-points and verbatim quotes via NLP analysis.', status: 'pending' },
      { name: 'Semantic Embedding', desc: 'Generating 768-dimension vectors for similarity clustering.', status: 'pending' },
      { name: 'Similarity Mapping', desc: 'Measuring Euclidean distance against our conceptual framework.', status: 'pending' },
      { name: 'Graph Integration', desc: 'Bridging nodes, scaling sizes, and drawing connective neural links.', status: 'pending' },
      { name: 'Synthesis Generation', desc: 'Synthesizing natural language summaries and markdown overviews.', status: 'pending' },
    ],
    transcriptPreview: '',
    extractedTitle: '',
  });

  const fetchWithTimeout = async (input: string, init?: RequestInit, timeout = 2500) => {
    const controller = new AbortController();
    const id = window.setTimeout(() => controller.abort(), timeout);
    try {
      const response = await apiFetch(input, { ...init, signal: controller.signal });
      return response;
    } finally {
      window.clearTimeout(id);
    }
  };

  // Load and sync database and sessions from server on boot
  useEffect(() => {
    const syncData = async () => {
      try {
        // Do not force navigation on boot; preserve any saved page in localStorage

        // Perform parallel fetches but await them so auth state is resolved before leaving loading state
        const [resInt, resCon, resMe, resBill] = await Promise.allSettled([
          fetchWithTimeout('/api/interviews', undefined, 1500),
          fetchWithTimeout('/api/concepts', undefined, 1500),
          fetchWithTimeout('/api/auth/me', undefined, 1500),
          fetchWithTimeout('/api/billing/status', undefined, 1500)
        ]);

        if (resInt.status === 'fulfilled' && resInt.value && resInt.value.ok) {
          const dataInt = await resInt.value.json();
          if (Array.isArray(dataInt) && dataInt.length > 0) setInterviews(dataInt);
        }

        if (resCon.status === 'fulfilled' && resCon.value && resCon.value.ok) {
          const dataCon = await resCon.value.json();
          if (Array.isArray(dataCon) && dataCon.length > 0) setConcepts(dataCon);
        }

        if (resMe.status === 'fulfilled' && resMe.value && resMe.value.ok) {
          const dataMe = await resMe.value.json();
          setUserProfile(dataMe);
          setIsLoggedIn(true);
          const savedPage = localStorage.getItem('debrief_page');
          const authenticatedPages = ['dashboard', 'interviews', 'interview-detail', 'concepts', 'concept-detail', 'analytics', 'billing', 'profile', 'settings', 'help', 'payment-checkout'];
          if (savedPage && authenticatedPages.includes(savedPage)) {
            setCurrentPage(savedPage as PageType);
          } else {
            setCurrentPage('dashboard');
            localStorage.setItem('debrief_page', 'dashboard');
          }
        } else {
          setIsLoggedIn(false);
          setCurrentPage('landing');
          localStorage.removeItem('debrief_page');
          localStorage.removeItem('debrief_selected_interview_id');
          localStorage.removeItem('debrief_selected_concept_id');
        }

        if (resBill.status === 'fulfilled' && resBill.value && resBill.value.ok) {
          const dataBill = await resBill.value.json();
          setIsProUser(dataBill.plan === 'pro');
        }
      } catch (err) {
        console.error('Failed to connect to full-stack API server:', err);
      } finally {
        setIsAuthLoading(false);
      }
    };
    syncData();
  }, []);

  const refreshInterviews = async () => {
    try {
      const res = await apiFetch('/api/interviews');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setInterviews(data);
      }
    } catch (e) {
      console.error('Failed to refresh interviews:', e);
    }
  };

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
  };

  const clearToast = () => setToastMessage(null);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const navigate = (page: PageType, options?: { id?: string }) => {
    setPrevPage(currentPage);
    setCurrentPage(page);
    localStorage.setItem('debrief_page', page);
    if (options?.id) {
      if (page === 'interview-detail') {
        setSelectedInterviewId(options.id);
        localStorage.setItem('debrief_selected_interview_id', options.id);
      } else if (page === 'concept-detail') {
        setSelectedConceptId(options.id);
        localStorage.setItem('debrief_selected_concept_id', options.id);
      } else if (page === 'knowledge-graph') {
        // If navigating to the knowledge graph from an interview,
        // mark that interview as the selected node so the graph can focus it.
        setSelectedInterviewId(options.id);
        localStorage.setItem('debrief_selected_interview_id', options.id);
        // Clear any previously selected concept when focusing an interview
        setSelectedConceptId(null);
      }
    } else {
      if (page !== 'interview-detail') {
        setSelectedInterviewId(null);
        localStorage.removeItem('debrief_selected_interview_id');
      }
      if (page !== 'concept-detail') {
        setSelectedConceptId(null);
        localStorage.removeItem('debrief_selected_concept_id');
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Upgrades plan to Pro
  const upgradeToPro = async () => {
    try {
      const res = await apiFetch('/api/billing/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: 'pro' })
      });
      if (res.ok) {
        setIsProUser(true);
        // Refresh session me to get updated plan in user profile
        const resMe = await apiFetch('/api/auth/me');
        if (resMe.ok) {
          const dataMe = await resMe.json();
          setUserProfile(dataMe);
        } else {
          setUserProfile((prev) => ({ ...prev, plan: 'pro' }));
        }
        showToast(`${selectedPlan?.name || 'Synthesizer Pro'} subscription successfully activated! 🎉`, 'success');
      } else {
        setIsProUser(true);
        setUserProfile((prev) => ({ ...prev, plan: 'pro' }));
        showToast('Pro mode activated locally in demo mode. No real payment was processed.', 'success');
      }
    } catch (e) {
      console.error(e);
      setIsProUser(true);
      setUserProfile((prev) => ({ ...prev, plan: 'pro' }));
      showToast('Demo Pro activation succeeded locally. This is a sandbox simulation only.', 'success');
    }
  };

  // Delete an interview
  const deleteInterview = async (id: string) => {
    try {
      await apiFetch(`/api/interviews/${id}`, { method: 'DELETE' });
      setInterviews((prev) => prev.filter((item) => item.id !== id));

      // Update local concepts state to remove quotes belonging to the deleted interview
      setConcepts((prevConcepts) =>
        prevConcepts.map((concept) => {
          const filteredQuotes = concept.quotes.filter((q) => q.interviewId !== id);
          return {
            ...concept,
            quotes: filteredQuotes,
            frequency: filteredQuotes.length,
          };
        })
      );

      showToast('Interview transcript and linked insights deleted from knowledge base.', 'info');

      const shouldNavigateBack = currentPage === 'interview-detail' && selectedInterviewId === id;
      if (selectedInterviewId === id) {
        setSelectedInterviewId(null);
      }
      if (shouldNavigateBack) {
        navigate('interviews');
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to delete interview transcript.', 'error');
    }
  };

  const updateProfile = async (profile: Partial<UserProfile>) => {
    try {
      const res = await apiFetch('/api/auth/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        const updated = await res.json();
        setUserProfile(updated);
        showToast('Profile configuration updated.', 'success');
        return;
      }

      const errorData = await res.json().catch(() => ({}));
      showToast(errorData.detail || 'Failed to update profile.', 'error');
    } catch (e) {
      console.error(e);
      setUserProfile((prev) => ({ ...prev, ...profile }));
      showToast('Profile configuration updated (offline).', 'success');
    }
  };

  const updateSettings = (settings: Partial<AppSettings>) => {
    setAppSettings((prev) => ({ ...prev, ...settings }));
    showToast('Workspace settings saved.', 'success');
  };

  const cancelUpload = () => {
    if (uploadTimerRef.current) {
      clearInterval(uploadTimerRef.current);
      uploadTimerRef.current = null;
    }
    setProcessingState({
      status: 'idle',
      currentStep: 0,
      steps: processingState.steps.map(s => ({ ...s, status: 'pending' })),
      transcriptPreview: '',
      extractedTitle: '',
    });
  };

  const triggerUpload = async (
    title: string,
    interviewee: string,
    company: string,
    text: string,
    date?: string,
    duration?: string,
    interviewType?: string,
    interviewerName?: string
  ) => {
    const formattedDate = date || new Date().toISOString().split('T')[0];
    const finalTitle = title || `Interview with ${interviewee}`;

    setProcessingState({
      status: 'uploading',
      currentStep: 0,
      steps: [
        { name: 'Extract Insights', desc: 'Isolating pain-points and verbatim quotes via NLP analysis.', status: 'active' },
        { name: 'Semantic Embedding', desc: 'Generating 384-dimension vectors for similarity clustering.', status: 'pending' },
        { name: 'Similarity Mapping', desc: 'Measuring cosine distance against our conceptual framework.', status: 'pending' },
        { name: 'Graph Integration', desc: 'Bridging nodes, scaling sizes, and drawing connective neural links.', status: 'pending' },
        { name: 'Synthesis Generation', desc: 'Synthesizing natural language summaries and markdown overviews.', status: 'pending' },
      ],
      transcriptPreview: text,
      extractedTitle: finalTitle,
      interviewee: interviewee || 'Alex Mercer',
      company: company || 'NexusTech',
      date: formattedDate,
      duration: duration || '30 min',
      interviewType: interviewType || '1-on-1 interview',
      interviewerName: interviewerName || 'Alex Rivera'
    });

    // Pacing interval timer to advance UI steps (1.2 seconds per step)
    let currentUiStep = 0;
    if (uploadTimerRef.current) clearInterval(uploadTimerRef.current);

    uploadTimerRef.current = setInterval(() => {
      currentUiStep++;
      if (currentUiStep <= 4) {
        setProcessingState((prev) => {
          const updatedSteps = prev.steps.map((step, idx) => {
            if (idx < currentUiStep) return { ...step, status: 'completed' as const };
            if (idx === currentUiStep) return { ...step, status: 'active' as const };
            return { ...step, status: 'pending' as const };
          });
          return {
            ...prev,
            status: 'processing',
            currentStep: currentUiStep,
            steps: updatedSteps
          };
        });
      }
    }, 1200);

    const apiPayload = {
      title: finalTitle,
      raw_transcript: text,
      interviewee: interviewee || 'Prospect',
      company: company || 'NexusTech',
      date: formattedDate,
      duration: duration || '30 min',
      interview_type: interviewType || '1-on-1 interview',
      interviewer_name: interviewerName || 'Alex Rivera'
    };

    try {
const response = await apiFetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.error || 'Pipeline execution failed');
      }

      const newInterview = await response.json();

      if (uploadTimerRef.current) {
        clearInterval(uploadTimerRef.current);
        uploadTimerRef.current = null;
      }

      setProcessingState((prev) => {
        const completedSteps = prev.steps.map(step => ({ ...step, status: 'completed' as const }));
        return {
          ...prev,
          status: 'completed',
          currentStep: 4,
          steps: completedSteps
        };
      });

      setInterviews((currentInts) => [newInterview, ...currentInts]);

      const conceptsRes = await apiFetch('/api/concepts');
      if (conceptsRes.ok) {
        const freshConcepts = await conceptsRes.json();
        setConcepts(freshConcepts);
      }

      showToast('Insight Synthesis Completed! Neural brain expanded.', 'success');

    } catch (err: any) {
      if (uploadTimerRef.current) {
        clearInterval(uploadTimerRef.current);
        uploadTimerRef.current = null;
      }
      setProcessingState((prev) => ({
        ...prev,
        status: 'error',
      }));
      showToast(err.message || 'Pipeline execution encountered a critical error.', 'error');
    }
  };

  const simulateProcessingStep = () => {
    // Stubbed since ingestion runs automatically on timer
  };

  const loginUser = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        // Backend returns the user object directly
        setUserProfile(data);
        setIsLoggedIn(true);
        // Refresh billing
        const resBill = await apiFetch('/api/billing/status');
        if (resBill.ok) {
          const dataBill = await resBill.json();
          setIsProUser(dataBill.plan === 'pro');
        }
        showToast(`Authenticated as ${data.name}!`, 'success');
        return true;
      } else {
        const error = await res.json().catch(() => ({}));
        showToast(error.detail || 'Incorrect credentials.', 'error');
        return false;
      }
    } catch (err) {
      console.error(err);
      showToast('Authentication failed.', 'error');
      return false;
    }
  };

  const signupUser = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      const res = await apiFetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data);
        setIsLoggedIn(true);
        setIsProUser(false);
        setCompletedProfileRedirect(true); // Flag to redirect new user to Profile page
        showToast('Connection Profile established. Redirecting to verify...', 'success');
        return true;
      } else {
        const error = await res.json().catch(() => ({}));
        showToast(error.detail || 'Sign up failed.', 'error');
        return false;
      }
    } catch (err) {
      console.error(err);
      showToast('Profile setup failed.', 'error');
      return false;
    }
  };

  const logoutUser = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
      setIsLoggedIn(false);
      setUserProfile(defaultProfile);
      showToast('Successfully logged out of active node.', 'info');
      navigate('landing');
    } catch (e) {
      console.error(e);
    }
  };

  const initiateCheckout = async (): Promise<string> => {
    try {
      const res = await apiFetch('/api/billing/checkout', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        return data.checkout_url || '/payment-checkout';
      }
    } catch (e) {
      console.error(e);
    }
    return '/payment-checkout';
  };

  const resetToDefault = async () => {
    try {
      await apiFetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviews: initialInterviews, concepts: initialConcepts, force: true })
      });
    } catch (e) {
      console.error('Reset failed on backend:', e);
    }
    setInterviews(initialInterviews);
    setConcepts(initialConcepts);
    setIsProUser(false);
    setUserProfile(defaultProfile);
    cancelUpload();
    navigate('dashboard');
    showToast('Database reset to baseline research set.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        prevPage,
        interviews,
        concepts,
        selectedInterviewId,
        selectedConceptId,
        userProfile,
        appSettings,
        isProUser,
        isLoggedIn,
        isAuthLoading,
        completedProfileRedirect,
        setCompletedProfileRedirect,
        selectedPlan,
        setSelectedPlan,
        processingState,
        toastMessage,
        navigate,
        showToast,
        clearToast,
        triggerUpload,
        simulateProcessingStep,
        refreshInterviews,
        cancelUpload,
        deleteInterview,
        upgradeToPro,
        updateProfile,
        updateSettings,
        resetToDefault,
        loginUser,
        signupUser,
        logoutUser,
        initiateCheckout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
