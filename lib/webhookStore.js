// In-memory webhook log for local testing — resets on server restart
const MAX = 200;

const store = {
  events: [],
};

export function addWebhookEvent(event) {
  store.events.unshift(event);
  if (store.events.length > MAX) store.events.length = MAX;
}

export function getWebhookEvents() {
  return store.events;
}
