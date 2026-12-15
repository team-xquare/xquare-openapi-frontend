"use client";

import { Tag } from "../components/tag";
import {
  ENDPOINT_ACCESS_DESCRIPTIONS,
  ENDPOINT_ACCESS_LABELS,
  type EndpointGroup,
} from "./all-content";
import { APPLY_PATHS } from "./[category]/[endpointId]/apply-field-link";
import {
  ApplyButton,
  ApplyButtonDisabled,
  EndpointChevron,
  EndpointDescription,
  EndpointGroupCard,
  EndpointGroupHeader,
  EndpointGroupInfo,
  EndpointGroupMeta,
  EndpointGroupTitleRow,
  EndpointList,
  EndpointMethod,
  EndpointPage,
  EndpointRow,
  EndpointRowLink,
  EndpointRows,
  ListHeader,
  PageDivider,
  WelcomeHeading,
  WelcomeLead,
} from "./all/page-style";

export function PageWelcome() {
  return (
    <ListHeader>
      <WelcomeHeading>Welcome, Back</WelcomeHeading>
      <WelcomeLead>Access school information via xquare</WelcomeLead>
    </ListHeader>
  );
}

export function EndpointListing({ groups }: { groups: EndpointGroup[] }) {
  return (
    <EndpointPage>
      <ListHeader>
        <WelcomeHeading>API 목록</WelcomeHeading>
        <WelcomeLead>
          필요한 분야만 골라 바로 신청할 수 있어요. 분야를 눌러 상세 API를
          확인하세요.
        </WelcomeLead>
      </ListHeader>
      <PageDivider />

      <EndpointList aria-label="엔드포인트 목록">
        {groups.map((group) => (
          <EndpointGroupCard key={group.id} id={group.id}>
            <EndpointGroupHeader>
              <EndpointGroupInfo>
                <EndpointGroupTitleRow>
                  <h2>{group.title}</h2>
                  {group.access && (
                    <Tag $tone={group.access}>
                      {ENDPOINT_ACCESS_LABELS[group.access]}
                    </Tag>
                  )}
                </EndpointGroupTitleRow>
                <EndpointGroupMeta>
                  {group.access &&
                    APPLY_PATHS[group.id] &&
                    `${ENDPOINT_ACCESS_DESCRIPTIONS[group.access]} · `}
                  API {group.endpoints.length}개
                </EndpointGroupMeta>
              </EndpointGroupInfo>
              {APPLY_PATHS[group.id] ? (
                <ApplyButton href={APPLY_PATHS[group.id]}>신청하기</ApplyButton>
              ) : (
                <ApplyButtonDisabled aria-disabled="true">
                  신청 준비 중
                </ApplyButtonDisabled>
              )}
            </EndpointGroupHeader>

            <EndpointRows>
              {group.endpoints.map((endpoint, index) => {
                const content = (
                  <>
                    <EndpointMethod>{endpoint.method}</EndpointMethod>
                    <EndpointDescription>
                      {endpoint.description}
                    </EndpointDescription>
                  </>
                );

                return (
                  <li key={`${group.id}-${index}`}>
                    {endpoint.detailId ? (
                      <EndpointRowLink
                        href={`/${group.id}/${endpoint.detailId}`}
                      >
                        {content}
                        <EndpointChevron aria-hidden="true">›</EndpointChevron>
                      </EndpointRowLink>
                    ) : (
                      // 상세가 아직 없는 API는 눌러도 갈 곳이 없으므로 준비 중이라고 알림
                      <EndpointRow>
                        {content}
                        <Tag $tone="neutral">준비 중</Tag>
                      </EndpointRow>
                    )}
                  </li>
                );
              })}
            </EndpointRows>
          </EndpointGroupCard>
        ))}
      </EndpointList>
    </EndpointPage>
  );
}
