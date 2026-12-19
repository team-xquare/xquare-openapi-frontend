"use client";

import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";
import {
  Option,
  OptionList,
  Popup,
  PopupStatus,
  SearchSelectBox,
  SearchSelectInput,
} from "./search-select-style";

export interface SearchSelectOption {
  value: string;
  // 목록과 고른 뒤 칸에 보이는 이름. 검색도 이 글에서 찾음
  label: string;
}

const EMPTY_OPTION: SearchSelectOption = { value: "", label: "선택 안 함" };

const LIST_MAX_HEIGHT = 320;
const LIST_MIN_HEIGHT = 120;
// 목록과 화면 끝 사이 간격. 위쪽은 좁은 화면의 메뉴 버튼 줄에 가리지 않을 만큼 둠
const BOTTOM_GAP = 16;
const TOP_GAP = 72;

const toKeyword = (text: string) =>
  text.normalize("NFC").replace(/\s/g, "").toLowerCase();

// 아래 자리가 모자라고 위가 더 넓으면 목록을 위로 엶. 화상 키보드가 가린 자리는 빼고 잼
function measurePlacement(input: HTMLElement) {
  const { top, bottom } = input.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewTop = viewport?.offsetTop ?? 0;
  const viewBottom = viewTop + (viewport?.height ?? window.innerHeight);
  const below = viewBottom - bottom - BOTTOM_GAP;
  const above = top - viewTop - TOP_GAP;
  const isAbove = below < LIST_MAX_HEIGHT && above > below;
  return {
    isAbove,
    maxHeight: Math.max(
      LIST_MIN_HEIGHT,
      Math.min(LIST_MAX_HEIGHT, isAbove ? above : below),
    ),
  };
}

/**
 * 글자를 쳐서 목록을 거를 수 있는 선택 칸. 값이 빈 문자열이면 고르지 않은 것이고,
 * 목록 맨 위 `선택 안 함`을 고르거나 글자를 모두 지우고 나가면 빈 값이 됨.
 * 고르지 않고 나가면 친 글자를 버리고 원래 값을 다시 보여 줌
 */
