"use client";

import { Fragment } from "react";
import { Tag } from "../components/tag";
import { ENDPOINT_ACCESS_LABELS, type EndpointGroup } from "./all-content";
import {
  ComingSoonTag,
  EndpointCard,
  EndpointCardLink,
  EndpointDescription,
  EndpointGroupHeader,
  EndpointGroupSection,
  EndpointList,
  EndpointMethod,
  EndpointPage,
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
      <PageWelcome />
      <PageDivider />

      <EndpointList aria-label="엔드포인트 목록">
        {groups.map((group) => (
          <EndpointGroupSection key={group.id} id={group.id}>
            <EndpointGroupHeader>
              <h2>{group.title}</h2>
              {group.access && (
                <Tag $tone={group.access}>
                  {ENDPOINT_ACCESS_LABELS[group.access]}
                </Tag>
              )}
            </EndpointGroupHeader>
            <div>
              {group.endpoints.map((endpoint, index) => {
                const card = (
                  <EndpointCard comingSoon={!endpoint.detailId}>
                    <EndpointMethod>{endpoint.method}</EndpointMethod>
                    <EndpointDescription>
                      {endpoint.description}
                    </EndpointDescription>
                    {/* 상세가 아직 없는 API는 눌러도 갈 곳이 없으므로 준비 중이라고 알림 */}
                    {!endpoint.detailId && (
                      <ComingSoonTag $tone="neutral">준비 중</ComingSoonTag>
                    )}
                  </EndpointCard>
                );

                return endpoint.detailId ? (
                  <EndpointCardLink
                    key={`${group.id}-${index}`}
                    href={`/${group.id}/${endpoint.detailId}`}
                  >
                    {card}
                  </EndpointCardLink>
                ) : (
                  <Fragment key={`${group.id}-${index}`}>{card}</Fragment>
                );
              })}
            </div>
          </EndpointGroupSection>
        ))}
      </EndpointList>
    </EndpointPage>
  );
}
