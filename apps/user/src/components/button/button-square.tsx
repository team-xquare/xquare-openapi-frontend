import type { ReactNode } from "react";
import { SquareButton } from "./button-square-style";

// 로그인 · 회원가입 · 비밀번호 찾기의 제출 버튼 (XQUARE 인프라 서비스의 Button_square 크기)
interface ButtonSquareProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export function Button_square({
  children,
  onClick,
  disabled = false,
  type = "button",
}: ButtonSquareProps) {
  return (
    <SquareButton type={type} onClick={onClick} disabled={disabled}>
      {children}
    </SquareButton>
  );
}
