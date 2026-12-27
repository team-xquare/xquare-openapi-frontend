import styled from "@emotion/styled";
import { Xquare_theme } from "../../styles/colors";

export type TagTone =
  | "public"
  | "school"
  | "restricted"
  | "approved"
  | "pending"
  | "rejected"
  | "neis";

// 테두리는 글자색을 옅게(라이트 40%) 써서 글자보다 튀지 않게 함
const tone = (text: string, border: string) => ({ text, border });

const GREEN = tone(Xquare_theme.success, Xquare_theme.tagSuccessLine);
const ORANGE = tone(Xquare_theme.pending, Xquare_theme.tagPendingLine);
const RED = tone(Xquare_theme.danger, Xquare_theme.tagDangerLine);
// admin 팔레트에는 user 공개 태그의 파랑이 없어 회색으로 둠
const GRAY = tone(Xquare_theme.textSub, Xquare_theme.tagNeutralLine);

// user 앱 Tag와 같은 모양. 배경 없는 얇은 테두리에 단계 · 상태마다 색만 다름
const TAG_TONES: Record<TagTone, { text: string; border: string }> = {
  public: GRAY,
  school: GREEN,
  restricted: ORANGE,
  approved: GREEN,
  pending: ORANGE,
  rejected: RED,
  // 나이스에서 받아온 학사 일정
  neis: GRAY,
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
