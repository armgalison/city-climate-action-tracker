# The city map is an image drawn in the admin's browser

The admin finds a city in OpenStreetMap and frames it with pigeon-maps, the library that CityCatalyst uses. On save, the browser draws the visible tiles, the outline and the credit on a canvas and sends a PNG. The API stores it in PostgreSQL, in a table apart from the city, and public pages show that image.

We considered a live map on the public pages, which would send every visitor's traffic to servers that run on donations. We also considered drawing the image in the API, but the tile policy forbids fetching tiles that nobody is viewing, and it would need an image library. The browser already has the tiles.

The search goes through the API, because the policy of Nominatim limits the whole application to one request per second and asks for a cache and an identifying user agent.

## Consequences

- The image is what the admin's browser sent. The API checks only its PNG signature and size, so it trusts the City Admin for the content.
- The tile server must send CORS headers, or the canvas cannot be read.
- The image does not change when OpenStreetMap does. An admin saves the map again to update it.
- The pace and the cache of the search live in one process. Several instances need a shared limit or another provider.
- A PNG of about 400 KB for each city is fine in PostgreSQL for hundreds of cities. Beyond that, it belongs in object storage.
