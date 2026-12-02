"""Constants for the ShuffLLM integration."""

from datetime import timedelta

DOMAIN = "shuffllm"

CONF_URL = "url"
CONF_TOKEN = "token"
# Off only for an app behind HTTPS with a self-signed or private-CA
# certificate. Entries made before 0.9.1 don't have it and verify.
CONF_VERIFY_SSL = "verify_ssl"

# The event stream brings changes within a second; polling only covers a
# stream that's down (the app restarting, the network dropping).
POLL_INTERVAL = timedelta(minutes=5)

# Longest pause between attempts to reopen the event stream while the app is
# down, in seconds: the card is back within this long after the app is.
RETRY_MAX = 10

# The card's files are served from here (frontend/ in this folder).
FRONTEND_URL = "/shuffllm_static"
CARD_FILE = "shuffllm-card.js"
