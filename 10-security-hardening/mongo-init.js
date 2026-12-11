// Session 10: run by the mongo image once, when the data volume is empty.
// Creates the app's own user, which can only read and write the app's database.
const fs = require('fs');

const dbName      = process.env.MONGO_INITDB_DATABASE;
const appUser     = process.env.MONGO_APP_USERNAME;
const appPassword = fs.readFileSync('/run/secrets/mongo_app_password', 'utf8').trim();

db.getSiblingDB(dbName).createUser({
  user : appUser,
  pwd  : appPassword,
  roles: [{ role: 'readWrite', db: dbName }]
});
