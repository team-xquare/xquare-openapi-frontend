import type { MouseEvent } from "react";

// 행 안의 data-row-link 링크. 버튼 · 링크를 눌렀거나 글자를 끌어 골랐으면 null
function findRowLink(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement;
  if (target.closest("a, button, input, select, textarea, label")) return null;
  if (window.getSelection()?.toString()) return null;
  return event.currentTarget.querySelector<HTMLAnchorElement>(
    "a[data-row-link]",
  );
}

// 행(또는 카드) 아무 곳이나 누르면 그 안의 data-row-link 링크로 이동함.
// 수정 · 삭제 같은 버튼이나 링크를 누른 것은 그 동작만 함
export function followRowLink(event: MouseEvent<HTMLElement>) {
  const link = findRowLink(event);
  if (!link) return;
  // Ctrl · Cmd · Shift를 누른 채 누르면 링크처럼 새 탭으로 엶
  if (event.ctrlKey || event.metaKey || event.shiftKey) {
    window.open(link.href, "_blank", "noopener");
    return;
  }
  link.click();
}

// 가운데 버튼으로 누르면 링크처럼 새 탭으로 엶
export function openRowLinkInNewTab(event: MouseEvent<HTMLElement>) {
  if (event.button !== 1) return;
  const link = findRowLink(event);
  if (link) window.open(link.href, "_blank", "noopener");
}