export function SearchSelect({
  ref,
  id,
  value,
  options,
  placeholder,
  status,
  disabled,
  onChange,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedby,
}: {
  ref?: Ref<HTMLInputElement>;
  id: string;
  value: string;
  options: SearchSelectOption[];
  placeholder: string;
  // 선택지를 다 받지 못했을 때(불러오는 중 · 실패) 목록 안에 보일 문구
  status?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  // 친 글자. 아직 치지 않았으면 null이고 고른 이름을 보여 줌
  const [query, setQuery] = useState<string | null>(null);
  // 키보드로 옮겨 간 항목의 값. 옮기지 않았으면 null
  const [movedValue, setMovedValue] = useState<string | null>(null);
  const [placement, setPlacement] = useState({
    isAbove: false,
    maxHeight: LIST_MAX_HEIGHT,
  });

  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const keyword = toKeyword(query ?? "");
  const visibleOptions = keyword
    ? options.filter((option) => toKeyword(option.label).includes(keyword))
    : [EMPTY_OPTION, ...options];
  const findVisible = (target: string | null) =>
    visibleOptions.find((option) => option.value === target);
  // 치기 전에는 지금 값, 친 뒤에는 첫 결과(모두 지웠으면 `선택 안 함`)에서 시작
  const active =
    findVisible(movedValue) ??
    (query === null ? findVisible(value) : undefined) ??
    visibleOptions[0];
  const activeValue = active?.value;
  const isExpanded = isOpen && visibleOptions.length > 0;
  const isTyping = query !== null;
  const optionId = (option: SearchSelectOption) => `${listId}-${option.value}`;
  const statusText =
    status ?? (visibleOptions.length === 0 ? "검색 결과가 없습니다." : "");

  const open = () => {
    if (inputRef.current) setPlacement(measurePlacement(inputRef.current));
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setQuery(null);
    setMovedValue(null);
  };

  const pick = (next: string) => {
    if (next !== value) onChange(next);
    close();
  };

  // 다른 페이지로 이동해도 화면이 숨겨진 채 상태가 남으므로 숨겨질 때 닫음
  useLayoutEffect(() => close, []);

  // 열거나 고른 뒤 바로 치면 보이던 이름을 지우지 않아도 새로 검색되게 글자를 모두 선택해 둠
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!isTyping && input && document.activeElement === input) input.select();
  }, [isOpen, isTyping]);

  useEffect(() => {
    if (isOpen) activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [isOpen, activeValue]);

  // 열려 있는 동안 화상 키보드가 뜨거나 화면을 돌리면 자리를 다시 잼
  useEffect(() => {
    if (!isOpen) return;
    const update = () => {
      if (inputRef.current) setPlacement(measurePlacement(inputRef.current));
    };
    const viewport = window.visualViewport ?? window;
    viewport.addEventListener("resize", update);
    return () => viewport.removeEventListener("resize", update);
  }, [isOpen]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { key } = event;
    // 닫혀 있을 때도 Enter로 폼이 저장되지 않게 함
    if (key === "Enter") event.preventDefault();
    // 한글 조합을 끝내는 키는 넘김. Safari는 조합을 끝낸 Enter를 isComposing 없이 keyCode 229로 보냄
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;

    if (!isOpen) {
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        open();
      }
      return;
    }

    if (key === "Escape") {
      event.preventDefault();
      close();
    } else if (key === "Enter") {
      if (active) pick(active.value);
    } else if (key === "Tab") {
      // 치거나 옮겨서 표시된 항목을 고르고 다음 칸으로 감
      if (active && (isTyping || movedValue !== null)) pick(active.value);
    } else if (
      !event.shiftKey &&
      ["ArrowDown", "ArrowUp", "Home", "End"].includes(key)
    ) {
      event.preventDefault();
      const last = visibleOptions.length - 1;
      const index = visibleOptions.findIndex(
        (option) => option.value === activeValue,
      );
      const next = {
        ArrowDown: Math.min(index + 1, last),
        ArrowUp: Math.max(index - 1, 0),
        Home: 0,
        End: last,
      }[key as "ArrowDown" | "ArrowUp" | "Home" | "End"];
      setMovedValue(visibleOptions[next]?.value ?? null);
    }
  };

  return (
    <SearchSelectBox>
      <SearchSelectInput
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        value={
          query ??
          options.find((option) => option.value === value)?.label ??
          ""
        }
        placeholder={placeholder}
        disabled={disabled}
        aria-autocomplete="list"
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? listId : undefined}
        aria-activedescendant={
          isExpanded && active ? optionId(active) : undefined
        }
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
        onClick={() => {
          if (!isOpen) open();
        }}
        onChange={(event) => {
          if (!isOpen) open();
          setQuery(event.target.value);
          setMovedValue(null);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (query === "") pick("");
          else close();
        }}
      />
      {isOpen && (
        // 목록을 눌러도 입력칸이 포커스를 잃어 먼저 닫히지 않게 함
        <Popup
          data-above={placement.isAbove ? "" : undefined}
          style={{ maxHeight: placement.maxHeight }}
          onMouseDown={(event) => event.preventDefault()}
        >
          {isExpanded && (
            <OptionList id={listId} role="listbox" aria-label={placeholder}>
              {visibleOptions.map((option) => (
                <Option
                  key={option.value}
                  ref={option.value === activeValue ? activeRef : undefined}
                  id={optionId(option)}
                  role="option"
                  aria-selected={option.value === value}
                  data-active={option.value === activeValue ? "" : undefined}
                  data-empty={option.value === "" ? "" : undefined}
                  onClick={() => pick(option.value)}
                >
                  {option.label}
                </Option>
              ))}
            </OptionList>
          )}
          {statusText && <PopupStatus role="status">{statusText}</PopupStatus>}
        </Popup>
      )}
    </SearchSelectBox>
  );
}
