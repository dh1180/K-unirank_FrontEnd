"use client";

import type { ReactNode } from "react";

export function RankFilterForm({ action, children }: { action: string; children: ReactNode }) {
  return (
    <form
      className="rank-filters"
      method="get"
      data-async-scroll="false"
      action={action}
      onChange={({ target, currentTarget }) => {
        if (target instanceof HTMLSelectElement ||
            (target instanceof HTMLInputElement && target.type === "radio")) {
          currentTarget.requestSubmit();
        }
      }}
    >
      {children}
    </form>
  );
}
