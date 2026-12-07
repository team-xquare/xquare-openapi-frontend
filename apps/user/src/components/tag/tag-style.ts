import styled from "@emotion/styled";

export type TagTone =
  | "public"
  | "school"
  | "restricted"
  | "approved"
  | "pending"
  | "rejected"
  | "neutral";

// 배지 · 태그는 모두 배경 없는 얇은 테두리 태그. 단계 · 상태마다 글자 / 테두리 색만 다름
const TAG_TONES: Record<TagTone, { color: string; border: string }> = {
  public: { color: "#2e54cc", border: "#a9bcf2" },
  school: { color: "#17803d", border: "#9fd3b2" },
  restricted: { color: "#b86105", border: "#f0b37a" },
  approved: { color: "#17803d", border: "#9fd3b2" },
  pending: { color: "#b86105", border: "#f0b37a" },
  rejected: { color: "#c62828", border: "#f0a8a8" },
  neutral: { color: "#475467", border: "#d0d5dd" },
};

export const Tag = styled.span<{ $tone: TagTone }>`
  align-items: center;
  background: transparent;
  border: 1px solid ${(props) => TAG_TONES[props.$tone].border};
  border-radius: 4px;
  color: ${(props) => TAG_TONES[props.$tone].color};
  display: inline-flex;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  padding: 1px 8px;
  white-space: nowrap;
`;
