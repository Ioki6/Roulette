# Circle — Party Game

A mobile-friendly, single-page party game. It runs entirely in the browser and can be hosted with GitHub Pages.

## Features
- 2–12 players with editable names
- Rotating dealer
- Weighted random number from 1 to the number of players
- Up to three rolls; every rolled number is excluded from later rolls in the same turn
- Players pick in order starting after the dealer; the dealer receives the final glass
- Hidden outcomes are revealed together
- No account, backend, or build step required

The app uses neutral "marked glass" and "clear glass" outcomes. Players decide independently what, if anything, those outcomes mean. No one should be pressured to consume alcohol or any other substance.

## Run locally
Open `index.html` in a browser.

## Publish with GitHub Pages
1. Create a new GitHub repository.
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then click **Save**.
6. Wait for GitHub to publish the site. Your URL will look like `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Probability model
Values from 1 through `floor(players / 2)` have equal base weight. Each value above half receives 0.35 times the previous step's weight. The maximum value is therefore possible but progressively less likely. A number already rolled in the current turn is excluded from subsequent rolls.
