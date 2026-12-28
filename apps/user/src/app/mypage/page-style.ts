import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_theme, Xquare_tones } from "../../styles/colors";
import { Xquare_fonts } from "../../styles/fonts";

export const MyPageContainer = styled.div`
  color: ${Xquare_theme.text};
  display: flex;
  flex-direction: column;
  gap: 44px;
  min-height: 100%;
  padding: 54px 46px 80px;
  word-break: keep-all;

  @media (max-width: 800px) {
    gap: 32px;
    padding: 32px 20px 60px;
  }
`;

export const PageHeader = styled.header``;

export const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  line-height: 1.35;
  margin: 0 0 10px;
`;

export const PageLead = styled.p`
  color: ${Xquare_theme.textGray};
  font-size: 17px;
  margin: 0;
`;

export const PageNotes = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ProjectArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const SectionTitle = styled.h2`
  font-size: 22px;
  font-weight: 700;
  line-height: 1.4;
  margin: 0;
`;

export const AccountDetails = styled.dl`
  border-block: 1px solid ${Xquare_theme.border};
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 12px 0 0;
  padding: 16px 0;
`;

export const AccountRow = styled.div`
  display: grid;
  font-size: 16px;
  grid-template-columns: 140px minmax(0, 1fr);
  line-height: 1.5;

  dt {
    color: ${Xquare_theme.textGray};
    font-weight: 500;
  }
  dd {
    margin: 0;
  }

  @media (max-width: 560px) {
    grid-template-columns: 100px minmax(0, 1fr);
  }
`;

export const ProjectSectionHeader = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 0;

  @media (max-width: 640px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }
`;

export const ProjectStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const CardActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ButtonBase = `
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.borderStrong};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  min-height: 44px;
  padding: 0 18px;
`;

export const ActionButton = styled.button`
  ${ButtonBase}

  &:disabled {
    color: ${Xquare_theme.textHint};
    cursor: not-allowed;
  }
`;
export const AddProjectButton = ActionButton;

export const DangerButton = styled.button`
  ${ButtonBase}
  color: ${Xquare_theme.danger};
`;

export const ProjectCard = styled.article`
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.border};
  border-radius: 12px;
  margin-bottom: 0;
  padding: 28px 32px;
`;

export const ProjectList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const ProjectCardHeader = styled.header`
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding-bottom: 16px;

  @media (max-width: 760px) {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }
`;

export const ProjectName = styled.h3`
  font-size: 20px;
  margin: 0;
`;

export const ProjectNameEdit = styled.button`
  background: transparent;
  border: 0;
  color: ${Xquare_theme.link};
  cursor: pointer;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  margin-left: 8px;
  padding: 0;
`;

export const ProjectMeta = styled.dl`
  border-top: 1px solid ${Xquare_theme.border};
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 16px 0 4px;
`;

export const FieldMeta = styled.div`
  display: grid;
  font-size: 16px;
  grid-template-columns: 120px minmax(0, 1fr);

  dt {
    color: ${Xquare_theme.textGray};
    font-weight: 500;
  }
  dd {
    margin: 0;
  }
`;

export const KeyPrefix = styled.code`
  font-family: ${Xquare_fonts.mono};
  font-size: 15px;
`;

export const ProjectTableWrap = styled.div`
  margin-top: 14px;
  overflow-x: auto;
  /* 표는 화면 폭이 아니라 카드 안에서 쓸 수 있는 폭에 맞춰 모양을 바꿈 */
  container-type: inline-size;
`;

// 이 폭보다 좁으면 표의 한 줄을 카드처럼 쌓아서 옆으로 밀지 않고 다 보이게 함
const STACKED_TABLE = "@container (max-width: 799px)";


export const ProjectTable = styled.table`
  border: 1px solid ${Xquare_theme.border};
  border-collapse: separate;
  border-radius: 8px;
  border-spacing: 0;
  font-size: 15px;
  overflow: hidden;
  width: 100%;

  ${STACKED_TABLE} {
    display: block;

    tbody {
      display: block;
    }
    /* 열 제목은 화면에서만 숨기고 화면 읽기 프로그램에는 남김 */
    thead {
      clip-path: inset(50%);
      height: 1px;
      overflow: hidden;
      position: absolute;
      width: 1px;
    }
  }
`;

