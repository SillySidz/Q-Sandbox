import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Q-Sandbox ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed && parsed.error) {
          friendly = `Database access issue (${parsed.operationType || 'read'} on ${parsed.path || 'collection'}): ${parsed.error}`;
        }
      } catch {
        // Keep original message if not JSON
      }

      return (
        <div className="min-h-screen bg-[#F1FAEE] dark:bg-[#08131E] flex items-center justify-center p-6 text-[#1D3557] dark:text-[#EBF5F7]">
          <div className="max-w-lg w-full bg-white dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E63946]/10 dark:bg-[#3A171C] border border-[#E63946]/25 dark:border-[#F26D78]/40 flex items-center justify-center text-[#E63946] dark:text-[#F26D78] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#1D3557] dark:text-[#EBF5F7]">
                  Something went wrong
                </h2>
                <p className="text-xs text-[#4A6884] dark:text-[#9CC3D5]">
                  Q-Sandbox caught an unexpected runtime or permission error.
                </p>
              </div>
            </div>

            <p className="text-xs font-mono bg-[#F7FCF9] dark:bg-[#0B1826] border border-[#DCECEB] dark:border-[#233D54] rounded-xl p-3 text-[#3B5875] dark:text-[#9CC3D5] break-words">
              {friendly}
            </p>

            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D3557] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reload Workspace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
