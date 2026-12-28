"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  DEFAULT_REQUEST,
  consumeApiTestKey,
  readPrefilledRequest,
  displayPath,
  pathPlaceholders,
  queryFieldsFor,
  responseHintFor,
  type ApiResponse,
  type CallHistoryItem,
  type HttpMethod,
} from "../api-test-content";
import { Tag } from "../../components/tag";
import {
  ActionButton,
  ActionList,
  ApiTestColumns,
  ApiTestContainer,
  ApiTestHeader,
  ApiTestLead,
  ApiTestPanel,
  ApiTestTitle,
  CancelButton,
  Card,
  CardBody,
  CardHead,
  CodePanel,
  CopyStatus,
  Field,
  FieldHint,
  FieldLabel,
  FillCard,
  HeadActionButton,
  HistoryItem,
  HistoryList,
  HistoryPath,
  HistoryStatus,
  HistoryTime,
  MethodBadge,
  RequestBar,
  ResponseCard,
  ResponseCodePanel,
  ResponseMeta,
  ResponseToolbar,
  SendButton,
  StackedOnly,
  TabButton,
  TabList,
  TextInput,
  UrlInput,
  WideOnly,
} from "./page-style";

const REQUEST_TABS = ["Params", "Headers"];
const RESPONSE_TABS = ["Body", "Headers", "cURL"];
// 서버가 이 시간 안에 응답하지 않으면 요청을 멈춤
const REQUEST_TIMEOUT_MS = 30000;
// 두 칸이 한 줄로 쌓이는 폭 (page-style의 STACKED와 같음)
const STACKED_QUERY = "(max-width: 1024px)";

function parseUrl(url: string) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

// URL 객체로 다시 만들면 한글·공백이 인코딩되고 주소 끝에 /가 붙으므로,
// 사용자가 쓴 나머지 부분은 그대로 두고 해당 키만 바꿈
function setQueryParam(url: string, key: string, value: string) {
  const hashIndex = url.indexOf("#");
  const hash = hashIndex === -1 ? "" : url.slice(hashIndex);
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const queryIndex = beforeHash.indexOf("?");
  const base = queryIndex === -1 ? beforeHash : beforeHash.slice(0, queryIndex);
  const pairs =
    queryIndex === -1
      ? []
      : beforeHash
          .slice(queryIndex + 1)
          .split("&")
          .filter(Boolean);

  // 같은 키가 여러 번 있으면 첫 번째 자리만 바꾸고 나머지는 지움
  const nextPair = `${key}=${encodeURIComponent(value)}`;
  let isReplaced = false;
  const nextPairs = pairs.flatMap((pair) => {
    if (pair.split("=")[0] !== key) return [pair];
    if (!value || isReplaced) return [];
    isReplaced = true;
    return [nextPair];
  });
  if (value && !isReplaced) nextPairs.push(nextPair);

  const query = nextPairs.join("&");
  return `${base}${query ? `?${query}` : ""}${hash}`;
}

// 셸에 붙여넣어도 값이 그대로 전달되도록 작은따옴표로 감쌈
function quoteShell(value: string) {
  return `'${value.replace(/'/g, "'\\''")}'`;
}

// 키를 입력하지 않았으면 X-API-Key 헤더는 보내지 않음
function getHeaders(apiKey: string) {
  return apiKey ? [`X-API-Key: ${apiKey}`] : [];
}

function getCurlLines(method: HttpMethod, url: string, headers: string[]) {
  const lines = [
    `curl -X ${method} ${quoteShell(url)}`,
    ...headers.map((header) => `  -H ${quoteShell(header)}`),
  ];

  return lines.map((line, index) =>
    index < lines.length - 1 ? `${line} \\` : line,
  );
}

// JSON이면 보기 좋게 들여쓰고, 아니면 받은 글자 그대로 보여줌
function formatBody(text: string) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

function formatSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}

