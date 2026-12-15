"use client";

import { useEffect, useRef, useState } from "react";
import { CodeBlock, DocSection } from "../components";
import {
  API_TIERS,
  AUTH_INFO,
  ENDPOINT_SECTIONS,
  ERROR_CODE_ROWS,
  HERO_INFO,
  KEY_RENEW,
  META_INFO,
  OVERVIEW_LEAD,
  OVERVIEW_TITLE,
  OVERVIEW_TOC,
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
  OverviewContainer,
  OverviewHeader,
  OverviewLayout,
  OverviewLead,
  OverviewTextLink,
  OverviewTitle,
  OverviewToc,
  OverviewTocLink,
  OverviewTocList,
  OverviewTocTitle,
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
  const [activeTocId, setActiveTocId] = useState(OVERVIEW_TOC[0].id);
  // 목차를 눌러 이동하는 동안(또는 맨 아래라 섹션이 위까지 못 올라올 때)
  // 누른 항목을 그대로 강조. 사용자가 직접 스크롤(휠 · 터치 · 키 · 스크롤바)하면 풀림
  const clickedTocId = useRef<string | null>(null);

  // 화면 위쪽 기준선을 지난 마지막 섹션을 목차에서 강조
  useEffect(() => {
    const sections = OVERVIEW_TOC.map(({ id }) =>
      document.getElementById(id),
    ).filter((section): section is HTMLElement => section !== null);
    if (sections.length === 0) return;

    // 스크롤은 window가 아니라 화면 전체를 덮는 안쪽 영역에서 일어남
    let scroller: HTMLElement | null = sections[0].parentElement;
    while (
      scroller &&
      !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)
    ) {
      scroller = scroller.parentElement;
    }
    const target: HTMLElement | Window = scroller ?? window;

    const update = () => {
      if (clickedTocId.current) return;
      const rootTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const viewHeight = scroller ? scroller.clientHeight : window.innerHeight;
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const maxScroll =
        (scroller
          ? scroller.scrollHeight
          : document.documentElement.scrollHeight) - viewHeight;
      // 기준선은 위에서 120px에서 시작해, 맨 아래에 가까워질수록 화면 아래로 내려감
      // (마지막 섹션들은 맨 아래라 화면 위까지 못 올라오기 때문)
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      const line = rootTop + 120 + (viewHeight - 120) * progress;
      let current = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }
      setActiveTocId(current);
    };
    const release = () => {
      clickedTocId.current = null;
      update();
    };

    // 스크롤바를 눌러 끄는 경우: 스크롤바 위의 pointerdown은 대상이 스크롤 영역(또는 문서) 자신임
    const releaseOnScrollbar = (event: Event) => {
      if (
        event.target === scroller ||
        event.target === document.documentElement
      ) {
        release();
      }
    };

    update();
    target.addEventListener("scroll", update, { passive: true });
    target.addEventListener("pointerdown", releaseOnScrollbar);
    target.addEventListener("wheel", release, { passive: true });
    target.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      target.removeEventListener("scroll", update);
      target.removeEventListener("pointerdown", releaseOnScrollbar);
      target.removeEventListener("wheel", release);
      target.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
    };
  }, []);

  return (
    <OverviewLayout>
      <OverviewContainer>
        <OverviewHeader>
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
                      <TierStepNumber tone={tier.access}>
                        {index + 1}
                      </TierStepNumber>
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
                <QuickStartNumber aria-hidden="true">
                  {index + 1}
                </QuickStartNumber>
                <QuickStartTitle>{step.title}</QuickStartTitle>
                <QuickStartDescription>
                  {step.description}
                </QuickStartDescription>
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
                      <EndpointDescription>
                        {row.description}
                      </EndpointDescription>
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
                  <ResponseExampleMarker aria-hidden="true">
                    ›
                  </ResponseExampleMarker>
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

      <OverviewToc aria-label="이 페이지">
        <OverviewTocTitle>이 페이지</OverviewTocTitle>
        <OverviewTocList>
          {OVERVIEW_TOC.map((item) => (
            <li key={item.id}>
              <OverviewTocLink
                href={`#${item.id}`}
                isActive={item.id === activeTocId}
                onClick={() => {
                  clickedTocId.current = item.id;
                  setActiveTocId(item.id);
                }}
                aria-current={item.id === activeTocId ? "location" : undefined}
              >
                {item.label}
              </OverviewTocLink>
            </li>
          ))}
        </OverviewTocList>
      </OverviewToc>
    </OverviewLayout>
  );
}
