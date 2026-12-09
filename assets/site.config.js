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
       preview true to show the live site inside the card, in a small browser
               window visitors can scroll and click (needs url)
     Leave the list empty to show "first products in the works" instead. */
  products: [
    {
      name: "Landlord Section 8",
      summary: "A tool that helps landlords prepare Section 8 notices to regain possession of a property.",
      status: "In development",
      tags: ["landlords", "web app"],
      url: "https://zackary142.github.io/Landlord_Sec_8/",
      preview: true
    }
    /* Example:
    { name: "Product name", summary: "What it does, in a sentence.",
      status: "Live", tags: ["web app"], url: "https://example.com" } */
  ]
};
