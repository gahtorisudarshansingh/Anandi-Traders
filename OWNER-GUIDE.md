# Anandi Traders · Owner guide

## GitHub Pages demonstration

Open the owner link provided by the presenter and enter the presentation code. Never enter an account password. Choose **View shop** to open the storefront in the same browser profile. Choose **Save changes** to apply catalogue and design edits. Return to the shop tab to show them. Each browser profile has its own local copy.

To demonstrate orders, add an item, choose **Checkout**, select a sample payment method and place a demo order. In the dashboard open **Orders** and choose **Refresh**. No payment or customer details are required. Sign out of the owner screen after presenting.

## Separate server application

Open the shop’s `/admin` address in a browser and sign in with the ChatGPT account that owns the site. If you are already signed in, the dashboard opens directly. Bookmark the admin address. There is no dashboard link on the customer site.

## Manage your shop

1. Go to **Products**, select an item, or choose **Add product**. Enter the exact item, variant, category, brand and pack contents. Turn on **Feature on homepage** to move it ahead of regular items. Turn off **Show in shop** when unavailable.
2. Add photos to the four slots. The first filled slot becomes the cover. Choose a slot to replace its image or use the small × to clear it. Use JPG, PNG or WebP under 20 MB. The browser resizes and converts uploads to WebP. Use only images suitable for public viewing. Uploaded media has a shareable address and may remain in storage after replacement.
3. Enter MRP and selling price in rupees, including tax. An empty selling price means customers request a quote. The extra percentage discount is calculated from the selling price. The displayed price includes the best eligible discount. Confirm the unit and pack size before setting a price.
4. Use **Categories** to add, rename, hide and reorder categories. Set a background colour and cover photo. Hiding a category hides its products. Move products and reassign offers before deleting a category.
5. Use **Offers & sales** to set an announcement or start a sale. Pick a percentage, rupees off each unit or a message only. Target one product, a category or the whole shop. Dates use Indian time and include the end date. Empty dates keep the range open. Turn on **Enable offer**. Use a banner title and message that match the discount. Open the storefront to check it. Prices below ₹1 are excluded from automatic sales. Unpriced items stay on enquiry. Only the best discount applies.
6. Use **Storefront** for the logo, hero, colour palette, main text, photos, section visibility, reviews and FAQs. Use **Store details** to update phone numbers, address, map coordinates, business hours, policies and search details. Review the FAQs if you change hours or policies.
7. Choose **Save changes** to apply your draft. Choose **View shop** or refresh the storefront to see it. Save before closing the page. A second editor cannot overwrite a newer version. Under **Store details**, **Restore previous version** reverses the last save. Photo files and order records are separate.
8. Check **Orders** for recent online purchases and their payment states. Contact customers to arrange pickup. WhatsApp enquiries appear in the shop’s WhatsApp account only when customers send the prepared message.

## Before taking payments

The site starts with enquiries, pickup and delivery requests. Online checkout requires the store’s verified Razorpay configuration, approved prices, and the online payment switch. The server rechecks current prices before payment. Orders marked **test paid** are simulations. Fulfil only confirmed live payments after checking the merchant dashboard. See the project README for the setup steps.

## Access

The owner login is tied to the site creator’s account. If a different person will operate the shop, configure their verified ChatGPT login email as the server secret `STORE_OWNER_EMAIL` and give that account site access before handover. Redeploy after changing the server setting. Store credentials and hosting permissions remain separate from the shop editing dashboard. Do not share the creator’s password.
