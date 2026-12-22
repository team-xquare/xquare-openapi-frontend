import styled from "@emotion/styled";
import { Xquare_theme } from "../../styles/colors";
import { PrimaryButton } from "../../components/auth-layout/auth-layout-style";

export const LoginForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 100%;
  width: 360px;
`;

export const LoginTitle = styled.h1`
  color: ${Xquare_theme.text};
  font-size: 28px;
  font-weight: 700;
  line-height: normal;
  margin: 0;
`;

export const LoginField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const LoginLabel = styled.label`
  color: ${Xquare_theme.text};
  font-size: 14px;
  font-weight: 700;
  line-height: normal;
`;

export const LoginInput = styled.input`
  border: 1px solid ${Xquare_theme.borderStrong};
  border-radius: 8px;
  color: ${Xquare_theme.text};
  font: inherit;
  font-size: 15px;
  height: 48px;
  padding: 0 16px;
  width: 100%;

  &::placeholder {
    color: ${Xquare_theme.textSub};
  }

  &:focus {
    border-color: ${Xquare_theme.accentFocus};
    outline: none;
  }

  /* 테두리 색만으로는 잘 안 보여 두께를 더함 */
  &:focus-visible {
    box-shadow: 0 0 0 1px ${Xquare_theme.accentFocus};
  }
`;

export const LoginButton = styled(PrimaryButton)`
  width: 100%;
`;

export const LoginError = styled.p`
  color: ${Xquare_theme.danger};
  font-size: 13px;
  line-height: normal;
  margin: 0;
`;

export const LoginNote = styled.div`
  color: ${Xquare_theme.textSub};
  font-size: 13px;
  line-height: normal;

  p {
    margin: 0;
  }
`;