export const TableRow = styled.tr`
  ${STACKED_TABLE} {
    border-bottom: 1px solid ${Xquare_theme.border};
    display: grid;
    padding: 14px 16px;
    position: relative;
    row-gap: 8px;

    &:last-child {
      border-bottom: 0;
    }
  }
`;

export const TableHeader = styled.th`
  background: ${Xquare_theme.surface};
  border-bottom: 1px solid ${Xquare_theme.border};
  color: ${Xquare_theme.textGray};
  font-weight: 600;
  padding: 14px 16px;
  text-align: left;
  white-space: nowrap;
`;

export const TableCell = styled.td`
  border-bottom: 1px solid ${Xquare_theme.border};
  padding: 14px 16px;
  vertical-align: middle;

  &:first-child {
    min-width: 170px;
  }
  /* 날짜가 하이픈에서 끊기지 않게 함 */
  &:nth-child(4) {
    white-space: nowrap;
  }
  &:last-child {
    white-space: nowrap;
  }
  tr:last-child & {
    border-bottom: 0;
  }
  code {
    font-size: 14px;
  }

  ${STACKED_TABLE} {
    border-bottom: 0;
    grid-column: 1 / -1;
    padding: 0;

    /* 분야 이름과 상태 태그는 첫 줄에 나란히. 설명 · 반려 사유는 그 아래 카드 너비 전체를 씀
       (상태 태그는 첫 줄 오른쪽에 띄우고, 이름 줄만 그만큼 비워 둠) */
    &:first-child {
      min-width: 0;
    }
    &:nth-child(2) {
      /* 칸 지정을 풀어야 right가 줄의 테두리 기준이 됨 */
      grid-column: auto;
      position: absolute;
      right: 16px;
      top: 16px;
      white-space: nowrap;
    }
    /* 열 제목이 없어 날짜가 무엇인지 알 수 있게 붙임 */
    &:nth-child(4) {
      color: ${Xquare_theme.textGray};
    }
    &:nth-child(4)::before {
      content: "신청 ";
    }
    /* 관리할 것이 없는 줄(만료 · 신청서 없는 분야)은 빈칸을 두지 않음 */
    &:empty {
      display: none;
    }
  }
`;

export const AreaName = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;

  /* 띄어쓰기 없는 긴 분야 이름도 칸 안에서 줄바꿈 */
  strong {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  ${STACKED_TABLE} {
    min-height: 26px;
    padding-right: 88px;
  }
`;

export const InfoText = styled.p<{ $rejected?: boolean; $noMargin?: boolean }>`
  color: ${(props) =>
    props.$rejected ? Xquare_theme.danger : Xquare_theme.textGray};
  font-size: 16px;
  margin: ${(props) => (props.$noMargin ? 0 : "4px 0 0")};
`;

// 반려 사유는 두 줄까지만 보여 줌 (전체는 다시 신청 화면에서)
export const RejectReasonText = styled(InfoText)`
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  display: -webkit-box;
  overflow: hidden;
  overflow-wrap: anywhere;
`;

export const ExpiredText = styled.span`
  color: ${Xquare_theme.danger};
  font-weight: 700;
`;

// 만료 임박은 만료됨(빨강)과 구분해 주황(승인 대기 태그와 같은 색)
export const ExpiringText = styled.span`
  color: ${Xquare_tones.restricted.text};
  font-weight: 700;
`;

export const EmptyProjectNote = styled.p`
  color: ${Xquare_theme.textGray};
  font-size: 16px;
  line-height: 1.5;
  margin: 16px 0 0;

  /* 프로젝트 5개 제한 안내로 코드가 준 포커스라 테두리를 그리지 않음 */
  &[tabindex="-1"]:focus {
    outline: none;
  }
`;

export const TextLink = styled(Link)`
  color: ${Xquare_theme.link};
  font-weight: 600;
  white-space: nowrap;
`;

export const TextButton = styled.button`
  background: none;
  border: 0;
  color: ${Xquare_theme.link};
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  padding: 0;
  white-space: nowrap;
`;
