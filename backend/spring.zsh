#!/usr/bin/env zsh

set -euo pipefail

GRADLE_CMD="./gradlew"
[[ -x "$GRADLE_CMD" ]] || GRADLE_CMD="gradle"

APP_PORT="${SPRING_SERVER_PORT:-8080}"
DEBUG_PORT="${DEBUG_PORT:-5005}"

fixlf() {
  for f in "$@"; do
    [[ -f "$f" ]] || continue
    tr -d '\r' < "$f" > "$f.tmp" && mv "$f.tmp" "$f"
  done
}

usage() {
  cat <<'EOF'
Usage: ./spring.zsh <command> [profile] [extra gradle args...]

Commands:
  run [profile]     Run Spring Boot via bootRun (optional profile: dev, prod, etc.)
  debug [profile]   Run Spring Boot with JDWP remote debugger on DEBUG_PORT (default: 5005)
  jar               Build executable Spring Boot fat JAR (bootJar, skips tests)
  pkg               Run tests and build executable JAR (check + bootJar)
  test              Run tests (extra args pass straight to gradle test)
  clean             Clean build artifacts
  deps              Show dependency tree
  health            Check /actuator/health (or /health) on APP_PORT (default: 8080)
  help              Show this help message
EOF
}

require_gradle_project() {
  if [[ ! -f "build.gradle" && ! -f "build.gradle.kts" && ! -f "settings.gradle" && ! -f "settings.gradle.kts" ]]; then
    print -u2 "Error: No Gradle build or settings file found in current directory."
    exit 1
  fi
  if [[ "$GRADLE_CMD" == "gradle" ]] && ! command -v gradle >/dev/null 2>&1; then
    print -u2 "Error: Neither ./gradlew nor system gradle was found in PATH."
    exit 1
  fi
}

extract_profile() {
  local first_arg="${1:-}"
  if [[ -n "$first_arg" && "$first_arg" != -* ]]; then
    print -r -- "$first_arg"
    return 0
  fi
  return 1
}

cmd="${1:-help}"
shift 2>/dev/null || true

case "$cmd" in
  health)
    if ! command -v curl >/dev/null 2>&1; then
      print -u2 "Error: curl is required for the health command."
      exit 1
    fi
    url="http://localhost:${APP_PORT}/actuator/health"
    if ! curl -fsS "$url"; then
      url="http://localhost:${APP_PORT}/health"
      curl -fsS "$url"
    fi
    print ""
    exit 0
    ;;
  help|-h|--help)
    usage
    exit 0
    ;;
esac

require_gradle_project

case "$cmd" in
  run)
    profile=""
    if profile=$(extract_profile "${1:-}"); then
      shift
      SPRING_PROFILES_ACTIVE="$profile" "$GRADLE_CMD" bootRun --args="--spring.profiles.active=${profile}" "$@"
    else
      "$GRADLE_CMD" bootRun "$@"
    fi
    ;;
  debug)
    profile=""
    args=("--debug-jvm")
    if profile=$(extract_profile "${1:-}"); then
      shift
      args+=("--args=--spring.profiles.active=${profile}")
      SPRING_PROFILES_ACTIVE="$profile" "$GRADLE_CMD" bootRun "${args[@]}" "$@"
    else
      "$GRADLE_CMD" bootRun "${args[@]}" "$@"
    fi
    ;;
  jar)
    "$GRADLE_CMD" bootJar -x test "$@"
    ;;
  pkg)
    "$GRADLE_CMD" check bootJar "$@"
    ;;
  test)
    "$GRADLE_CMD" test "$@"
    ;;
  clean)
    "$GRADLE_CMD" clean "$@"
    ;;
  deps)
    "$GRADLE_CMD" dependencies "$@"
    ;;
  *)
    print -u2 "Unknown command: $cmd"
    usage
    exit 1
    ;;
esac
