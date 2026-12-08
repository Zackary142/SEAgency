/* Brand config: the single place the company name and contact details live.
   "Patchwick" is a provisional name. To rename, change it here (see README). */
window.SITE = {
  name: "Patchwick",
  tagline: "Software engineering studio",
  email: "hello@patchwick.com",
  /* Address of SEAgency-API, with no trailing slash. Leave empty until the API
     is deployed: sign in and the dashboards then show sample data instead. */
  apiUrl: "",
  /* Apps and websites the studio makes and owns itself, shown in the "Studio"
     section of the homepage, in this order. Each entry:
       name    product name
       summary one or two plain-English sentences
       status  "Live", "In development" or "Coming soon"
       tags    short words shown under the summary (optional)
       url     link to the product (optional; leave out until it is live)
     Leave the list empty to show "first products in the works" instead. */
  products: [
    {
      name: "Your first product",
      summary: "Placeholder: replace this entry with a real app or website before launch.",
      status: "In development",
      tags: ["web app"]
    }
  ]
};
