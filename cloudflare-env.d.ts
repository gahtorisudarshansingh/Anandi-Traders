declare namespace Cloudflare {
  interface Env {
    DB?: D1Database
    STORE_OWNER_EMAIL?: string
    BUCKET?: R2Bucket
    RAZORPAY_KEY_ID?: string
    RAZORPAY_KEY_SECRET?: string
    RAZORPAY_WEBHOOK_SECRET?: string
    SHOP_PRICES_PAISE?: string
  }
}

