import os
from typing import Any, Optional
import httpx

class N8NWebhookClient:
    def __init__(
        self,
        base_url: str = "http://localhost:5678",
        webhook_path: str = ""
    ):
        if webhook_path:
            self.webhook_url = f"{base_url}/webhook/{webhook_path}"
        else:
            self.webhook_url = f"{base_url}/webhook"
        self.client = httpx.AsyncClient(timeout=30.0)

    async def trigger(
        self,
        data: dict[str, Any],
        webhook_path: Optional[str] = None
    ) -> dict[str, Any]:
        """Trigger n8n webhook with data."""
        url = self.webhook_url
        if webhook_path:
            url = f"{self.client.base_url}/webhook/{webhook_path}"

        try:
            response = await self.client.post(url, json=data)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPError as e:
            return {"error": str(e)}

    async def close(self):
        """Close HTTP client."""
        await self.client.aclose()
