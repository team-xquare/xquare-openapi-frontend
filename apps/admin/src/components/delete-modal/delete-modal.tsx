"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import styled from "@emotion/styled";
import { Xquare_colors } from "../../styles/colors";
import { ModalError } from "../request-status/request-status-style";

export type DeleteModalRelation = {
  title: string;
  description: string;
};

type DeleteModalProps = {
  title: string;
  description?: string;
  // 함께 정리되는 연결. 없으면(삭제가 아닌 확인 창) 목록 칸을 그리지 않음
  relations?: DeleteModalRelation[];
  // 확인 버튼 문구. 삭제가 아닌 확인(작성 중 나가기 등)에도 같은 창을 씀
  confirmLabel?: string;
  // 닫기 버튼 문구. 작성 중 나가기 확인에서는 '계속 작성'
  cancelLabel?: string;
  // 삭제 요청 중. 버튼을 막고 Esc · 바깥 클릭으로 닫지 않음
  pending?: boolean;
  // 삭제 실패 문구
  error?: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteModal({
  title,
  description = "삭제하면 되돌릴 수 없습니다. 아래 연결이 함께 정리됩니다.",
  relations,
  confirmLabel = "삭제",
  cancelLabel = "취소",
  pending = false,
  error,
  onCancel,
  onConfirm,
}: DeleteModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  // 부모가 렌더마다 새 함수를 넘겨도 effect가 다시 돌아 포커스가 튀지 않게 함
  const cancel = useEffectEvent(() => {
    if (!pending) onCancel();
  });

  const overlayRef = useRef<HTMLDivElement>(null);

  // 창 밖 내용을 inert로 막아 스크린 리더 · 키보드가 창 뒤를 읽지 못하게 함.
  // 닫을 때 포커스를 되돌리기 전에 풀리도록 포커스 effect보다 먼저 둠
  useEffect(() => {
    const blocked: HTMLElement[] = [];
    for (
      let node: HTMLElement | null = overlayRef.current;
      node && node !== document.body;
      node = node.parentElement
    ) {
      for (const sibling of Array.from(node.parentElement?.children ?? [])) {
        if (sibling === node || !(sibling instanceof HTMLElement)) continue;
        if (sibling.inert) continue;
        sibling.inert = true;
        blocked.push(sibling);
      }
    }
    return () => {
      for (const element of blocked) element.inert = false;
    };
  }, []);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        cancel();
        return;
      }

      if (event.key !== "Tab" || !panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, []);

  // 누른 삭제 버튼이 막히면 포커스가 사라지므로 창으로 옮김
  useEffect(() => {
    if (pending) panelRef.current?.focus();
  }, [pending]);

  return (
    <Overlay ref={overlayRef}>
      <Dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-busy={pending || undefined}
        onClick={(event) => {
          if (event.target === event.currentTarget && !pending) onCancel();
        }}
      >
        <Panel ref={panelRef} tabIndex={-1}>
          <Heading id="delete-modal-title">{title}</Heading>
          <Description>{description}</Description>
          {relations && (
            <Relations>
              {relations.map((relation) => (
                <Relation key={relation.title}>
                  <strong>· {relation.title}</strong>
                  <span>{relation.description}</span>
                </Relation>
              ))}
            </Relations>
          )}
          {error && <ModalError role="alert">{error}</ModalError>}
          <Actions>
            <CancelButton type="button" disabled={pending} onClick={onCancel}>
              {cancelLabel}
            </CancelButton>
            <ConfirmButton type="button" disabled={pending} onClick={onConfirm}>
              {pending ? "삭제 중…" : confirmLabel}
            </ConfirmButton>
          </Actions>
        </Panel>
      </Dialog>
    </Overlay>
  );
}

const Overlay = styled.div`
  align-items: center;
  background: ${Xquare_colors.black}80;
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 20px;
  position: fixed;
  z-index: 10;
`;

const Dialog = styled.div`
  width: min(600px, 100%);
`;

const Panel = styled.div`
  background: ${Xquare_colors.white};
  border-radius: 16px;
  box-shadow: 0 16px 48px ${Xquare_colors.black}24;
  padding: 34px 36px 28px;
`;

const Heading = styled.h2`
  color: ${Xquare_colors.slate[900]};
  font-size: 22px;
  margin: 0 0 12px;
`;

const Description = styled.p`
  color: ${Xquare_colors.slate[600]};
  font-size: 15px;
  margin: 0 0 18px;
`;

const Relations = styled.div`
  background: ${Xquare_colors.slate[50]};
  border-radius: 10px;
  display: grid;
  gap: 14px;
  padding: 16px 18px;
`;

const Relation = styled.div`
  color: ${Xquare_colors.slate[600]};
  display: grid;
  font-size: 13px;
  gap: 4px;

  strong {
    color: ${Xquare_colors.slate[900]};
    font-size: 14px;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 26px;
`;

const CancelButton = styled.button`
  background: ${Xquare_colors.white};
  border: 1px solid ${Xquare_colors.slate[400]};
  border-radius: 8px;
  color: ${Xquare_colors.slate[900]};
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  height: 40px;
  padding: 0 20px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const ConfirmButton = styled.button`
  background: ${Xquare_colors.red[600]};
  border: 0;
  border-radius: 8px;
  color: ${Xquare_colors.white};
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  height: 40px;
  padding: 0 20px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;
