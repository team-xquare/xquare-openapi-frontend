#!/usr/bin/env bash
# 서버에서 develop 최신 커밋을 받아 user · admin을 다시 띄움. 바뀐 게 없으면 아무것도 안 함
# 타이머(deploy/xquare-openapi-deploy.timer)가 2분마다 부르고, 손으로 실행해도 됨: ./deploy/deploy.sh
# 이 파일도 git이 바꾸므로, 끝까지 읽은 뒤 실행되게 함수로 감쌈

# 커밋의 CI(develop 푸시) 결과를 success · failure · pending · unknown 중 하나로 출력함
# 토큰 없이 공개 API를 씀(IP당 시간에 60번). 배포할 커밋이 남아 있을 때만 2분마다 한 번 부름
ci_status() {
  local repo="${DEPLOY_REPO:-team-xquare/xquare-openapi-frontend}" body
  body="$(curl -fsS --max-time 20 -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$repo/actions/runs?head_sha=$1&event=push&branch=$2&per_page=20" 2>/dev/null)" \
    || { echo unknown; return 0; }
  printf '%s' "$body" | python3 -c '
import json, sys
runs = [r for r in json.load(sys.stdin).get("workflow_runs", []) if r.get("name") == "CI"]
if not runs:
    print("pending")
else:
    run = max(runs, key=lambda r: r.get("run_number", 0))  # 같은 커밋에 실행이 여럿이면 마지막 실행 (재시도는 같은 실행 안에서 반영됨)
    if run.get("status") != "completed":
        print("pending")
    else:
        print("success" if run.get("conclusion") == "success" else "failure")
' 2>/dev/null || echo unknown
}

# 빌드 전에 Docker 디스크 남은 공간이 모자라면 빌드 캐시와 이름 없는 이미지를 비움
# 떠 있거나 멈춘 컨테이너 · 그 이미지 · 볼륨은 건드리지 않음. 기준은 DEPLOY_MIN_FREE_MB(기본 5GB)
ensure_space() {
  local dir avail need="${DEPLOY_MIN_FREE_MB:-5120}"
  dir="$(docker info -f '{{.DockerRootDir}}' 2>/dev/null || true)"
  [ -d "$dir" ] || dir=/
  avail="$(df -Pm "$dir" | awk 'NR==2 {print $4}')"
  if [ "$avail" -ge "$need" ]; then
    return 0
  fi
  echo "디스크 남은 공간이 ${avail}MB라 빌드 캐시와 이름 없는 이미지를 비웁니다"
  docker builder prune -af > /dev/null || true
  docker image prune -f > /dev/null || true
  echo "정리 뒤 남은 공간: $(df -Pm "$dir" | awk 'NR==2 {print $4}')MB"
}

main() {
  set -euo pipefail
  local branch="${DEPLOY_BRANCH:-develop}"
  cd "$(dirname "$0")/.."

  # 타이머와 손 실행이 겹치지 않게 함
  exec 9> .deploy.lock
  if ! flock -n 9; then
    echo "다른 배포가 진행 중이라 넘어갑니다"
    return 0
  fi

  test -f .env || { echo ".env가 없습니다. deploy.env.example을 .env로 복사해 채워 주세요"; return 1; }

  git fetch --quiet origin "$branch"
  local target deployed
  target="$(git rev-parse "origin/$branch")"
  deployed="$(cat .deployed 2>/dev/null || true)"
  # 이미 배포한 커밋이고 두 컨테이너가 떠 있으면 할 일 없음
  if [ "$target" = "$deployed" ] && [ "$(docker compose ps -q --status running | wc -l)" -eq 2 ]; then
    return 0
  fi
  # 빌드가 실패한 커밋은 새 커밋이 올 때까지 다시 빌드하지 않음
  if [ "$target" = "$(cat .deploy-failed 2>/dev/null || true)" ]; then
    return 0
  fi

  # 그 커밋의 develop 푸시 CI가 통과했을 때만 배포함. 손으로 건너뛰려면 DEPLOY_SKIP_CI=1
  if [ "${DEPLOY_SKIP_CI:-0}" != 1 ]; then
    local ci
    ci="$(ci_status "$target" "$branch")"
    case "$ci" in
      success) ;;
      failure) echo "CI가 실패한 커밋이라 배포하지 않습니다: ${target:0:7}"; return 0 ;; # CI를 다시 돌려 통과하면 그때 배포함
      pending) echo "CI가 아직 끝나지 않아 기다립니다: ${target:0:7}"; return 0 ;;
      *) echo "GitHub에서 CI 결과를 받지 못했습니다(제한 · 네트워크 · python3 확인): ${target:0:7}"; return 0 ;;
    esac
  fi

  echo "배포 시작: ${target:0:7} ($branch)"
  # 그 커밋으로 맞추고, 남은 파일이 이미지에 들어가지 않게 지움 (.env와 배포 기록은 남김)
  git checkout --quiet --force --detach "$target"
  git clean -fdxq -e .env -e compose.override.yaml -e .deployed -e .deploy-failed -e .deploy.lock

  ensure_space

  # 먼저 빌드만 함. 실패하면 지금 떠 있는 컨테이너는 그대로 둠
  if ! docker compose build; then
    echo "$target" > .deploy-failed
    echo "빌드 실패: ${target:0:7}. 이전 버전이 계속 떠 있습니다"
    return 1
  fi
  if ! docker compose up -d --remove-orphans; then
    echo "$target" > .deploy-failed
    echo "컨테이너를 띄우지 못했습니다: ${target:0:7}"
    return 1
  fi

  # 두 앱이 컨테이너 안에서 응답할 때까지 최대 1분 기다림
  local app i
  for app in user admin; do
    for i in $(seq 1 30); do
      if docker compose exec -T "$app" wget -q -T 5 -O /dev/null http://127.0.0.1:3000/ < /dev/null; then
        echo "$app 응답 확인"
        continue 2
      fi
      sleep 2
    done
    echo "$target" > .deploy-failed
    echo "$app 이(가) 1분 안에 응답하지 않습니다"
    docker compose logs --tail 50 "$app"
    return 1
  done

  echo "$target" > .deployed
  rm -f .deploy-failed
  docker image prune -f > /dev/null
  docker builder prune -f --filter until=48h > /dev/null
  echo "배포 끝: ${target:0:7}"
}

main "$@"; exit $?
