"use client";

import type { ReactNode } from "react";
import { Tag } from "../../components/tag";
import { ENDPOINT_GROUPS } from "../all-content";
import {
  SERVICE_URL_MAX_LENGTH,
  SERVICE_URL_PATTERN,
} from "../mypage/project-api";
import {
  CategorySwitcher,
  type ApplyFormCategory,
  type ApplyFormValues,
} from "./category-switcher";
import {
  ApplyFooter,
  ApplyFooterHint,
  ApplyHeader,
  ApplySubtitle,
  ApplyTitle,
  CategoryInfoCard,
  CategoryInfoDescription,
  CategoryInfoHeading,
  CategoryInfoTitle,
  Field,
  FieldCounter,
  FieldHint,
  FieldInput,
  FieldLabel,
  FieldMark,
  FieldTextarea,
  FixedFieldValue,
  SubmitButton,
  TIER_COLORS,
} from "./page-style";

const PURPOSE_MAX_LENGTH = 200;

// 분야 등급(ENDPOINT_GROUPS access)별 태그 문구와 설명
const TIER_TEXT = {
  public: {
    tag: "공개 API · 신청하면 바로 사용",
    description: "신청하면 바로 사용할 수 있는 공개 API입니다.",
  },
  school: {
    tag: "교내 API · 자동 승인",
    description:
      "학교 구성원이 쓸 수 있는 교내 API입니다. 사용 목적을 적고 이메일 인증을 하면 바로 승인되고, 이 프로젝트의 API 키로 호출할 수 있습니다.",
  },
  restricted: {
    tag: "제한 API · 관리자 승인 필요",
    description:
      "개인정보가 들어간 제한 API입니다. 사용 목적을 자세히 적어 신청하면 관리자가 확인한 뒤 승인하고, 승인되면 이 프로젝트의 API 키로 호출할 수 있습니다.",
  },
} as const;

// 제목 · 분야 칩 · 분야 안내 카드. 다시 신청은 반려된 분야에만 하므로 칩을 숨기고 문구를 바꿈
export function ApplyIntro({
  category,
  values,
  isReapply = false,
}: {
  category: ApplyFormCategory;
  values: ApplyFormValues;
  isReapply?: boolean;
}) {
  const group = ENDPOINT_GROUPS.find((item) => item.id === category);
  const access = group?.access ?? "restricted";
  const tier = TIER_COLORS[access];

  return (
    <>
      <ApplyHeader>
        <ApplyTitle>{isReapply ? "다시 신청" : "활용신청"}</ApplyTitle>
        <ApplySubtitle>
          {isReapply
            ? "반려 사유를 확인하고 사용 목적을 고쳐 다시 신청하세요."
            : "쓸 분야를 골라 신청하세요."}
        </ApplySubtitle>
      </ApplyHeader>
      {!isReapply && <CategorySwitcher category={category} values={values} />}
      <CategoryInfoCard tier={tier} aria-labelledby="apply-category-title">
        <CategoryInfoHeading>
          <CategoryInfoTitle id="apply-category-title">
            {group?.title} 분야
          </CategoryInfoTitle>
          <Tag $tone={access}>
            {isReapply ? "제한 API · 반려 후 다시 신청" : TIER_TEXT[access].tag}
          </Tag>
        </CategoryInfoHeading>
        <CategoryInfoDescription>
          {isReapply
            ? "이메일 인증 후 관리자가 다시 검토하고, 승인되면 이 프로젝트의 API 키로 호출할 수 있습니다."
            : TIER_TEXT[access].description}
        </CategoryInfoDescription>
      </CategoryInfoCard>
    </>
  );
}

// 서버가 받지 않는 서비스 URL이면 안내 문구, 비었거나 맞으면 빈 문자열.
// 서버에서 400이 나면 이미 쓴 인증 코드를 다시 받아야 하므로 인증 전에 막는다
export function serviceUrlError(value: string) {
  const url = value.trim();
  if (
    !url ||
    (url.length <= SERVICE_URL_MAX_LENGTH && SERVICE_URL_PATTERN.test(url))
  ) {
    return "";
  }
  return `서비스 URL은 http:// 또는 https://로 시작하는 ${SERVICE_URL_MAX_LENGTH}자 이하 주소로 입력해주세요.`;
}

// 서비스 URL (선택). 다시 신청에서는 바꿀 수 없게 고정 표시
export function ServiceUrlField({
  value,
  onChange,
  fixed = false,
  error = "",
}: {
  value: string;
  onChange: (value: string) => void;
  fixed?: boolean;
  error?: string;
}) {
  return (
    <Field>
      <FieldLabel htmlFor="service-url">
        서비스 URL <FieldMark>선택</FieldMark>
      </FieldLabel>
      {fixed ? (
        <FixedFieldValue
          id="service-url"
          readOnly
          value={value || "등록된 서비스 URL 없음"}
        />
      ) : (
        <FieldInput
          autoComplete="url"
          id="service-url"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="서비스 URL을 입력해 주세요."
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "service-url-error" : undefined}
        />
      )}
      {error && (
        <FieldHint id="service-url-error" role="alert" warn>
          {error}
        </FieldHint>
      )}
    </Field>
  );
}

// 사용 목적 (필수). 제한 분야는 여러 줄 + 글자 수, 그 외는 한 줄
export function PurposeField({
  multiline,
  value,
  onChange,
  placeholder,
}: {
  multiline: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <Field>
      <FieldLabel htmlFor="usage-purpose">
        사용 목적 <FieldMark required>필수</FieldMark>
      </FieldLabel>
      {multiline ? (
        <>
          <FieldTextarea
            id="usage-purpose"
            value={value}
            maxLength={PURPOSE_MAX_LENGTH}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            required
          />
          <FieldCounter>
            {value.length} / {PURPOSE_MAX_LENGTH}
          </FieldCounter>
        </>
      ) : (
        <FieldInput
          id="usage-purpose"
          maxLength={PURPOSE_MAX_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required
        />
      )}
    </Field>
  );
}

// 신청하기가 비활성일 때 무엇이 빠졌는지 알리는 문구 (모두 채웠으면 빈 문자열)
export function applyBlockedReason(hasProject: boolean, hasPurpose: boolean) {
  if (!hasProject && !hasPurpose) {
    return "프로젝트를 선택하고 사용 목적을 입력하면 신청할 수 있습니다.";
  }
  if (!hasProject) return "프로젝트를 선택하면 신청할 수 있습니다.";
  if (!hasPurpose) return "사용 목적을 입력하면 신청할 수 있습니다.";
  return "";
}

// 카드 밖 아래 줄: 왼쪽 안내, 오른쪽 신청하기
export function ApplyFormFooter({
  hint,
  warn = false,
  canSubmit,
  children = "신청하기",
}: {
  hint: ReactNode;
  warn?: boolean;
  canSubmit: boolean;
  children?: ReactNode;
}) {
  return (
    <ApplyFooter>
      <ApplyFooterHint warn={warn}>{hint}</ApplyFooterHint>
      <SubmitButton type="submit" disabled={!canSubmit}>
        {children}
      </SubmitButton>
    </ApplyFooter>
  );
}
