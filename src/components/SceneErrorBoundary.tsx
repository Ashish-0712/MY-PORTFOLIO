import {Component, type ReactNode} from 'react';

interface Props {
  fallback?: ReactNode;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<Props, State> {
  state: State = {hasError: false};

  static getDerivedStateFromError(): State {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div
            className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.22),rgba(4,7,17,0.96))] px-6 text-center text-xs text-slate-300"
            role="status"
          >
            Interactive 3D view unavailable on this device.
          </div>
        )
      );
    }
    return this.props.children;
  }
}
