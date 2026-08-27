import { brandsApi } from "../services/api";

export async function trackEvent(
  eventType: "impression" | "click",
  itemId?: string | number,
  metadata?: any,
) {
  try {
    await brandsApi.post("/track-event/", {
      event_type: eventType,
      item_id: itemId,
      metadata,
    });
  } catch (e) {
    // swallow network errors
  }
}
