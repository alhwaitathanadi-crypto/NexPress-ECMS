'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

import WidgetErrorFallback from './dashboard/WidgetErrorFallback';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
  name?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary: Prevents a single widget crash from taking down the entire dashboard.
 * Implements the standard React Error Boundary pattern for the News Dashboard.
 */
class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // In a production app, we would log this to an external service like Sentry
    console.group(`🛑 Error Boundary Catch [${this.props.name || 'Anonymous Component'}]`);
      
    console.error('Error:', error);
      
    console.error('Error Info:', errorInfo);
    console.groupEnd();
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  }

  public render() {
    if (this.state.hasError) {
      // Use custom fallback if provided, otherwise the standard WidgetErrorFallback
      return this.props.fallback || (
        <WidgetErrorFallback 
          error={this.state.error || 'A critical error occurred'} 
          onRetry={this.handleReset} 
        />
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
