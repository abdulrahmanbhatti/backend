if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
  require("dns").setServers(["8.8.8.8", "1.1.1.1"]);
}

const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExperessError.js");
const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/reviews.js");
const userRouter = require("./routes/user.js");
const session = require("express-session");
const MongoStore =
  require("connect-mongo").default ||
  require("connect-mongo").MongoStore ||
  require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const localStrategy = require("passport-local");
const User = require("./models/user.js");
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));
app.engine("ejs", ejsMate);

// app.use(cookieParser("secretcode"));
const dbUrl =
  process.env.Db_URL ||
  process.env.DB_URL ||
  process.env.ATLASDB_URL ||
  "mongodb://127.0.0.1:27017/wanderLust";
const sessionSecret = process.env.SECRET || "secretCode";

let cachedConn = global.__mongooseConnPromise;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!cachedConn) {
    cachedConn = mongoose
      .connect(dbUrl)
      .then((conn) => {
        console.log("connected to DB");
        return conn;
      })
      .catch((err) => {
        cachedConn = null;
        global.__mongooseConnPromise = null;
        throw err;
      });
    global.__mongooseConnPromise = cachedConn;
  }
  return cachedConn;
}

connectDB().catch((err) => console.log(err));

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: sessionSecret,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.log("session error in mongo store", err);
});

const sessionOption = {
  store,
  secret: sessionSecret,
  resave: false,
  saveUninitialized: true,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.set("trust proxy", 1);
app.use(session(sessionOption));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// app.get("/demouser", async (req, res) => {
//   let fakeuser = new User({
//     email: "fakeuser@gmail.com",
//     username: "Ali",
//   });
//   let register = await User.register(fakeuser, "asdf");
//   res.send(register);
// });

app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);

app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
  res.locals.success = res.locals.success || [];
  res.locals.error = res.locals.error || [];
  res.locals.currUser = res.locals.currUser || req.user || null;
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("error.ejs", { message, err });
});

const port = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(port, () => {
    console.log(`server is listening on port ${port}!`);
  });
}

module.exports = app;
