import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ocurrió un error inesperado.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-screen items-center justify-center p-6"
          style={{ backgroundColor: 'var(--rc-bg)', color: 'var(--rc-text)' }}
        >
          <div className="rc-card w-full max-w-md rounded-3xl p-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <h1 className="mt-4 text-lg font-bold">Algo no salió como esperábamos</h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--rc-text-muted)' }}>
              Tus datos locales siguen seguros. Intenta recargar la aplicación.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold"
              style={{ backgroundColor: 'var(--rc-accent)', color: 'var(--rc-accent-fg)' }}
            >
              <RotateCcw className="h-4 w-4" />
              Recargar RachaCash
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
