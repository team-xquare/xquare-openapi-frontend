import styled from "@emotion/styled";
import { Xquare_colors } from "../../index";

export const ApplyContainer = styled.main`
  display: flex;
  flex-direction: column;
  gap: 40px;
  min-height: 100%;
  padding: 40px 40px 80px;
  word-break: keep-all;

  @media (max-width: 720px) {
    gap: 40px;
    padding: 24px 18px 40px;
  }
`;

export const ApplyHeader = styled.header`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ApplyTitle = styled.h1`
  color: ${Xquare_colors.slate[900]};
  font-size: 28px;
  font-weight: 700;
  line-height: 1.3;
  margin: 0;

  @media (max-width: 520px) {
    font-size: 23px;
  }
`;

export const ApplyLead = styled.p`
  color: ${Xquare_colors.slate[500]};
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
`;

export const ApplyDescription = styled(ApplyLead)`
  color: ${Xquare_colors.slate[900]};
  font-size: 16px;
`;

export const ApplyBadge = styled.span`
  align-self: flex-start;
  background: ${Xquare_colors.green[100]};
  border-radius: 999px;
  color: ${Xquare_colors.green[500]};
  font-size: 13px;
  font-weight: 700;
  line-height: 1.5;
  padding: 2px 12px;
`;

export const ApplyRestrictedBadge = styled(ApplyBadge)`
  background: #fff0db;
  color: #c46700;
`;

export const RejectNotice = styled.div`
  background: #fff2f2;
  border: 1px solid #f5bfbf;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 24px;
  padding: 18px 24px;
`;

export const RejectNoticeTitle = styled.p`
  color: #cc2929;
  font-size: 16px;
  font-weight: 700;
  margin: 0;
`;

export const RejectNoticeReason = styled.p`
  color: #33333d;
  font-size: 15px;
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
`;

export const FixedFieldValue = styled.input`
  background: transparent;
  border: 0;
  min-width: 0;
  outline: none;
  color: ${Xquare_colors.slate[900]};
  font-size: 16px;
  font-weight: 700;
  text-align: right;
  width: 100%;

  @media (max-width: 560px) {
    text-align: left;
  }
`;

export const ApplyForm = styled.form`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  gap: 80px;
`;

export const ApplySection = styled.section`
  display: flex;
  flex-direction: column;
  margin-bottom: 24px;
`;

export const StepTitle = styled.h2`
  color: ${Xquare_colors.slate[900]};
  font-size: 18px;
  font-weight: 700;
  line-height: 1.45;
  margin: 0 0 10px;
`;

export const FieldRow = styled.div`
  align-items: center;
  border-bottom: 1px solid ${Xquare_colors.gray[300]};
  display: flex;
  gap: 24px;
  min-height: 54px;
  justify-content: space-between;
  padding: 8px 0;

  @media (max-width: 560px) {
    align-items: stretch;
    flex-direction: column;
    gap: 8px;
    justify-content: center;
    min-height: 74px;
  }
`;

export const FieldLabel = styled.label`
  color: ${Xquare_colors.slate[900]};
  flex: 0 0 auto;
  font-size: 16px;
  line-height: 1.5;
`;

export const TextareaFieldRow = styled(FieldRow)`
  align-items: flex-end;

  label {
    padding-bottom: 4px;
  }

  @media (max-width: 560px) {
    align-items: stretch;
  }
`;

export const FieldInput = styled.input`
  background: transparent;
  border: 0;
  border-radius: 0;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 16px;
  font-weight: 400;
  min-width: 0;
  outline: none;
  padding: 4px 0;
  text-align: right;
  width: min(60%, 420px);

  &::placeholder {
    color: ${Xquare_colors.gray[400]};
    opacity: 1;
  }

  &:focus-visible {
    box-shadow: 0 1px 0 ${Xquare_colors.blue[500]};
  }

  @media (max-width: 560px) {
    text-align: left;
    width: 100%;
  }
`;

export const FieldTextarea = styled.textarea`
  background: transparent;
  border: 0;
  border-radius: 0;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  min-height: 48px;
  min-width: 0;
  outline: none;
  padding: 4px 0;
  resize: vertical;
  text-align: right;
  width: min(60%, 720px);

  &::placeholder {
    color: ${Xquare_colors.gray[400]};
    opacity: 1;
  }

  &:focus-visible {
    box-shadow: 0 1px 0 ${Xquare_colors.blue[500]};
  }

  @media (max-width: 560px) {
    text-align: left;
    width: 100%;
  }
`;

export const FieldSelect = styled.select`
  appearance: auto;
  background: transparent;
  border: 0;
  border-radius: 0;
  color: ${Xquare_colors.slate[900]};
  font: inherit;
  font-size: 16px;
  font-weight: 400;
  min-width: 0;
  outline: none;
  padding: 4px 24px 4px 0;
  text-align: right;
  width: min(60%, 420px);

  &:focus-visible {
    box-shadow: 0 1px 0 ${Xquare_colors.blue[500]};
  }

  @media (max-width: 560px) {
    text-align: left;
    width: 100%;
  }
`;

export const CompleteButton = styled.button`
  align-items: center;
  align-self: flex-end;
  background: ${Xquare_colors.white};
  border: 1px solid ${Xquare_colors.gray[500]};
  border-radius: 10px;
  color: ${Xquare_colors.gray[500]};
  cursor: pointer;
  display: inline-flex;
  font-size: 15px;
  gap: 8px;
  justify-content: center;
  margin-top: auto;
  min-height: 40px;
  min-width: 100px;
  padding: 0 18px;

  transition:
    background-color 120ms ease,
    color 120ms ease,
    border-color 120ms ease;

  &:hover:not(:disabled),
  &:focus-visible:not(:disabled) {
    background: ${Xquare_colors.blue[500]};
    color: ${Xquare_colors.white};
    outline: none;
  }

  &:disabled {
    border-color: ${Xquare_colors.gray[400]};
    color: ${Xquare_colors.gray[400]};
    cursor: not-allowed;
  }
`;
