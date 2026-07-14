import * as React from 'react';

type State = { hasError: boolean; error?: Error | null };

export class ErrorBoundary extends React.Component<React.PropsWithChildren<{}>, State> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: any) {
    console.error('Uncaught error in React tree:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full min-h-screen bg-slate-950 flex items-center justify-center p-6">
          <div className="max-w-2xl bg-slate-900/60 border border-red-500/20 rounded-2xl p-6 text-center">
            <h2 className="text-xl font-display font-bold text-white">Something went wrong</h2>
            <p className="text-sm text-slate-400 mt-2">An unexpected error occurred while rendering the application. Check the developer console for details.</p>
            <div className="mt-4 text-left text-xs text-slate-300 font-mono">
              <pre className="whitespace-pre-wrap break-words text-[11px]">{this.state.error?.message}</pre>
            </div>
            <div className="mt-4">
              <button onClick={() => window.location.reload()} className="px-4 py-2 bg-gradient-to-r from-glow-blue to-glow-purple text-white rounded-lg">Reload App</button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children as React.ReactNode;
  }
}

export default ErrorBoundary;
