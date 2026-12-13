# The admin session is a JWT in an httpOnly cookie

The frontend guide that this project follows keeps tokens in `localStorage`, where any injected script can read them. We keep the JWT in an `httpOnly`, `SameSite=Lax` cookie instead, so the browser sends it and scripts never see it.

The web app and the API must therefore share an origin: the Vite proxy does this in development and CloudFront will do it in production. There is no refresh token and no server-side session, so a stolen token stays valid until it expires, after 8 hours at most.
