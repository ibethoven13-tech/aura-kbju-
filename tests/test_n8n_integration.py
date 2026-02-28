from src.integrations.n8n import N8NWebhookClient

def test_n8n_client_creation():
    client = N8NWebhookClient()
    assert client.webhook_url == "http://localhost:5678/webhook"

def test_n8n_webhook_url_format():
    client = N8NWebhookClient(webhook_path="test-webhook")
    expected = "http://localhost:5678/webhook/test-webhook"
    assert client.webhook_url == expected
