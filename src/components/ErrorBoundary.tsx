import React from 'react';
import { AlertTriangle, Check, Copy, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  scoped?: boolean;
  onRetry?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
  copied: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  private copyTimer: number | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorStack: '',
      copied: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
      errorStack: error.stack || '',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('QSandbox ErrorBoundary caught:', error, info);
    if (info.componentStack) {
      this.setState((prev) => ({
        errorStack: [prev.errorStack, info.componentStack].filter(Boolean).join('\n'),
      }));
    }
  }

  componentWillUnmount(): void {
    if (this.copyTimer) {
      window.clearTimeout(this.copyTimer);
    }
  }

  private formatFriendlyMessage(): string {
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
      // Keep raw error message when not JSON
    }
    return friendly;
  }

  private handleCopyDetails = async (): Promise<void> => {
    const payload = [
      'QSandbox Error Report',
      `Time: ${new Date().toISOString()}`,
      `Page: ${typeof window !== 'undefined' ? window.location.href : 'N/A'}`,
      `Message: ${this.state.errorMessage}`,
      this.state.errorStack ? `\nDetails:\n${this.state.errorStack}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(payload);
      this.setState({ copied: true });
      if (this.copyTimer) window.clearTimeout(this.copyTimer);
      this.copyTimer = window.setTimeout(() => {
        this.setState({ copied: false });
      }, 2200);
    } catch {
      // Ignore clipboard failures in restricted iframes
    }
  };

  private handleRetry = (): void => {
    this.setState({
      hasError: false,
      errorMessage: '',
      errorStack: '',
      copied: false,
    });
    if (this.props.onRetry) {
      this.props.onRetry();
      return;
    }
    if (!this.props.scoped && typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      const friendly = this.formatFriendlyMessage();
      const wrapperClass = this.props.scoped
        ? 'w-full rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6'
        : 'min-h-screen bg-light-surface dark:bg-dark-surface flex items-center justify-center p-6 text-light-on-surface dark:text-dark-on-surface';

      return (
        <div className={wrapperClass} role="alert">
          <div
            className={
              this.props.scoped
                ? 'space-y-4'
                : 'max-w-lg w-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-6 sm:p-8 shadow-sm space-y-4'
            }
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-pastel-coral/25 border border-pastel-coral/60 flex items-center justify-center text-light-error dark:text-pastel-coral shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {this.props.title || 'Something went wrong'}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {this.props.description ||
                    'QSandbox caught an unexpected runtime issue. Your saved circuit in this browser is safe.'}
                </p>
              </div>
            </div>

            <p className="font-mono text-mono-sm bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-3 text-light-on-surface-variant dark:text-dark-on-surface-variant break-words">
              {friendly}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{this.props.scoped ? 'Retry Panel' : 'Retry'}</span>
              </button>

              <button
                type="button"
                onClick={this.handleCopyDetails}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:border-pastel-sky transition-colors cursor-pointer"
              >
                {this.state.copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />
                    <span>Copied Details</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Error Details</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
