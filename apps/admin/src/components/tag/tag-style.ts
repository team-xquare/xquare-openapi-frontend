import styled from "@emotion/styled";
import { Xquare_colors, type ColorGroup } from "../../styles/colors";

export type TagTone =
  | "public"
  | "school"
  | "restricted"
  | "approved"
  | "pending"
  | "rejected";

// 테두리는 글자색을 옅게(40%) 써서 글자보다 튀지 않게 함
const tone = (color: string | ColorGroup) => ({
  text: `${color}`,
  border: `${color}66`,
});

const GREEN = tone(Xquare_colors.green[700]);
const ORANGE = tone(Xquare_colors.orange[600]);
const RED = tone(Xquare_colors.red[600]);
// admin 팔레트에는 user 공개 태그의 파랑이 없어 회색으로 둠
const GRAY = tone(Xquare_colors.slate[600]);

// user 앱 Tag와 같은 모양. 배경 없는 얇은 테두리에 단계 · 상태마다 색만 다름
const TAG_TONES: Record<TagTone, { text: string; border: string }> = {
  public: GRAY,
  school: GREEN,
  restricted: ORANGE,
  approved: GREEN,
  pending: ORANGE,
  rejected: RED,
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
