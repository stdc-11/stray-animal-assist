#!/usr/bin/env zsh

set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-compose.yaml}"
[[ -f "$COMPOSE_FILE" ]] || COMPOSE_FILE="docker-compose.yaml"

BACKEND_DATA_DIR="./backend/data"
BACKEND_UPLOADS_DIR="./backend/uploads"

usage() {
  cat <<'EOF'
Usage: ./stack.zsh <command> [service]

Commands:
  up        Create data/upload dirs and start services in detached mode
  dev       Start services in the foreground with live logs
  build     Rebuild images (supports optional service: backend | frontend)
  down      Stop and remove containers and network
  restart   Restart services (supports optional service: backend | frontend)
  logs      Follow logs (supports optional service: backend | frontend)
  status    Show container status and port mappings
  help      Show this help message
EOF
}

ensure_dirs() {
  mkdir -p "$BACKEND_DATA_DIR" "$BACKEND_UPLOADS_DIR"
}

require_compose() {
  if ! command -v docker >/dev/null 2>&1; then
    print -u2 "Error: docker is not installed or not in PATH."
    exit 1
  fi
  if [[ ! -f "$COMPOSE_FILE" ]]; then
    print -u2 "Error: No compose file found (expected compose.yaml or docker-compose.yaml)."
    exit 1
  fi
}

cmd="${1:-help}"
service="${2:-}"

require_compose

case "$cmd" in
  up)
    ensure_dirs
    docker compose -f "$COMPOSE_FILE" up -d --build ${service:+$service}
    print "Stack is up: backend -> http://localhost:8080 | frontend -> http://localhost:5173"
    ;;
  dev)
    ensure_dirs
    docker compose -f "$COMPOSE_FILE" up --build ${service:+$service}
    ;;
  build)
    ensure_dirs
    docker compose -f "$COMPOSE_FILE" build ${service:+$service}
    ;;
  down)
    docker compose -f "$COMPOSE_FILE" down
    ;;
  restart)
    docker compose -f "$COMPOSE_FILE" restart ${service:+$service}
    ;;
  logs)
    docker compose -f "$COMPOSE_FILE" logs -f ${service:+$service}
    ;;
  status)
    docker compose -f "$COMPOSE_FILE" ps
    ;;
  help|-h|--help)
    usage
    ;;
  *)
    print -u2 "Unknown command: $cmd"
    usage
    exit 1
    ;;
esac
