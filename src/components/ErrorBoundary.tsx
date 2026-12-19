import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected error.' };
  }

  componentDidCatch(error: Error) {
    console.error('MAYA AI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF6F2] flex items-center justify-center p-6 text-[#231B18]">
          <div className="max-w-md w-full bg-white border border-[#E7DDD4] rounded-2xl p-6 text-center">
            <h1 className="font-display text-2xl font-semibold mb-2">Something paused</h1>
            <p className="text-sm text-[#6C5F58] mb-5">
              {this.state.message.slice(0, 180)}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#8B2D47] text-white text-sm font-medium hover:bg-[#722138] transition-colors"
            >
              Reload MAYA AI
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
