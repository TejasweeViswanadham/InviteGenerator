# InviteCraft browser tests

Playwright tests for the gallery, editor, openers, signature experiences,
Maison, glitter stage, collections and guest pages. They run against the
built app with the backend faked inside the browser, so no account, keys or
live data are needed. Backend checks live in `backend/ci/`.

GitHub runs everything automatically (workflow **Tests**), and the website
only deploys when the tests pass. To run them on your own computer:

```bash
cd frontend
yarn build                      # builds into frontend/build
cd e2e
npm ci                          # first time only
npx playwright install chromium # first time only
npx playwright test             # all tests
npx playwright test tests/glitter.spec.js   # one file
npx playwright show-report      # see results, screenshots and traces
```

On Windows, if the build complains about `REACT_APP_BACKEND_URL`, set it first
(any address works for the tests):

```powershell
$env:REACT_APP_BACKEND_URL="https://backend.invalid"; yarn build
```

Backend checks (from the `backend` folder, with the backend's Python packages
installed):

```bash
pip install -r requirements.txt -r ci/requirements.txt
python ci/check_workspaces.py
python ci/check_orders.py
python ci/check_uploads.py
python ci/check_rsvp.py
```

## When a test fails on GitHub

Open the failed run under **Actions → Tests**, then download
**playwright-report** at the bottom of the page. It has a screenshot and a
step-by-step trace of the failing test (`npx playwright show-trace trace.zip`).

## Adding a test

Put a `*.spec.js` file in `tests/`. `helpers.js` gives you:
`open(browser, PHONE | DESKTOP)` for any page, `site(browser, templateId, websiteSettings)`
for a premium invitation as a guest sees it, `guestPage(...)` for a regular one,
and `chk(condition, "what should be true")`.
