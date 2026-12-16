import { memo, type MouseEvent } from "react";
import { SideBarMenuItemLabel } from "./sidebar-item-style";

interface SidebarItemProps {
  label: string;
  href: string;
  isActive?: boolean;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function SidebarItemComponent({
  label,
  href,
  isActive = false,
  onClick,
}: SidebarItemProps) {
  return (
    <SideBarMenuItemLabel
      href={href}
      $isActive={isActive}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </SideBarMenuItemLabel>
  );
}

export const SidebarItem = memo(SidebarItemComponent);
