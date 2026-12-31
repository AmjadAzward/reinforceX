"""One isolated workspace per deployment. No user-controlled storage paths."""

import os
import secrets
import time
from collections import deque

from starlette.datastructures import Headers
from starlette.responses import JSONResponse


class Access:
    def __init__(self, app):
        self.app = app
        self.token = os.getenv("RX_TOKEN", "")
        if os.getenv("RX_HOSTED") == "1" and len(self.token) < 32:
            raise RuntimeError("Hosted mode needs RX_TOKEN of at least 32 characters")
        self.writes = deque()

    async def __call__(self, scope, receive, send):
        if scope["type"] not in ("http", "websocket"):
            return await self.app(scope, receive, send)
        headers = Headers(scope=scope)

        async def reject(status):
            if scope["type"] == "websocket":
                await send({"type": "websocket.close", "code": 1008})
            else:
                await JSONResponse({"detail": "Request rejected"}, status_code=status)(
                    scope, receive, send
                )

        if self.token and not secrets.compare_digest(
            headers.get("authorization", "").encode(), ("Bearer " + self.token).encode()
        ):
            return await reject(401)
        if scope.get("method") in {"POST", "PUT", "PATCH", "DELETE"}:
            if headers.get("sec-fetch-site") == "cross-site":
                return await reject(403)
            length = headers.get("content-length", "0")
            if (
                not length.isdecimal()
                or len(length) > 8
                or int(length) > 65536
                or "transfer-encoding" in headers
            ):
                return await reject(413)
            if scope["path"] in ["/api/runs", "/api/play", "/api/bandits"]:
                now = time.monotonic()
                while self.writes and self.writes[0] < now - 60:
                    self.writes.popleft()
                if len(self.writes) >= 300:
                    return await reject(429)
                self.writes.append(now)
        return await self.app(scope, receive, send)
