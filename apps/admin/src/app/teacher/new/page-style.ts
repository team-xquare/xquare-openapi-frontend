import styled from "@emotion/styled";
import { Xquare_theme } from "../../../styles/colors";
import { Select } from "../../club/page-style";
import {
  Actions,
  Field,
  FieldLabel,
  SaveButton,
} from "../../student/new/page-style";

// 학생 등록 화면과 같이 쓰는 Field는 칸 전체를 label로 감싸서, 안내 문구까지 라벨이 됨.
// 교직원 폼은 label을 입력칸과 htmlFor로 이어 주려고 같은 모양의 div와 label을 따로 씀
export const TeacherField = Field.withComponent("div");
export const TeacherFieldLabel = FieldLabel.withComponent("label");

// 동아리 폼과 같은 선택 상자. 고를 수 없을 때만 회색으로 채움
export const TeacherSelect = styled(Select)`
  font-weight: 400;

  &:disabled {
    background: ${Xquare_theme.surfaceDisabled};
    border-color: ${Xquare_theme.border};
    color: ${Xquare_theme.textSub};
    opacity: 1;
  }
`;

// 저장 버튼 옆의 `저장하고 계속 등록`. 저장 버튼과 같은 크기에 보조 버튼 색을 씀
export const SaveAndContinueButton = styled(SaveButton)`
  background: ${Xquare_theme.bg};
  border: 1px solid ${Xquare_theme.borderStrong};
  color: ${Xquare_theme.text};
  font-weight: 500;

  &:hover:not(:disabled) {
    background: ${Xquare_theme.surface};
  }
`;

export const SelectionNote = styled.p`
  color: ${Xquare_theme.textSub};
  font-size: 13px;
  font-weight: 400;
  line-height: 1.4;
  margin: -2px 0 0;
`;

export const CheckboxGroup = styled.div`
  display: grid;
  gap: 20px;
  margin-top: -2px;
`;

export const CheckboxLabel = styled.label`
  align-items: center;
  color: ${Xquare_theme.text};
  display: flex;
  font-size: 14px;
  font-weight: 400;
  gap: 12px;
`;

export const Checkbox = styled.input`
  accent-color: ${Xquare_theme.accent};
  appearance: none;
  border: 1px solid ${Xquare_theme.borderStrong};
  border-radius: 4px;
  height: 20px;
  margin: 0;
  position: relative;
  width: 20px;

  &:checked {
    background: ${Xquare_theme.accent};
    border-color: ${Xquare_theme.accent};
  }

  &:checked::after {
    border: solid ${Xquare_theme.onAccent};
    border-width: 0 2px 2px 0;
    content: "";
    height: 10px;
    left: 6px;
    position: absolute;
    top: 3px;
    transform: rotate(45deg);
    width: 5px;
  }
`;

export const TwoFields = styled.div`
  display: grid;
  gap: 18px;
  grid-template-columns: 1fr 1fr;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

export const BottomActions = styled(Actions)`
  justify-content: flex-start;
  margin-top: 34px;
  max-width: 944px;
  width: 100%;
`;

export const EditBottomActions = styled(Actions)`
  margin-top: 34px;
  max-width: 944px;
  width: 100%;
`;

export const EditActionGroup = styled.div`
  display: flex;
  gap: 12px;
`;
