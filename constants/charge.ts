/** How long to wait for customer approval before timing out (ms) */
export const CHARGE_TIMEOUT_MS = 120_000;

/** OTP-assisted mobile money requests still expire after 2 minutes */
export const CHARGE_OTP_TIMEOUT_MS = 120_000;

/** How often to poll the verify endpoint as a fallback (ms) */
export const CHARGE_POLL_INTERVAL_MS = 10_000;
