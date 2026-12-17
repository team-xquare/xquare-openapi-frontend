import styled from "@emotion/styled";
import { Xquare_tones } from "../../styles/colors";

export type TagTone =
  | "public"
  | "school"
  | "restricted"
  | "approved"
  | "pending"
  | "rejected"
  | "neutral";

// 배지 · 태그는 모두 배경 없는 얇은 테두리 태그. 단계 · 상태마다 글자 / 테두리 색만 다름
const TAG_TONES: Record<TagTone, { text: string; border: string }> = {
  public: Xquare_tones.public,
  school: Xquare_tones.school,
  restricted: Xquare_tones.restricted,
  approved: Xquare_tones.school,
  pending: Xquare_tones.restricted,
  rejected: Xquare_tones.danger,
  neutral: Xquare_tones.neutral,
};

export const Tag = styled.span<{ $tone: TagTone }>`
  align-items: center;
  background: transparent;
  border: 1px solid ${(props) => TAG_TONES[props.$tone].border};
  border-radius: 4px;
  color: ${(props) => TAG_TONES[props.$tone].text};
  display: inline-flex;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  padding: 1px 8px;
  white-space: nowrap;
`;
