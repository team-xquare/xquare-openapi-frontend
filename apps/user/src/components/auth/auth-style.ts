import styled from "@emotion/styled";
import Image from "next/image";
import Link from "next/link";
import { Xquare_colors, Xquare_theme } from "../../styles/colors";
import { AUTH_FONT_FAMILY } from "./auth-font";

// XQUARE 인프라 서비스의 링크 색이 공통 색상 토큰에 없어 따로 지정
const LINK_COLOR = Xquare_theme.authLink;
const MOBILE = "@media (max-width: 650px)";

export const AuthContainer = styled.div`
  background-color: ${Xquare_theme.bg};
  display: flex;
  flex-direction: row;
  min-height: 100%;
  word-break: keep-all;

  ${MOBILE} {
    flex-direction: column;
  }
`;

export const AuthIntro = styled.div`
  align-items: center;
  background-color: ${Xquare_theme.accent};
  box-shadow: inset -4px 0 10px ${Xquare_colors.black}59;
  display: flex;
  flex: 1 1 65%;
  justify-content: center;

  ${MOBILE} {
    max-height: 30vh;
    padding: 0.7rem 0;
    width: 100%;
  }
`;

export const AuthLogo = styled(Image)`
  height: auto;
  max-width: 360px;
  width: 55%;

  ${MOBILE} {
    max-height: 28vh;
    width: 43%;
  }
`;

export const AuthPanel = styled.div`
  align-items: center;
  display: flex;
  flex: 1 1 35%;
  flex-direction: column;
  gap: 2rem;
  margin-top: 15vh;

  ${MOBILE} {
    margin-top: 7vh;
  }
`;

export const AuthFormCard = styled.form`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  max-width: 450px;
  width: 100%;
`;

export const AuthTitle = styled.h1`
  color: ${Xquare_theme.textBlack};
  font-family: ${AUTH_FONT_FAMILY};
  font-size: 35px;
  font-weight: 800;
  line-height: normal;
  margin: 0;
  text-align: center;
`;

// 단계가 바뀔 때 입력칸 묶음을 살짝 내리며 사라지게 함
export const AuthInputs = styled.div<{ isFading?: boolean }>`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: 9.8rem;
  opacity: ${(props) => (props.isFading ? 0 : 1)};
  transform: translateY(${(props) => (props.isFading ? "10px" : "0")});
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
  width: 100%;

  ${MOBILE} {
    margin-bottom: 3rem;
  }
`;

// 비밀번호 변경 완료처럼 폼 위에 보여 줄 안내. 연한 초록 바탕에 진한 글자로 대비를 확보함
export const AuthNotice = styled.p`
  background: ${Xquare_theme.authNoticeBg};
  border-radius: 8px;
  box-sizing: border-box;
  color: ${Xquare_theme.textDeep};
  font-family: ${AUTH_FONT_FAMILY};
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
  max-width: 100%;
  padding: 0.7rem 0.9rem;
  /* 입력칸(Input_text)과 같은 폭 */
  width: 300px;
`;

export const AuthFormActions = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  width: 100%;
`;

export const AuthLinkRow = styled.p`
  align-items: center;
  color: ${Xquare_theme.textBlack};
  display: flex;
  font-size: 12px;
  gap: 0.6rem;
  margin: 0;
`;

export const AuthLink = styled(Link)`
  align-items: center;
  color: ${LINK_COLOR};
  display: flex;
  font-size: 12px;
  height: 1.8rem;
  justify-content: center;
`;

// 페이지 이동 없이 이전 단계로 돌아가는 링크 모양 버튼 (인프라처럼 높이를 고정하지 않음)
export const AuthLinkButton = styled.button`
  appearance: none;
  background: transparent;
  border: 0;
  color: ${LINK_COLOR};
  cursor: pointer;
  font-size: 12px;
  line-height: normal;
  padding: 0;

  /* 요청을 보내는 동안 누를 수 없게 함 */
  &:disabled {
    color: ${Xquare_theme.textQuiet};
    cursor: default;
  }
`;

// 비밀번호 입력칸 오른쪽 아래의 비밀번호 찾기 링크
export const PasswordHelpLink = styled(Link)`
  color: ${Xquare_theme.textGray};
  display: block;
  font-family: ${AUTH_FONT_FAMILY};
  font-size: 0.8rem;
  font-weight: 500;
  text-align: right;
  width: 300px;

  /* 휴대폰에서 누르는 곳만 아래로 44px 높이까지 넓힘. 위쪽 입력칸과 겹치지 않게 글자는 제자리에 두고,
     늘어난 만큼 아래 여백을 당겨서 그 아래 배치도 그대로 둠 */
  ${MOBILE} {
    align-items: flex-start;
    display: flex;
    justify-content: flex-end;
    margin-bottom: -29px;
    min-height: 44px;
  }
`;

// 화면에는 안 보이고 스크린 리더만 바로 읽어주는 안내 (로그인 실패 등)
export const AuthLiveMessage = styled.p`
  border: 0;
  clip-path: inset(50%);
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;
