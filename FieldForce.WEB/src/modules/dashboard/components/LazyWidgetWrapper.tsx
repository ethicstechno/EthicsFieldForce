// ============================================================================
// Section 1: Imports
// ============================================================================
import React, { useState, useEffect, useRef } from "react";

// ============================================================================
// Section 2: Types, Interfaces & Constants
// ============================================================================
export interface LazyWidgetWrapperProps {
  children: React.ReactNode;
  minHeight?: number | string;
  className?: string;
  initialVisible?: boolean;
  title?: string;
}

// ============================================================================
// Section 3: Component Function + State & Hook Declarations
// ============================================================================
export function LazyWidgetWrapper({
  children,
  minHeight = 250,
  className = "",
  initialVisible = false,
  title,
}: LazyWidgetWrapperProps) {
  const [isVisible, setIsVisible] = useState(initialVisible);
  const containerRef = useRef<HTMLDivElement>(null);

  // ============================================================================
  // Section 4: useEffect Hooks
  // ============================================================================
  useEffect(() => {
    if (isVisible) return;
    if (!containerRef.current) return;

    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry && entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        root: null,
        rootMargin: "300px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [isVisible]);

  // ============================================================================
  // Section 5: Handler Functions & Data Preparation
  // ============================================================================
  const heightStyle = typeof minHeight === "number" ? `${minHeight}px` : minHeight;

  // ============================================================================
  // Section 6: Dynamic Layout & JSX Return
  // ============================================================================
  return (
    <div
      ref={containerRef}
      className={className}
      style={!isVisible ? { minHeight: heightStyle } : undefined}
    >
      {isVisible ? (
        children
      ) : (
        <div
          className="w-full h-full rounded-3xl border border-gray-100/90 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/40 p-2 shadow-sm flex flex-col justify-between animate-pulse"
          style={{ minHeight: heightStyle }}
        >
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              {title ? (
                <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 truncate max-w-[200px]">
                  {title}
                </span>
              ) : (
                <div className="h-4 w-32 bg-gray-200/70 dark:bg-slate-800 rounded-md" />
              )}
              <div className="h-2 w-16 bg-gray-100 dark:bg-slate-800/60 rounded-md" />
            </div>
            <div className="h-7 w-7 rounded-lg bg-gray-100 dark:bg-slate-800/60" />
          </div>
          <div className="my-auto py-4 flex items-center justify-center">
            <div className="h-24 w-full max-w-[90%] bg-gray-100/60 dark:bg-slate-800/40 rounded-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}

export default LazyWidgetWrapper;
