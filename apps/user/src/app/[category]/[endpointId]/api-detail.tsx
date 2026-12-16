"use client";

import { useId, type ReactNode } from "react";
import { InfoList, type InfoListItem } from "../../../components";
import { Tag } from "../../../components/tag";
import { API_LICENSE_INFO, type ApiDetail } from "../../api-detail-content";
import { MyApplicationStatus } from "./my-application-status";
import {
  ApiBadgeList,
  ApiDetailBody,
  ApiDetailContainer,
  ApiDetailHeader,
  ApiDetailTitle,
  ApiDetailTitleRow,
  ApiTestLinkRow,
  ApplyFieldLink,
  BackLink,
  CodeBox,
  CodeFold,
  CodeFoldSummary,
  DetailListStack,
  DetailReport,
  DetailReportGroup,
  DetailReportTitle,
  DetailSectionContainer,
  DetailSectionTitle,
} from "./page-style";
import { ApplyFieldButton } from "./apply-field-link";
import { apiTestHref } from "../../api-test-content";
import { useBackLink } from "@/lib/back-link";

const LABEL_WIDTH = 160;

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();

  return (
    <DetailSectionContainer aria-labelledby={titleId}>
      <DetailSectionTitle id={titleId}>{title}</DetailSectionTitle>
      {children}
    </DetailSectionContainer>
  );
}

function DetailList({ items }: { items: InfoListItem[] }) {
  return <InfoList items={items} labelWidth={LABEL_WIDTH} isLabelCentered />;
}

function Report({ title, items }: { title: string; items: InfoListItem[] }) {
  return (
    <DetailReport>
      <DetailReportTitle>{title}</DetailReportTitle>
      <DetailList items={items} />
    </DetailReport>
  );
}

export function ApiDetailView({ detail }: { detail: ApiDetail }) {
  const { test } = detail;
  const handleBack = useBackLink();

  return (
    <ApiDetailContainer>
      <ApiDetailHeader>
        <BackLink href={`/${detail.category}`} onClick={handleBack}>
          ← 목록으로 돌아가기
        </BackLink>
        <ApiBadgeList>
          {detail.badges.map((badge) => (
            <Tag key={badge} $tone="neutral">
              {badge}
            </Tag>
          ))}
        </ApiBadgeList>
        <ApiDetailTitleRow>
          <ApiDetailTitle>{detail.title}</ApiDetailTitle>
          <ApplyFieldButton category={detail.category} />
        </ApiDetailTitleRow>
      </ApiDetailHeader>

      <ApiDetailBody>
        <DetailSection title="오픈 API 정보">
          <DetailReportGroup>
            <Report title="기본 정보" items={detail.basicInfo} />
            <Report title="상세 및 제공정보" items={detail.detailInfo} />
          </DetailReportGroup>
        </DetailSection>

        <DetailSection title="이용 조건 및 라이선스 정보">
          <DetailList
            items={[
              ...API_LICENSE_INFO,
              ...detail.accessInfo,
              ...(detail.field
                ? [
                    {
                      label: "내 신청 상태",
                      value: <MyApplicationStatus field={detail.field} />,
                    },
                  ]
                : []),
            ]}
          />
        </DetailSection>

        <DetailSection title="Parameters">
          <DetailList items={detail.parameters} />
        </DetailSection>

        <DetailSection title="Responses">
          <DetailListStack>
            {detail.responses.map((response) => (
              <DetailList
                key={response.code}
                items={[
                  { label: "CODE", value: response.code },
                  { label: "Description", value: response.description },
                  {
                    label: "Example",
                    value: (
                      <CodeFold>
                        <CodeFoldSummary>
                          응답 예시 · {response.code}
                        </CodeFoldSummary>
                        <CodeBox>{response.example.join("\n")}</CodeBox>
                      </CodeFold>
                    ),
                  },
                ]}
              />
            ))}
          </DetailListStack>
        </DetailSection>

        <DetailSection title="API 테스트">
          <ApiTestLinkRow>
            <p>
              이 API의 주소가 채워진 채로 API 테스트 화면이 열립니다. 발급받은
              키로 실제 요청을 보내 볼 수 있습니다.
            </p>
            <ApplyFieldLink href={apiTestHref(test.method, test.path)}>
              API 테스트에서 열기
            </ApplyFieldLink>
          </ApiTestLinkRow>
        </DetailSection>
      </ApiDetailBody>
    </ApiDetailContainer>
  );
}
