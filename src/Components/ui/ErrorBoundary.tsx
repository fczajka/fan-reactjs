import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/** Shows a fallback instead of a blank page when rendering throws. */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role='alert' className='text-center mt-8'>
        <h2 className='font-secondary text-lg sm:text-xl lg:text-2xl'>
          Something went wrong
        </h2>
        <p className='my-4'>The page could not be shown.</p>
        <a
          href='/'
          className='inline-block p-primary rounded-full bg-sky-light hover:bg-sky-bright focus:bg-sky-bright'
        >
          Back to the start page
        </a>
      </div>
    );
  }
}

export default ErrorBoundary;
