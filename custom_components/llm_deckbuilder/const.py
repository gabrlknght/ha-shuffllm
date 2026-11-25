"""Constants for the LLM Deckbuilder integration."""

from datetime import timedelta

DOMAIN = "llm_deckbuilder"

CONF_URL = "url"
CONF_TOKEN = "token"

# The event stream brings changes within a second; polling only covers a
# stream that's down (the app restarting, the network dropping).
POLL_INTERVAL = timedelta(minutes=5)

# The card's files are served from here (frontend/ in this folder).
FRONTEND_URL = "/llm_deckbuilder_static"
CARD_FILE = "llm-deckbuilder-card.js"
