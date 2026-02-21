"use client";

import { useRef } from "react";
import { useLenisScroll } from "../hooks/use-lenis-scroll";

interface SmoothScrollAreaProps {
  children: React.ReactNode;
  className?: string;
}

export function SmoothScrollArea({ children, className = "" }: SmoothScrollAreaProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useLenisScroll(wrapperRef, contentRef);

  return (
    <div ref={wrapperRef} className={`overflow-hidden ${className}`}>
      <div ref={contentRef}>{children}</div>
    </div>
  );
}
