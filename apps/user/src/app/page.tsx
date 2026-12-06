"use client";

import {
  CodeBlock,
  DocBadge,
  DocSection,
} from "../components";
import {
  API_TIERS,
  AUTH_INFO,
  ENDPOINT_SECTIONS,
  ERROR_CODE_ROWS,
  HERO_INFO,
  KEY_RENEW,
  META_INFO,
  OVERVIEW_BADGES,
  OVERVIEW_LEAD,
  OVERVIEW_TITLE,
  QUICK_START_CODES,
  QUICK_START_STEPS,
  RESPONSE_FORMAT_CODES,
} from "./overview-content";
import { ENDPOINT_ACCESS_LABELS } from "./all-content";
import {
  EndpointDescription,
  EndpointGroupCell,
  EndpointGroupName,
  EndpointItem,
  EndpointList,
  EndpointMethod,
  EndpointPath,
  EndpointRow,
  ErrorCodeDescription,
  ErrorCodeName,
  ErrorCodeRow,
  HeroInfoCard,
  HeroInfoGrid,
  HeroInfoLabel,
  HeroInfoValue,
  KeyValueKey,
  KeyValueRow,
  KeyValueValue,
  MetaBar,
  MetaItem,
  MetaLabel,
  MetaValue,
  OverviewBadgeList,
  OverviewContainer,
  OverviewHeader,
  OverviewLead,
  OverviewTextLink,
  OverviewTitle,
  OutlineTag,
  OutlineTagList,
  QuickStartDescription,
  QuickStartNumber,
  QuickStartStep,
  QuickStartSteps,
  QuickStartTitle,
  ResponseExample,
  ResponseExampleBody,
  ResponseExampleList,
  ResponseExampleMarker,
  ResponseExampleSummary,
  RowCard,
  StatusTag,
  TierBar,
  TierCard,
  TierDescription,
  TierGrid,
  TierName,
  TierStep,
  TierStepNumber,
  TierSteps,
} from "./page-style";

// 키 갱신 안내의 '마이페이지'는 마이페이지로 바로 가는 링크
const AUTH_INFO_ITEMS = AUTH_INFO.map((item) =>
  item.label === KEY_RENEW.label
    ? {
        ...item,
        value: (
          <>
            <OverviewTextLink href={KEY_RENEW.href}>
              {KEY_RENEW.linkLabel}
            </OverviewTextLink>
            {KEY_RENEW.description}
          </>
        ),
      }
    : item,
);

