// Shows the website. There is no log-in and no database.
export default { fetch: (req, env) => env.ASSETS.fetch(req) };