function Tabs({
  label,
  tabs,
  selected,
  onSelect,
}: {
  label: string;
  tabs: string[];
  selected: string;
  onSelect: (tab: string) => void;
}) {
  return (
    <TabList role="group" aria-label={label}>
      {tabs.map((tab) => (
        <TabButton
          key={tab}
          type="button"
          aria-pressed={tab === selected}
          onClick={() => onSelect(tab)}
        >
          {tab}
        </TabButton>
      ))}
    </TabList>
  );
}

export default function ApiTestPage() {
  // 제공하는 API는 조회(GET)뿐이라 메서드는 고정
  const method: HttpMethod = "GET";
  const [url, setUrl] = useState(DEFAULT_REQUEST.url);
  const fieldId = useId();
  const [apiKey, setApiKey] = useState("");
  const [requestTab, setRequestTab] = useState("Params");
  const [responseTab, setResponseTab] = useState("Body");
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [history, setHistory] = useState<CallHistoryItem[]>([]);
  const [isSending, setIsSending] = useState(false);
  // 지금 진행 중인 요청 (취소·시간 초과·화면 이동 때 멈추고, 늦게 온 이전 응답을 가려내는 데 씀)
  const abortRef = useRef<AbortController | null>(null);
  const responseRef = useRef<HTMLElement>(null);
  // 응답을 받은 횟수. 같은 결과가 두 번 와도 화면 읽기 프로그램이 다시 읽도록 알림 문구를 새로 붙이는 데 씀
  const [responseCount, setResponseCount] = useState(0);
  // 사용자가 직접 취소한 결과는 응답 칸으로 내려 주지 않음
  const isCancelledRef = useRef(false);
  const [copyResult, setCopyResult] = useState<{
    target: "response" | "curl";
    ok: boolean;
  } | null>(null);

  useEffect(() => {
    if (!copyResult) return;
    const timer = window.setTimeout(() => setCopyResult(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copyResult]);

  // API 상세의 [API 테스트에서 열기]로 들어오면 그 API로 요청 칸을 채움.
  // 주소는 렌더 중이 아니라 effect에서 읽어야 서버 렌더 결과와 같음
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const prefilled = readPrefilledRequest(window.location.search);
      // 신청 완료 화면에서 넘긴 키가 있으면 키 칸도 채움
      const handedOffKey = consumeApiTestKey(
        `${window.location.pathname}${window.location.search}`,
      );
      if (handedOffKey) setApiKey(handedOffKey);
      if (!prefilled) return;
      setUrl(prefilled.url);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // 휴대폰처럼 칸이 쌓인 화면에서는 응답 칸이 한 화면 넘게 아래에 있어
  // 응답(오류 포함)이 오면 응답 칸으로 내려 줌. 이미 보이거나 직접 취소했으면 움직이지 않음
  useEffect(() => {
    const card = responseRef.current;
    if (!response || !card || isCancelledRef.current) return;
    if (!window.matchMedia(STACKED_QUERY).matches) return;
    const { top } = card.getBoundingClientRect();
    if (top >= 0 && top < window.innerHeight * 0.6) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    card.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [response]);

  // 화면을 떠나면 진행 중인 요청을 멈추고 이후 상태 변경은 무시.
  // 화면 상태가 남아 있어서 보내는 중 표시도 여기서 풀어야 돌아왔을 때 다시 보낼 수 있음
  useEffect(
    () => () => {
      abortRef.current?.abort();
      abortRef.current = null;
      setIsSending(false);
    },
    [],
  );

  const parsedUrl = parseUrl(url);
  const queryFields = parsedUrl ? queryFieldsFor(parsedUrl) : [];
  const placeholders = parsedUrl ? pathPlaceholders(parsedUrl) : [];
  const requestLine = parsedUrl
    ? `${method} ${displayPath(parsedUrl)}${parsedUrl.search}`
    : `${method} ${url}`;

  // 화면에는 API 키를 가리고, 복사할 때만 실제 값을 사용
  const maskedApiKey = "•".repeat(apiKey.length);
  const headers = getHeaders(maskedApiKey);
  const curlLines = getCurlLines(method, url, headers);
  const copyCurlLines = getCurlLines(method, url, getHeaders(apiKey));

  // 쿼리 파라미터 입력값은 URL에 바로 반영해 요청 바와 항상 같게 유지
  const handleParamChange = (key: string, value: string) => {
    if (!parsedUrl) return;
    setUrl(setQueryParam(url, key, value));
  };

  // 보내는 요청에 사용자가 입력한 값만 담기 위해 공용 api 클라이언트 대신 fetch를 씀
  const handleSend = async () => {
    const target = parseUrl(url.trim());
    if (!target || isSending) return;

    const failure = (errorLabel: string, errorMessage: string, startedAt = 0) =>
      ({
        status: 0,
        statusText: "",
        duration: startedAt ? Math.round(performance.now() - startedAt) : 0,
        size: 0,
        body: "",
        headers: [],
        errorMessage,
        errorLabel,
      }) satisfies ApiResponse;

    const requestHeaders: Record<string, string> = {};
    if (apiKey) requestHeaders["X-API-Key"] = apiKey;

    // 한글·줄바꿈처럼 헤더에 쓸 수 없는 값은 보내기 전에 걸러 냄 (네트워크 오류와 구분)
    let fetchHeaders: Headers;
    try {
      fetchHeaders = new Headers(requestHeaders);
    } catch {
      isCancelledRef.current = false;
      setResponseCount((count) => count + 1);
      setResponse(
        failure(
          "입력 오류",
          "API 키에 쓸 수 없는 문자가 있습니다. 한글이나 줄바꿈이 섞이지 않았는지 확인해주세요.",
        ),
      );
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    let isTimedOut = false;
    const timer = setTimeout(() => {
      isTimedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    setIsSending(true);
    const startedAt = performance.now();
    let result: ApiResponse;
    try {
      const res = await fetch(target.href, {
        method,
        headers: fetchHeaders,
        credentials: "omit",
        signal: controller.signal,
      });
      const text = await res.text();
      const resHeaders: string[] = [];
      res.headers.forEach((value, key) => resHeaders.push(`${key}: ${value}`));
      result = {
        status: res.status,
        statusText: res.statusText,
        duration: Math.round(performance.now() - startedAt),
        size: new TextEncoder().encode(text).length,
        body: formatBody(text),
        headers: resHeaders,
        requestUrl: target.href,
      };
    } catch {
      if (isTimedOut) {
        result = failure(
          "시간 초과",
          `서버가 ${REQUEST_TIMEOUT_MS / 1000}초 안에 응답하지 않았습니다. 잠시 후 다시 시도해주세요.`,
          startedAt,
        );
      } else if (controller.signal.aborted) {
        result = failure("취소됨", "요청을 취소했습니다.", startedAt);
      } else {
        result = failure(
          "연결 실패",
          "서버에 연결하지 못했습니다. 네트워크 상태나 URL을 확인해주세요. 서버가 이 주소의 요청(CORS)을 허용하지 않을 수도 있습니다.",
          startedAt,
        );
      }
    } finally {
      clearTimeout(timer);
    }

    // 화면을 떠났거나 다른 요청으로 바뀌었으면 이 결과는 버림
    if (abortRef.current !== controller) return;
    abortRef.current = null;

    isCancelledRef.current = result.errorLabel === "취소됨";
    setResponseCount((count) => count + 1);
    setResponse(result);
    setHistory((prev) =>
      [
        {
          id: `${Date.now()}`,
          method,
          path: `${displayPath(target)}${target.search}`,
          status: result.status,
          calledAt: new Date().toLocaleTimeString("ko-KR", { hour12: false }),
        },
        ...prev,
      ].slice(0, 20),
    );
    setIsSending(false);
  };

  // cURL 탭은 오류여도 cURL을 보여줌
  const responseText = !response
    ? "아직 보낸 요청이 없습니다. 보내기를 눌러 응답을 확인하세요."
    : responseTab === "cURL"
      ? curlLines.join("\n")
      : response.errorMessage
        ? response.errorMessage
        : responseTab === "Headers"
          ? response.headers.join("\n")
          : response.body || "(본문 없음)";

  // 권한이 없거나 보안 컨텍스트가 아니면 실패로 알림. 결과는 버튼 글자로 잠깐 보여 줌
  const copyText = async (target: "response" | "curl", text: string) => {
    let ok = true;
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setCopyResult({ target, ok });
  };

  const copyLabel = (target: "response" | "curl", label: string) =>
    copyResult?.target === target
      ? copyResult.ok
        ? "복사됨"
        : "복사 실패"
      : label;

  // 좁은 화면에서는 키를 먼저 넣고 보내도록 요청 바를 인증 칸 아래에 둠.
  // 두 곳에 그리고 CSS로 한쪽만 보여 줘서 첫 화면이 튀지 않음 (숨긴 쪽은 display: none이라 포커스되지 않음)
  const requestBar = (
    <RequestBar>
      <MethodBadge>{method}</MethodBadge>
      <UrlInput
        type="url"
        aria-label="요청 URL"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
      />
      <SendButton
        type="button"
        disabled={!parsedUrl || isSending}
        onClick={handleSend}
      >
        {isSending ? "보내는 중" : "보내기"}
      </SendButton>
      {isSending && (
        <CancelButton type="button" onClick={() => abortRef.current?.abort()}>
          취소
        </CancelButton>
      )}
    </RequestBar>
  );

  return (
    <ApiTestContainer>
      <ApiTestHeader>
        <ApiTestTitle>API 테스트</ApiTestTitle>
        <ApiTestLead>
          발급받은 키로 실제 요청을 보내보고 응답을 바로 확인할 수 있습니다.
        </ApiTestLead>
      </ApiTestHeader>

      <WideOnly>{requestBar}</WideOnly>

      <ApiTestColumns>
        <ApiTestPanel>
          <Card aria-labelledby="api-test-auth">
            <CardHead>
              <h2 id="api-test-auth">인증</h2>
            </CardHead>
            <CardBody>
              <Field>
                <FieldLabel htmlFor={`${fieldId}-api-key`}>X-API-Key</FieldLabel>
                <TextInput
                  id={`${fieldId}-api-key`}
                  type="password"
                  value={apiKey}
                  placeholder="발급받은 API 키를 입력하세요"
                  autoComplete="new-password"
                  onChange={(event) => setApiKey(event.target.value)}
                />
              </Field>
              <FieldHint>
                입력한 키는 이 요청의 헤더로만 보내고 저장하지 않습니다. 키
                전체는 발급 · 재발급할 때 한 번만 보이므로, 그때 보관해 둔 키를
                붙여 넣으세요. 잃어버렸다면 마이페이지에서 재발급할 수 있습니다.
                프로젝트에서 활용신청해 승인된 분야의 API만 호출할 수 있고, 공개
                API(급식)는 신청하면 바로 호출할 수 있습니다.
              </FieldHint>
            </CardBody>
          </Card>
          <StackedOnly>{requestBar}</StackedOnly>

          <FillCard aria-labelledby="api-test-request">
            <CardHead>
              <h2 id="api-test-request">요청</h2>
            </CardHead>
            <CardBody>
              <Tabs
                label="요청 항목"
                tabs={REQUEST_TABS}
                selected={requestTab}
                onSelect={setRequestTab}
              />
              {requestTab === "Params" && (
                <>
                  {queryFields.map((field) => (
                    <Field key={field.key}>
                      <FieldLabel htmlFor={`${fieldId}-param-${field.key}`}>
                        {field.key}
                      </FieldLabel>
                      <TextInput
                        id={`${fieldId}-param-${field.key}`}
                        value={parsedUrl?.searchParams.get(field.key) ?? ""}
                        placeholder={field.placeholder}
                        autoComplete="off"
                        disabled={!parsedUrl}
                        onChange={(event) =>
                          handleParamChange(field.key, event.target.value)
                        }
                      />
                    </Field>
                  ))}
                  {!parsedUrl && (
                    <FieldHint>올바른 URL을 입력해주세요.</FieldHint>
                  )}
                  {placeholders.length > 0 && (
                    <FieldHint>
                      주소의 {placeholders.join(", ")} 자리에 조회할 값을 넣어
                      주세요. (예: /students/1)
                    </FieldHint>
                  )}
                  {parsedUrl &&
                    queryFields.length === 0 &&
                    placeholders.length === 0 && (
                      <FieldHint>
                        이 요청에는 쿼리 파라미터가 없습니다.
                      </FieldHint>
                    )}
                  <CodePanel>{[requestLine, ...headers].join("\n")}</CodePanel>
                </>
              )}
              {requestTab === "Headers" && (
                <CodePanel>{headers.join("\n")}</CodePanel>
              )}
            </CardBody>
          </FillCard>
        </ApiTestPanel>

        <ApiTestPanel>
          <ResponseCard ref={responseRef} aria-labelledby="api-test-response">
            <CardHead>
              <h2 id="api-test-response">응답</h2>
              {response && (
                <>
                  <Tag
                    $tone={
                      response.status >= 200 && response.status < 300
                        ? "approved"
                        : "rejected"
                    }
                  >
                    {response.status === 0
                      ? (response.errorLabel ?? "연결 실패")
                      : `${response.status} ${response.statusText}`.trim()}
                  </Tag>
                  <ResponseMeta>
                    {response.duration} ms · {formatSize(response.size)}
                  </ResponseMeta>
                </>
              )}
            </CardHead>
            <CardBody>
              <ResponseToolbar>
                <Tabs
                  label="응답 항목"
                  tabs={RESPONSE_TABS}
                  selected={responseTab}
                  onSelect={setResponseTab}
                />
                <ActionList>
                  <ActionButton
                    type="button"
                    disabled={!response?.body}
                    onClick={() =>
                      void copyText("response", response?.body ?? "")
                    }
                  >
                    {copyLabel("response", "응답 복사")}
                  </ActionButton>
                  <ActionButton
                    type="button"
                    onClick={() =>
                      void copyText("curl", copyCurlLines.join("\n"))
                    }
                  >
                    {copyLabel("curl", "cURL 복사")}
                  </ActionButton>
                </ActionList>
                <CopyStatus role="status">
                  {copyResult
                    ? copyResult.ok
                      ? "복사했습니다."
                      : "복사하지 못했습니다."
                    : ""}
                </CopyStatus>
              </ResponseToolbar>
              {response &&
                responseHintFor(response.status, response.requestUrl) && (
                  <FieldHint role="status">
                    {responseHintFor(response.status, response.requestUrl)}
                  </FieldHint>
                )}
              <ResponseCodePanel>{responseText}</ResponseCodePanel>
              {/* 화면 읽기 프로그램에 응답이 왔음을 알림. 받을 때마다 문구를 새로 붙여 같은 결과도 다시 읽힘 */}
              <CopyStatus role="status">
                {response && (
                  <span key={responseCount}>
                    {response.status === 0
                      ? `${response.errorLabel ?? "연결 실패"}: ${response.errorMessage ?? ""}`
                      : `응답을 받았습니다. ${`${response.status} ${response.statusText}`.trim()}, ${response.duration} ms`}
                  </span>
                )}
              </CopyStatus>
            </CardBody>
          </ResponseCard>

          <Card aria-labelledby="api-test-history">
            <CardHead>
              <h2 id="api-test-history">호출 히스토리</h2>
              <HeadActionButton
                type="button"
                disabled={history.length === 0}
                onClick={() => setHistory([])}
              >
                비우기
              </HeadActionButton>
            </CardHead>
            <CardBody>
              <HistoryList>
                {history.length === 0 && (
                  <FieldHint>아직 보낸 요청이 없습니다.</FieldHint>
                )}
                {history.map((item) => (
                  <HistoryItem key={item.id}>
                    <Tag $tone="neutral">{item.method}</Tag>
                    <HistoryPath>{item.path}</HistoryPath>
                    <HistoryStatus
                      isError={item.status === 0 || item.status >= 400}
                    >
                      {item.status === 0 ? "실패" : item.status}
                    </HistoryStatus>
                    <HistoryTime>{item.calledAt}</HistoryTime>
                  </HistoryItem>
                ))}
              </HistoryList>
            </CardBody>
          </Card>
        </ApiTestPanel>
      </ApiTestColumns>
    </ApiTestContainer>
  );
}
