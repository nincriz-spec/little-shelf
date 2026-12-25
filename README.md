# Little Shelf

People can open the link and start learning. With an account they get 7 free days, saved scores, and My account with personal info and billing.

- Prices and which levels are sold: `shared/plans.js`
- Lessons: `src/data/`
- Colours: `src/styles.css`
- Privacy and Terms: `src/screens/Legal.jsx` (have these checked before you take payments)

Log-in needs one Secret in Cloudflare, named `DATABASE_URL`. The database tables are made automatically.

To make yourself the owner, create an account on the site, then run this once in the TiDB SQL Editor:

    UPDATE little_shelf.users SET is_owner = 1 WHERE email = 'your-email';

Never put `DATABASE_URL` in GitHub.
