import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './ui/Button';
import { Heading, Paragraph } from './ui';
import { isStaleChunkError, reloadForStaleChunk } from '../utils/staleChunk';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Lazy chunk from a previous deploy: reload to fetch the current build.
    if (isStaleChunkError(error) && reloadForStaleChunk()) return;
    if (this.props.onError) {
      this.props.onError(error, info);
    } else {
      console.error('[ErrorBoundary] caught:', error, info);
    }
  }

  private handleReset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="min-h-dvh bg-background text-foreground">
        <div className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-4 py-10 text-center sm:px-6">
          <Heading as="h2" variant="label" className="text-destructive">
            Something broke
          </Heading>
          <Heading as="h1" variant="display" className="mt-4">
            GameZone<span className="text-success">.</span>
          </Heading>
          <Paragraph variant="lead" className="mt-4 max-w-md">
            An unexpected error tripped the UI. Try again — your wallet and
            history are saved locally and unaffected.
          </Paragraph>
          <pre className="mt-6 max-w-full overflow-x-auto rounded-lg border border-border bg-card px-4 py-3 text-left font-mono text-xs text-muted-foreground">
            {error.message}
          </pre>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={this.handleReset}>
              Try Again
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => window.location.reload()}
            >
              Reload
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
