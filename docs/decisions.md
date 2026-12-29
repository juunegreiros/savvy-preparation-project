# Decisions

Newest first: the date, the choice, the reason, and what was not chosen.

## 2026-12-28 - The answer of a save is the new state in the browser

- **Choice:** `POST` and `PATCH /api/onboarding` answer the whole state, and the browser puts it in its cache (`components/onboarding/use-onboarding.ts`).
- **Reason:** the step turns green and the time of the save shows at once, with one request.
- **Not chosen:** to mark the cache as old and read the state again after each save. It is a second request for the same data.

## 2026-12-28 - A cookie with the id of the advisor, and no login

- **Choice:** the first save sets the cookie `advisor_id`, which the code of the page can't read (`lib/onboarding/session.ts`). No page and no API answer has the id.
- **Reason:** the advisor can leave and come back in the same browser with no password.
- **Limit:** in another browser, or after the cookies are deleted, the advisor can't open their onboarding, and their email is already used. A real product needs a login.

## 2026-12-28 - The theme gives new values to the tokens of Toraline UI

- **Choice:** `app/theme.css` overrides the level 2 tokens in `:root`. The colors are the ones of the public site savvywealth.com. Near black is the main action, warm off-white is the page, gold is the focus, and green is only for something complete.
- **Reason:** every component of the library follows the theme with no change, and no component has a color of its own.
- **Fonts:** the site uses ABC Diatype and Big Caslon, which are paid. The app uses Inter for text and Libre Caslon Text for page titles, the closest free ones.
- **Not chosen:** `createTheme` of the tokens package. It writes the CSS from code, and this app has one theme, so a CSS file is simpler.
