import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme, Xquare_tones } from "../../index";

// 신청서 공통 색 (Figma 초안 기준)
const INK = Xquare_theme.textInk;
const TEXT = Xquare_theme.textBody;
const MUTED = Xquare_theme.textSubZinc;
const BORDER = Xquare_theme.borderInput;
const LINE = Xquare_theme.borderZinc;
const WARN = Xquare_tones.restricted.text;

export const ApplyContainer = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 0 auto;
  /* 내용 폭 최대 960px (좌우 여백 40px 포함) */
  max-width: 1040px;
  min-height: 100%;
  padding: 40px 40px 80px;
  width: 100%;
  word-break: keep-all;

  @media (max-width: 720px) {
    padding: 24px 16px 40px;
  }
`;

export const ApplyHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const ApplyTitle = styled.h1`
  color: ${INK};
  font-size: 28px;
  font-weight: 700;
  line-height: 1.3;
  margin: 0;

  @media (max-width: 520px) {
    font-size: 23px;
  }
`;

export const ApplySubtitle = styled.p`
  color: ${Xquare_theme.textSubStrong};
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
`;

// 분야 칩
export const CategoryChips = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const CategoryChip = styled(Link)`
  background: ${Xquare_theme.bg};
  border: 1px solid ${BORDER};
  border-radius: 999px;
  color: ${TEXT};
  font-size: 14px;
  line-height: 1.4;
  padding: 9px 16px;
  text-decoration: none;

  &:hover {
    border-color: ${MUTED};
  }

  &[aria-current="page"] {
    background: ${INK};
    border-color: ${INK};
    color: ${Xquare_theme.bg};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accent};
    outline-offset: 2px;
  }
`;

// 분야 등급별 안내 카드 색 (카드 배경 / 카드 테두리). 등급 태그 색은 공용 Tag가 맡음
export const TIER_COLORS = {
  public: { bg: Xquare_tones.public.bg, border: Xquare_tones.public.line },
  school: { bg: Xquare_tones.school.bg, border: Xquare_tones.school.line },
  restricted: {
    bg: Xquare_tones.restricted.bg,
    border: Xquare_tones.restricted.line,
  },
} as const;

export type TierColor = (typeof TIER_COLORS)[keyof typeof TIER_COLORS];

export const CategoryInfoCard = styled.section<{ tier: TierColor }>`
  background: ${({ tier }) => tier.bg};
  border: 1px solid ${({ tier }) => tier.border};
  border-radius: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 20px;
`;

export const CategoryInfoHeading = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const CategoryInfoTitle = styled.h2`
  color: ${INK};
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
`;

export const CategoryInfoDescription = styled.p`
  color: ${TEXT};
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
`;

export const RejectNotice = styled.div`
  background: ${Xquare_tones.danger.bg};
  border: 1px solid ${Xquare_tones.danger.line};
  border-radius: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 20px;
`;

export const RejectNoticeTitle = styled.p`
  color: ${Xquare_theme.dangerStrong};
  font-size: 15px;
  font-weight: 700;
  margin: 0;
`;

export const RejectNoticeReason = styled.p`
  color: ${Xquare_theme.textNotice};
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
`;

export const ApplyForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

// 입력칸을 담는 카드
export const FormCard = styled.div`
  background: ${Xquare_theme.bg};
  border: 1px solid ${LINE};
  border-radius: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;

  @media (max-width: 720px) {
    padding: 20px 16px;
  }
`;

// [프로젝트 | 서비스 URL] 2열. 모바일에선 1열
export const FieldGrid = styled.div`
  display: grid;
  gap: 20px 16px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

export const FieldLabel = styled.label`
  align-items: baseline;
  color: ${INK};
  display: flex;
  font-size: 14px;
  font-weight: 500;
  gap: 6px;
  line-height: 1.5;
`;

export const FieldMark = styled.span<{ required?: boolean }>`
  color: ${({ required }) => (required ? WARN : MUTED)};
  font-size: 11px;
  font-weight: 400;
`;

export const FieldHint = styled.p<{ warn?: boolean }>`
  color: ${({ warn }) => (warn ? WARN : MUTED)};
  font-size: 12px;
  line-height: 1.5;
  margin: 0;
`;

const fieldBox = `
  background: ${Xquare_theme.bg};
  border: 1px solid ${BORDER};
  border-radius: 8px;
  box-sizing: border-box;
  color: ${INK};
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
  min-width: 0;
  outline: none;
  padding: 11px 14px;
  width: 100%;

  &::placeholder {
    color: ${Xquare_theme.textGray};
    opacity: 1;
  }

  &:focus-visible {
    border-color: ${Xquare_theme.accent};
    /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
    box-shadow: 0 0 0 1px ${Xquare_theme.accent};
  }
`;

export const FieldInput = styled.input`
  ${fieldBox}
`;

export const FieldTextarea = styled.textarea`
  ${fieldBox}
  display: block;
  height: 100px;
  resize: vertical;
`;

// 다시 신청에서 바꿀 수 없는 값
export const FixedFieldValue = styled.input`
  ${fieldBox}
  background: ${Xquare_theme.surfaceStrong};
  color: ${TEXT};
`;

export const FieldCounter = styled.span`
  align-self: flex-end;
  color: ${Xquare_theme.textMuted};
  font-size: 12px;
`;

// 카드 밖 아래 줄: 왼쪽 안내, 오른쪽 신청하기
export const ApplyFooter = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  justify-content: space-between;
`;

export const ApplyFooterHint = styled.p<{ warn?: boolean }>`
  color: ${({ warn }) => (warn ? WARN : MUTED)};
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
`;

// 흰 글씨 대비가 4.5:1 이상이 되도록 purple[500]보다 진한 400을 씀
export const SubmitButton = styled.button`
  background: ${Xquare_theme.accentHover};
  border: 0;
  border-radius: 8px;
  color: ${Xquare_theme.onAccent};
  cursor: pointer;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  margin-left: auto;
  min-height: 40px;
  padding: 0 20px;

  &:focus-visible {
    outline: 2px solid ${Xquare_theme.accent};
    outline-offset: 2px;
  }

  &:disabled {
    background: ${LINE};
    color: ${Xquare_theme.textMuted};
    cursor: not-allowed;
  }
`;
