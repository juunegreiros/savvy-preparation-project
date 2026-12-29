# Decisions

Newest first: the date, the choice, the reason, and what was not chosen.

## 2026-12-28 - The theme gives new values to the tokens of Toraline UI

- **Choice:** `app/theme.css` overrides the level 2 tokens in `:root`. The colors are the ones of the public site savvywealth.com. Near black is the main action, warm off-white is the page, gold is the focus, and green is only for something complete.
- **Reason:** every component of the library follows the theme with no change, and no component has a color of its own.
- **Fonts:** the site uses ABC Diatype and Big Caslon, which are paid. The app uses Inter for text and Libre Caslon Text for page titles, the closest free ones.
- **Not chosen:** `createTheme` of the tokens package. It writes the CSS from code, and this app has one theme, so a CSS file is simpler.
