const bcrypt = require("bcryptjs");

const password = "Admin@123";
const hash = "$2a$06$vZrWjzAqZKw8mMB6hUNdG.gsYfjPmHi601dK8aZWHA6IuTdKpc1Va";

bcrypt.compare(password, hash).then(res => {
    console.log("Password Match:", res);
});
