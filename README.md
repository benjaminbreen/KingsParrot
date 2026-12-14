# The King’s Parrot

A browser game about a scarlet macaw who can get through a locked door by sounding exactly like the man who locked it.

[Flight guide](docs/guide.md) · [Historical sources](docs/guide.md#two-days) · [Artwork](ART.md) · [Run locally](#run-locally) · [Deploy](#deploy)

![A macaw approaching the Casa da Índia above the Lisbon waterfront](docs/lisbon.jpg)

**London, 15 February 1665.** Over dinner, Samuel Pepys hears how pepper washed up on a beach and gave away a shipwreck. At Gresham College, Robert Hooke is about to put out a fire under glass.

**Lisbon, 8 August 1709.** A priest from Brazil has promised a way to travel two hundred leagues a day. In front of João V, a little globe of paper lifts off the ground.

Listen at three windows. Borrow the voices you hear, trick the keepers, then steal the letters under the noses of two house cats. Work out which of eight couriers carried the orders. What you do with the papers is up to you.

<p>
  <img src="docs/london.jpg" width="49%" alt="The London flight chart, from the bridge to the Tower">
  <img src="docs/table.jpg" width="49%" alt="Two cats guard a key and a sealed letter on the royal star chart">
</p>

The in-game field book links to diaries, letters and maps. The conspiracies and dialogue are fictional. **New plot** keeps the historical cast and changes the scheme, courier, clues and escape route. Each city has its own save in your browser.

## Beyond the river

Fly across the Thames to Southwark. Visit the rope maker on Tooley Street wharf, listen to the orange seller at Borough Market or take a message into the fields. The main roads follow a [1658 plan of the borough](https://ideal-homes.gre.ac.uk/southwark/assets/maps/borough/1658.html). The game invents the residents and the countryside beyond both cities.

<p>
  <img src="docs/wharf.jpg" width="49%" alt="The macaw meets Jane Barlow on the south bank">
  <img src="docs/fields.jpg" width="49%" alt="Flight over the fields beyond the Tagus">
</p>

Press **B** for the country post. Choose a destination or fly there yourself. **G** keeps the bird moving, **E** lets you speak to a resident, and **T** brings you back to the case. [How deliveries work](docs/guide.md#the-country-post)

## Paper moths

Someone has left a letter too close to the candle. The pages have sprouted wings.

Press **N** in free flight to follow the fragments into the night. Draw a loop around the bright moths with your tail. A black moth spoils the catch, unless you ring the bell first. Each city has a different letter to put back together. [Read the rules](docs/guide.md#paper-moths).

<p>
  <img src="docs/letter.jpg" width="49%" alt="The orange seller’s moth on a gilded dial">
  <img src="docs/moonlight.jpg" width="49%" alt="Paper moths over moonlit London Bridge">
</p>

## First flight

Choose a city and press **Q** to follow the wind to your first window. Press **E** to perch. On a touch screen, use the stick and tap the gold label.

| Keys | Action |
| --- | --- |
| WASD or arrows | Fly and turn |
| Space / Shift | Climb / dive |
| F | Cry and dash |
| G / S | Cruise / brake |
| B / T | Open the country post / return to the city |
| M / V | Choose a perch on the map / explore the city from above |
| J / K | Read the field book / review your case |
| R | Race the blue finch along the river |
| N | Catch paper moths |
| L | Switch between story lighting, daylight, sunset and moonlight |
| Esc | Pause, change graphics settings or start a new plot |

## Play offline

Open a successful [Build and test run](https://github.com/benjaminbreen/KingsParrot/actions/workflows/build.yml), download **kings-parrot-offline** under **Artifacts**, unzip it and open **The King’s Parrot.html**. GitHub requires sign-in for artifact downloads. You can also build the file locally.

Use a browser with WebGL 2. The game includes its own models, fonts, textures and synthesized music. The historical links need an internet connection. Browser saves stay on the site or in the local file location where you played.

## Run locally

Use Node.js 24 and npm. If you use nvm, run `nvm use` in the project folder.

```sh
git clone https://github.com/benjaminbreen/KingsParrot.git
cd KingsParrot
npm ci
npm run dev
```

Open the local URL printed by Vite. The [Blender model](art/merchant.glb) is already exported. You only need Blender to [rebuild the ship](scripts/merchant.py).

| Command | Result |
| --- | --- |
| `npm run build:web` | Static site in `dist/` |
| `npm run build:offline` | Standalone `release/The King’s Parrot.html` |
| `npm run build` | Both builds |
| `npm run preview` | Serve the web build locally |

## Deploy

**Vercel.** [Import the GitHub repository](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2Fbenjaminbreen%2FKingsParrot) and keep the project root at the repository root. [vercel.json](vercel.json) selects Vite, runs `npm ci` and `npm run build:web`, and serves `dist/`. No environment variables, database or API keys are needed.

**GitHub Pages.** Under **Settings → Pages**, set the source to **GitHub Actions**. In **Actions → Build and test → Run workflow**, select `main` and check **Publish the tested web build to GitHub Pages**. Repeat to publish an update. Regular pushes run the tests and build the offline download without publishing to Pages.

Both hosts use the same static files. The title loads first. The browser fetches the 3D engine and city textures when you choose a city.

## Test

For desktop playtesting, run `npm run lab` or open **Flight Lab.html** beside the offline game. Press **1** and hold **W** to test the river crossing. Use **P** to export measurements. The [Flight Lab guide](docs/flight-lab.md) includes the repeatable routes and interactive reports.

```sh
npm test
npm run build
npx playwright install chromium webkit
npm run test:web
npm run test:game
npm run test:flight
```

The tests check case solutions, street layouts and challenges. Chromium opens the production build at `/` and `/KingsParrot/`, then a separate replay drives the controls through both mysteries. The [flight guide](docs/guide.md#browser-checks) covers WebKit, touch controls and additional checks.

[Artwork notes](ART.md) describe the procedural models and four generated images. Both builds include the Three.js license and the [font licenses](art/). The web build puts them in `THIRD-PARTY-NOTICES.txt`.
