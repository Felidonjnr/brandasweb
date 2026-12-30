import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI Error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F5F0E7] text-[#171717] px-6 text-center">
          <p className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#253FE0]">
            Something went wrong
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium mt-3">
            We hit an unexpected pause.
          </h1>
          <p className="mt-4 text-sm text-[#171717]/70 max-w-md">
            Please refresh the page to continue exploring Brandas Media Wrapped.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-7 h-11 rounded-full bg-[#171717] px-6 text-sm font-medium text-white hover:bg-[#2a2a2a] cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
