import React from "react";

export default function ReviewSkeleton() {
  return (
    <div className="border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/50 rounded-lg min-h-75 md:min-h-59 overflow-hidden animate-pulse">
      <div className="flex flex-col sm:flex-row items-start sm:items-center p-2 sm:p-6">
        <div className="relative mb-4 sm:mb-0 sm:mr-6 w-[88px] h-[88px] flex-shrink-0 flex items-center justify-center">
          <div className="h-16 w-16 rounded-full bg-[var(--border-light)]" />
        </div>
        <div className="flex-1 space-y-2 w-full">
          <div className="h-5 w-40 bg-[var(--border-light)] rounded" />
          <div className="h-4 w-28 bg-[var(--border-light)]/60 rounded" />
        </div>
      </div>
      <div className="px-2 sm:px-6 pb-4 sm:pb-6 space-y-2.5">
        <div className="h-3.5 w-full bg-[var(--border-light)]/60 rounded" />
        <div className="h-3.5 w-11/12 bg-[var(--border-light)]/60 rounded" />
        <div className="h-3.5 w-4/5 bg-[var(--border-light)]/60 rounded" />
      </div>
    </div>
  );
}
