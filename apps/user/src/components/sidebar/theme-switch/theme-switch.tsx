import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import {
  readThemeChoice,
  setThemeChoice,
  subscribeTheme,
  type ThemeChoice,
} from "@/lib/theme";
import {
  ThemeMenu,
  ThemeMenuCheck,
  ThemeMenuItem,
  ThemeSwitchAnchor,
  ThemeSwitchButton,
  ThemeSwitchCollapsedButton,
  ThemeSwitchCollapsedContainer,
  ThemeSwitchContainer,
} from "./theme-switch-style";

const OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
  { value: "system", label: "시스템" },
];

// sidebar: 사이드바 맨 아래 줄 / collapsed: 사이드바를 접었을 때 본문 위쪽 줄
export function ThemeSwitch({
  placement = "sidebar",
}: {
  placement?: "sidebar" | "collapsed";
}) {
  // 서버에서는 저장 값을 못 읽어서 '시스템'으로 그리고, 화면에서 저장 값으로 바꿈
  const choice = useSyncExternalStore(
    subscribeTheme,
    readThemeChoice,
    () => "system" as const,
  );
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = OPTIONS.find((option) => option.value === choice);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  // 열리면 지금 고른 항목으로 포커스, 바깥을 누르면 닫음 (누른 곳의 포커스를 뺏지 않음)
  useEffect(() => {
    if (!open) return;
    const index = OPTIONS.findIndex((option) => option.value === choice);
    itemRefs.current[index]?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!anchorRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, choice]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = itemRefs.current;
    const focused = items.findIndex((item) => item === document.activeElement);
    let next = -1;
    if (event.key === "ArrowDown") next = (focused + 1) % OPTIONS.length;
    else if (event.key === "ArrowUp")
      next = (focused - 1 + OPTIONS.length) % OPTIONS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = OPTIONS.length - 1;
    else if (event.key === "Escape") {
      // 드로어의 Esc(메뉴 전체 닫기)까지 가지 않게 함. 드로어는 document에서 듣고 있어
      // stopPropagation으로는 못 막으니 preventDefault를 보고 건너뜀
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    } else if (event.key === "Tab") {
      setOpen(false);
      return;
    } else return;
    event.preventDefault();
    items[next]?.focus();
  };

  const Button =
    placement === "collapsed" ? ThemeSwitchCollapsedButton : ThemeSwitchButton;
  const Container =
    placement === "collapsed"
      ? ThemeSwitchCollapsedContainer
      : ThemeSwitchContainer;

  return (
    <Container>
      <ThemeSwitchAnchor ref={anchorRef}>
        <Button
          ref={buttonRef}
          type="button"
          aria-label={`화면 테마: ${current?.label ?? "시스템"}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((value) => !value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
            }
          }}
        >
          <ThemeIcon choice={choice} />
        </Button>
        {open && (
          <ThemeMenu
            id={menuId}
            role="menu"
            aria-label="화면 테마"
            placement={placement === "collapsed" ? "down" : "up"}
            onKeyDown={handleMenuKeyDown}
          >
            {OPTIONS.map((option, index) => {
              const checked = choice === option.value;
              return (
                <ThemeMenuItem
                  key={option.value}
                  ref={(node) => {
                    itemRefs.current[index] = node;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={checked}
                  tabIndex={-1}
                  onClick={() => {
                    setThemeChoice(option.value);
                    close(true);
                  }}
                >
                  {option.label}
                  <ThemeMenuCheck>{checked && <CheckIcon />}</ThemeMenuCheck>
                </ThemeMenuItem>
              );
            })}
          </ThemeMenu>
        )}
      </ThemeSwitchAnchor>
    </Container>
  );
}

function ThemeIcon({ choice }: { choice: ThemeChoice }) {
  if (choice === "light") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (choice === "dark") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M13.5 9.6A5.5 5.5 0 0 1 6.4 2.5a5.5 5.5 0 1 0 7.1 7.1Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect
        x="1.75"
        y="2.5"
        width="12.5"
        height="8.5"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M5.5 14h5M8 11v3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
