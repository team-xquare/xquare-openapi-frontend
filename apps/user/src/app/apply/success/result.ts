export interface ApplySuccessResult {
  apiKey: string | null;
  appliedAt?: string;
}

let latestResult: ApplySuccessResult | null = null;

export function setApplySuccessResult(result: ApplySuccessResult) {
  latestResult = result;
}

export function consumeApplySuccessResult() {
  const result = latestResult;
  latestResult = null;
  return result;
}
