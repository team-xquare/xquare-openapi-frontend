import styled from "@emotion/styled";
import Link from "next/link";
import { Xquare_colors } from "../../../index";

const LABEL_FONT_SIZE = "14px";
const LABEL_FONT_WEIGHT = "600";
const TRANSITION_DURATION = "0.05s";

interface SideBarMenuItemLabelProps {
  $isActive?: boolean;
}

// $로 시작하는 값은 스타일에만 쓰고 a 태그 속성으로 넘기지 않음
export const SideBarMenuItemLabel = styled(Link, {
  shouldForwardProp: (prop) => !prop.startsWith("$"),
})<SideBarMenuItemLabelProps>`
  color: ${(props) =>
    props.$isActive ? Xquare_colors.white : Xquare_colors.purple[500]};
  cursor: pointer;
  display: block;
  font-size: ${LABEL_FONT_SIZE};
  font-style: normal;
  font-weight: ${LABEL_FONT_WEIGHT};
  line-height: 1.5;
  padding: 0;
  text-align: left;
  transition: color ${TRANSITION_DURATION} linear;
  width: 100%;

  &:hover,
  &:focus-visible {
    color: ${Xquare_colors.white};
  }

  &:focus-visible {
    outline: 2px solid ${Xquare_colors.white};
    outline-offset: 2px;
  }
`;
