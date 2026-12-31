FROM ghcr.io/astral-sh/uv:python3.12-bookworm-slim AS api
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
COPY backend backend
CMD [".venv/bin/uvicorn","backend.main:app","--host","0.0.0.0"]

FROM node:24-slim AS web
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend .
ENV API_URL=http://api:8000
RUN npm run build
CMD ["npm","start"]
