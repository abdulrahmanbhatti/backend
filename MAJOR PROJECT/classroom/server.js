const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const cookieParser = require("cookie-parser");
const app = express();
const path = require("path");
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

const sessionOption = {
  secret: "secretcode",
  resave: false,
  saveUninitialized: true,
};
app.use((req, res, next) => {
  res.locals.successMsg = req.flash("success");
  res.locals.errorMsg = req.flash("error");
  next();
});

app.use(session(sessionOption));
app.use(flash());

app.get("/register", (req, res) => {
  let { name = "anonyms" } = req.query;
  req.session.name = name;
  if (name === "anonyms") {
    req.flash("error", "User not  Register Successful");
  } else {
    req.flash("success", "User Register Successful");
  }

  console.log(req.session.name);

  res.redirect("/hello");
});

app.get("/hello", (req, res) => {
  res.render("page.ejs", { name: req.session.name });
});

// app.get("/test", (req, res) => {
//   res.send("test successful");
// });

// app.get("/requestcount", (req, res) => {
//   if (req.session.count) {
//     req.session.count++;
//   } else {
//     req.session.count = 1;
//   }
//   res.send(`request count ho rha ha ${req.session.count} times `);
// });

// app.get("/getcookies", (req, res) => {
//   res.cookie("geet", "hello");
//   res.send("send some cookies ");
// });

// app.get("/signdcookies", (req, res) => {
//   res.cookie("made_in", "chines", { signed: true });
//   res.send("sind cookies ");
// });
// app.get("/verified", (req, res) => {
//   console.log(req.signedCookies);
//   res.send("Verified");
// });
app.listen("8080", (req, res) => {
  console.log("server is listening ");
});
