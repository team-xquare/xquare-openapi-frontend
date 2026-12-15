import styled from "@emotion/styled";
import { Xquare_colors } from "../../styles/colors";

export const ProjectSelectorWrap = styled.div`
  position: relative;
  width: 100%;
`;

// 신청서 입력칸과 같은 모양 (흰 배경 · 1px 테두리 · radius 8)
export const ProjectTrigger = styled.button`
  align-items: center;
  background: ${Xquare_colors.white};
  border: 1px solid #d4d4d8;
  border-radius: 8px;
  box-sizing: border-box;
  color: #111111;
  cursor: pointer;
  display: flex;
  font: inherit;
  font-size: 14px;
  gap: 8px;
  justify-content: space-between;
  line-height: 1.5;
  padding: 11px 14px;
  text-align: left;
  width: 100%;

  &:focus-visible {
    border-color: ${Xquare_colors.purple[500]};
    outline: none;
  }
`;

export const ProjectTriggerName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ProjectChevron = styled.span<{ open: boolean }>`
  font-size: 11px;
  transform: rotate(${(props) => (props.open ? "180deg" : "0deg")});
  transition: transform 120ms ease;
`;

export const ProjectMenu = styled.div`
  background: ${Xquare_colors.white};
  border: 1px solid ${Xquare_colors.slate[200]};
  border-radius: 8px;
  box-shadow: 0 8px 20px #00000018;
  left: 0;
  overflow: hidden;
  position: absolute;
  top: calc(100% + 4px);
  width: 100%;
  z-index: 10;
`;

export const ProjectOption = styled.button<{ selected?: boolean }>`
  background: ${(props) =>
    props.selected ? Xquare_colors.purple[100] : Xquare_colors.white};
  border: 0;
  border-bottom: 1px solid ${Xquare_colors.slate[200]};
  color: ${Xquare_colors.slate[900]};
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  text-align: left;
  width: 100%;

  &:hover,
  &:focus-visible {
    background: ${Xquare_colors.purple[100]};
    outline: none;
  }

  &:last-child {
    border-bottom: 0;
  }
`;

export const ProjectOptionName = styled.span`
  align-items: center;
  display: flex;
  font-size: 15px;
  font-weight: 600;
  gap: 7px;
`;

export const ProjectOptionDescription = styled.span`
  color: ${Xquare_colors.gray[600]};
  font-size: 12px;
`;

export const ProjectCheck = styled.span`
  font-size: 14px;
`;
