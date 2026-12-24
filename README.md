# Shot Roulette

A lightweight mobile-first browser app for the Shot Roulette party game.

## Files
- `index.html` — app layout
- `style.css` — visual styling
- `app.js` — round, dealer rotation, and weighted randomizer logic

## Run locally
Open `index.html` in a browser.

## Publish with GitHub Pages
1. Upload all three files to the root of a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch `main` and folder `/ (root)`, then click **Save**.
5. After the deployment finishes, the site URL appears in **Settings → Pages**.

## Game flow
- Set the number of players (2–20); no names are needed.
- The player after the dealer rolls first.
- Roll up to three times. Every result that is rerolled is excluded from later rolls that turn.
- Keep a result to lock the number for the round.
- Players select glasses in person; the app does not manage glass selection.
- Advance to the next round to rotate the dealer.

## Weighted randomizer
Numbers through half the player count have equal base weight. Each number above half is weighted at 0.35 times the previous step. The maximum is possible but very unlikely.
