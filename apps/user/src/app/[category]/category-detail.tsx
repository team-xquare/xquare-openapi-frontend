"use client";

import { Fragment } from "react";
import { Tag } from "../../components/tag";
import {
  ENDPOINT_ACCESS_CONDITIONS,
  ENDPOINT_ACCESS_LABELS,
  type EndpointGroup,
} from "../all-content";
import { API_DETAILS } from "../api-detail-content";
import { EndpointPage, PageDivider } from "../all/page-style";
import { APPLY_PATHS } from "./[endpointId]/apply-field-link";
import {
  CategoryApplyDisabled,
  CategoryApplyLink,
  CategoryBackLink,
  CategoryEndpointCard,
  CategoryEndpointChevron,
  CategoryEndpointDescription,
  CategoryEndpointLink,
  CategoryEndpointList,
  CategoryEndpointMeta,
  CategoryEndpointMethod,
  CategoryEndpointTitle,
  CategoryFacts,
  CategoryHeader,
  CategoryLead,
  CategorySectionTitle,
  CategoryTitle,
  CategoryTitleGroup,
  CategoryTitleRow,
} from "./category-detail-style";

export function CategoryDetail({ group }: { group: EndpointGroup }) {
  const applyPath = APPLY_PATHS[group.id];
  const count = group.endpoints.length;

  return (
    <EndpointPage>
      <CategoryHeader>
        <CategoryBackLink href="/all">← API 목록</CategoryBackLink>
        <CategoryTitleRow>
          <CategoryTitleGroup>
            <CategoryTitle>{group.title}</CategoryTitle>
            {group.access && (
              <Tag $tone={group.access}>
                {ENDPOINT_ACCESS_LABELS[group.access]}
              </Tag>
            )}
          </CategoryTitleGroup>
          {applyPath ? (
            <CategoryApplyLink href={applyPath}>신청하기</CategoryApplyLink>
          ) : (
            <CategoryApplyDisabled aria-disabled="true">
              신청 준비 중
            </CategoryApplyDisabled>
          )}
        </CategoryTitleRow>
        {group.lead && <CategoryLead>{group.lead}</CategoryLead>}
        <CategoryFacts>
          {group.access && (
            <div>
              <dt>이용 조건</dt>
              {/* 신청서가 없는 분야는 "바로 사용"이 아직 거짓이므로 준비 중으로 */}
              <dd>
                {applyPath
                  ? ENDPOINT_ACCESS_CONDITIONS[group.access]
                  : "신청 준비 중"}
              </dd>
            </div>
          )}
          <div>
            <dt>제공 API</dt>
            <dd>{count}개</dd>
          </div>
          <div>
            <dt>응답 형식</dt>
            <dd>JSON</dd>
          </div>
        </CategoryFacts>
      </CategoryHeader>

      <PageDivider />

      <section aria-labelledby="category-endpoints-title">
        <CategorySectionTitle id="category-endpoints-title">
          API {count}개
        </CategorySectionTitle>
        <CategoryEndpointList>
          {group.endpoints.map((endpoint, index) => {
            const detail = endpoint.detailId
              ? API_DETAILS.find(
                  (item) =>
                    item.category === group.id && item.id === endpoint.detailId,
                )
              : undefined;
            // 카드에는 상세 설명의 첫 문장만
            const fullDescription = detail?.detailInfo.find(
              (item) => item.label === "설명",
            )?.value;
            const description =
              typeof fullDescription === "string"
                ? fullDescription.split(/(?<=\.)\s/)[0]
                : undefined;

            const card = (
              <CategoryEndpointCard>
                <CategoryEndpointMeta>
                  <CategoryEndpointMethod>
                    {endpoint.method}
                  </CategoryEndpointMethod>
                  {detail && <code>{detail.test.path}</code>}
                  {endpoint.detailId && (
                    <CategoryEndpointChevron aria-hidden>
                      ›
                    </CategoryEndpointChevron>
                  )}
                </CategoryEndpointMeta>
                <CategoryEndpointTitle>
                  {detail?.title ?? endpoint.description}
                </CategoryEndpointTitle>
                {description && (
                  <CategoryEndpointDescription>
                    {description}
                  </CategoryEndpointDescription>
                )}
              </CategoryEndpointCard>
            );

            return endpoint.detailId ? (
              <CategoryEndpointLink
                key={`${group.id}-${index}`}
                href={`/${group.id}/${endpoint.detailId}`}
              >
                {card}
              </CategoryEndpointLink>
            ) : (
              <Fragment key={`${group.id}-${index}`}>{card}</Fragment>
            );
          })}
        </CategoryEndpointList>
      </section>
    </EndpointPage>
  );
}
