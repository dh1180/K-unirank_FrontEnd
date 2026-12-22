import type { ComponentPropsWithoutRef, ReactElement } from "react";
import { Icon } from "@/components/Icon";

type SearchBoxProps = {
  children: ReactElement;
  className?: string;
  submitLabel?: string;
  submitProps?: Pick<ComponentPropsWithoutRef<"button">, "disabled" | "onMouseDown" | "aria-label">;
};

// The page owns the form, query state and any hidden filters.
export function SearchBox({ children, className, submitLabel = "검색", submitProps }: SearchBoxProps) {
  return (
    <div className={className ? `ku-search-box ${className}` : "ku-search-box"}>
      <Icon name="search" size={21} />
      {children}
      <button type="submit" {...submitProps}>{submitLabel}</button>
    </div>
  );
}
