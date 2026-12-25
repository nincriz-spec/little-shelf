# Little Shelf

Self-study lessons and a Civil Service Exam reviewer.

- **React** (Vite) for the screens, in `src/`
- **Cloudflare Workers** for hosting and the server, in `server/`
- **TiDB Cloud** for the database, in `db/schema.sql`
- **Manual GCash** payments, which you approve on the `/owner` page

Buttons in these websites can change names slightly. If one looks different, choose the closest match.

## Set it up

### 1. GitHub: store the code

1. Unzip the download on your computer.
2. On GitHub, create a new **private** repository named `little-shelf`.
3. Choose **uploading an existing file**. Open the unzipped folder, select everything inside it, and drag it in. Do not drag the ZIP itself.
4. Select **Commit changes**. You should see `package.json` and `wrangler.jsonc` at the top level of the repository.

### 2. TiDB: create the database

1. At tidbcloud.com, create a **Starter** instance (MySQL-compatible). Choose Singapore as the region if it is offered.
2. Open the **SQL Editor**. Paste everything from `db/schema.sql` and run all of it.
3. Select **Connect** and generate a password. Copy the host, username and password.
4. Put them together like this, and keep it private:

   `mysql://USERNAME:PASSWORD@HOST/little_shelf`

   Leave out the port number. The username includes the letters and dot before `root`.

### 3. Cloudflare: put it online

1. In the Cloudflare dashboard, open **Workers & Pages**, select **Create application**, choose **GitHub**, and pick `little-shelf`.
2. Keep the project name as `little-shelf`. It must match the name in `wrangler.jsonc`.
3. Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. Select **Save and Deploy**.
4. When it finishes, open the project's **Settings**, then **Variables and Secrets**. Add each of these with the type **Secret**:

| Name | Value |
|---|---|
| `DATABASE_URL` | The TiDB line from step 2 |
| `OWNER_CODE` | A code you make up, at least 16 characters |
| `GCASH_NUMBER` | The GCash number that receives payments |
| `GCASH_NAME` | The name GCash shows for that number |
| `SUPPORT_CONTACT` | How customers reach you, for example an email address |

5. Deploy the change if Cloudflare asks.

Until `GCASH_NUMBER` and `GCASH_NAME` are added, customers see "Payments are not open yet". You can leave them out while testing.

### 4. Become the owner

1. Open `https://YOUR-SITE/owner`, create your account and type your owner code.
2. You will now see an **Owner** button when you are logged in.

## Test before you share it

1. In a private browser window, sign up as a customer.
2. Pass a quiz, close the window, log in again and check that the score is still there.
3. Choose a plan and send yourself a small real payment. Approve it on the owner page.
4. Check that the plan opens, then delete the test account.

## Before you accept customers

- [ ] Fill in every highlighted blank in `src/screens/Legal.jsx` and have it checked
- [ ] Ask someone who knows the exam to check the lessons, laws and Filipino questions
- [ ] Turn on two-step login for GitHub, Cloudflare, TiDB and your email
- [ ] Check business registration and tax rules (DTI and BIR in the Philippines)

## Everyday changes

Edit the file on GitHub and commit. Cloudflare rebuilds the site by itself.

| To change | Edit |
|---|---|
| Prices, trial length, which levels are open | `shared/plans.js` |
| School lessons | `src/data/lessons.js` |
| Civil Service lessons and questions | `src/data/reviewer.js` |
| Colours and layout | `src/styles.css` |
| Privacy Notice and Terms | `src/screens/Legal.jsx` |

Only the two Civil Service levels are open. To open the school levels later, change `OPEN` in `shared/plans.js`, for example to `[0, 6, 7]` for ages 3–5. Before you do, get advice on children's privacy and parental consent.

## Run it on your computer (optional)

Install Node.js 22 or newer. Copy `.dev.vars.example` to `.dev.vars` and fill it in. Then:

```
npm install
npm run build
npm run dev:api     # first window
npm run dev         # second window, then open the address it shows
```

## Safety notes

- **Never put `DATABASE_URL` or `OWNER_CODE` in a GitHub file.** If you do by accident, change them at once.
- Passwords are scrambled on the learner's device. The server stores only a protected form.
- The server decides prices, plans and who the owner is, so changing the page cannot give anyone a plan.
- Lesson text is part of the website code, so a skilled person could read it without paying. This is normal for a small first version. If copying becomes a problem, move the paid lessons to the server.
- There is no automatic email. For a forgotten password, make a reset code on the owner page and send it only to the email on that account.