// 문서 Overview 페이지
export default function Home() {
  return (
    <OverviewContainer>
      <OverviewHeader>
        <OverviewBadgeList>
          {OVERVIEW_BADGES.map((badge) => (
            <DocBadge key={badge} label={badge} />
          ))}
        </OverviewBadgeList>
        <OverviewTitle>{OVERVIEW_TITLE}</OverviewTitle>
        <OverviewLead>{OVERVIEW_LEAD}</OverviewLead>
        <HeroInfoGrid>
          {HERO_INFO.map((item) => (
            <HeroInfoCard key={item.label}>
              <HeroInfoLabel>{item.label}</HeroInfoLabel>
              <HeroInfoValue isCode={item.isCode ?? false}>
                {item.value}
              </HeroInfoValue>
            </HeroInfoCard>
          ))}
        </HeroInfoGrid>
      </OverviewHeader>

      <DocSection
        id="access"
        title="API 등급"
        description="분야마다 등급이 정해져 있고, 등급에 따라 신청 방법과 승인이 달라요."
      >
        <TierGrid>
          {API_TIERS.map((tier) => (
            <TierCard key={tier.access}>
              <TierBar tone={tier.access} />
              <TierName tone={tier.access}>{tier.label}</TierName>
              <OutlineTagList>
                {tier.fields.map((field) => (
                  <OutlineTag key={field} tone={tier.access}>
                    {field}
                  </OutlineTag>
                ))}
              </OutlineTagList>
              <TierDescription>{tier.description}</TierDescription>
              <TierSteps>
                {tier.steps.map((step, index) => (
                  <TierStep key={step}>
                    <TierStepNumber tone={tier.access}>{index + 1}</TierStepNumber>
                    {step}
                  </TierStep>
                ))}
              </TierSteps>
            </TierCard>
          ))}
        </TierGrid>
      </DocSection>

      <DocSection
        id="quick-start"
        title="빠른 시작"
        description="세 단계면 첫 호출까지 갈 수 있어요."
      >
        <QuickStartSteps>
          {QUICK_START_STEPS.map((step, index) => (
            <QuickStartStep key={step.title}>
              <QuickStartNumber aria-hidden="true">{index + 1}</QuickStartNumber>
              <QuickStartTitle>{step.title}</QuickStartTitle>
              <QuickStartDescription>{step.description}</QuickStartDescription>
            </QuickStartStep>
          ))}
        </QuickStartSteps>
        {QUICK_START_CODES.map((code) => (
          <CodeBlock
            key={code.label}
            label={code.label}
            lines={code.lines}
            highlightLines={[0]}
          />
        ))}
      </DocSection>

      <DocSection
        id="auth"
        title="인증"
        description="키는 프로젝트마다 하나이고, 그 프로젝트에서 신청해 승인된 분야만 호출할 수 있어요."
      >
        <RowCard as="dl">
          {AUTH_INFO_ITEMS.map((item) => (
            <KeyValueRow key={item.label}>
              <KeyValueKey>{item.label}</KeyValueKey>
              <KeyValueValue>{item.value}</KeyValueValue>
            </KeyValueRow>
          ))}
        </RowCard>
      </DocSection>

      <DocSection
        id="endpoints"
        title="엔드포인트"
        description="분야별 데이터 조회 API예요. 분야 이름을 누르면 상세로 이동해요."
      >
        <RowCard>
          {ENDPOINT_SECTIONS.map((group) => (
            <EndpointRow key={group.id}>
              <EndpointGroupCell>
                <EndpointGroupName href={`/${group.id}`}>
                  {group.title}
                </EndpointGroupName>
                {group.access && (
                  <OutlineTag tone={group.access}>
                    {ENDPOINT_ACCESS_LABELS[group.access]}
                  </OutlineTag>
                )}
              </EndpointGroupCell>
              <EndpointList>
                {group.rows.map((row) => (
                  <EndpointItem key={row.path}>
                    <EndpointMethod>{row.method}</EndpointMethod>
                    <EndpointPath>{row.path}</EndpointPath>
                    <EndpointDescription>{row.description}</EndpointDescription>
                  </EndpointItem>
                ))}
              </EndpointList>
            </EndpointRow>
          ))}
        </RowCard>
      </DocSection>

      <DocSection
        id="response-format"
        title="응답 형식"
        description="성공하면 JSON 본문 그대로, 실패하면 { code, message } 를 돌려줘요. 예시는 눌러서 펼쳐 보세요."
      >
        <ResponseExampleList>
          {RESPONSE_FORMAT_CODES.map((code) => (
            <ResponseExample key={code.label}>
              <ResponseExampleSummary>
                <ResponseExampleMarker aria-hidden="true">›</ResponseExampleMarker>
                {code.label}
              </ResponseExampleSummary>
              <ResponseExampleBody>
                <CodeBlock lines={code.lines} />
              </ResponseExampleBody>
            </ResponseExample>
          ))}
        </ResponseExampleList>
      </DocSection>

      <DocSection
        id="error-codes"
        title="오류 코드"
        description="HTTP 상태와 함께 { code, message } 로 돌려줘요."
      >
        <RowCard>
          {ERROR_CODE_ROWS.map((row) => (
            <ErrorCodeRow key={row.code}>
              <StatusTag status={row.status}>{row.status}</StatusTag>
              <ErrorCodeName>{row.code}</ErrorCodeName>
              <ErrorCodeDescription>{row.description}</ErrorCodeDescription>
            </ErrorCodeRow>
          ))}
        </RowCard>
      </DocSection>

      <MetaBar id="meta" aria-label="메타 정보">
        {META_INFO.map((item) => (
          <MetaItem key={item.label}>
            <MetaLabel>{item.label}</MetaLabel>
            <MetaValue>{item.value}</MetaValue>
          </MetaItem>
        ))}
      </MetaBar>
    </OverviewContainer>
  );
}
