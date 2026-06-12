"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { Logger } from "@/lib/logger";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw } from "lucide-react";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
  name?: string;
}

interface State {
  hasError: boolean;
}

/**
 * Enterprise Error Boundary
 * Isolates runtime failures to specific UI segments.
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    Logger.error(`[ErrorBoundary:${this.props.name || "Global"}] Uncaught error:`, error, {
      componentStack: errorInfo.componentStack,
    });
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex flex-col items-center justify-center p-6 bg-rose-50/50 border border-rose-100 rounded-2xl text-center">
          <AlertCircle className="size-8 text-rose-500 mb-3" />
          <h3 className="text-sm font-semibold text-rose-900 mb-1">Component failed to load</h3>
          <p className="text-xs text-rose-700/70 mb-4 max-w-[240px]">
            This section encountered a runtime error.
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => this.setState({ hasError: false })}
            className="h-8 rounded-lg text-xs gap-2"
          >
            <RefreshCcw className="size-3" /> Retry
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
