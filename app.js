if(process.env.NODE_ENV != "production"){
   require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require ("mongoose");
const path = require("path");
const methodoverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const reviews = require("./models/review.js");
const listings = require("./routes/listings.js");
const reviewRaute = require("./routes/reviews.js");
const userRaute = require("./routes/user.js");



// MapTiler config add here
const maptiler = require("@maptiler/client");
maptiler.config.apiKey = process.env.MAP_KEY;


const dbURL = process.env.ATLASDB_URL;

main()
.then(() => {
    console.log("connected to DB");
})
.catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(dbURL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodoverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

const store = MongoStore.create({
    mongoUrl: dbURL,
    crypto: {
      secret:  process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

store.on("error", function(err) {
    console.log("ERROR in SESSION STORE", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 1000 * 60 * 60 * 24 * 3,
        maxAge: 1000 * 60 * 60 * 24 * 3,
        httpOnly: true
    },  
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser =  req.user;
    res.locals.apiKey = process.env.MAP_KEY;
    res.locals.search = req.query.search || "";
    next();
});


app.use("/listings", listings);
app.use("/listings/:id/reviews", reviewRaute);
app.use("/", userRaute);

app.get("/", (req, res) => {
  res.redirect("/listings");
});


app.all(/.*/, (req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
  let {statusCode=500, message="something went wrong!"} = err;
  res.status(statusCode).render("error.ejs", {message});
});

app.listen(8080, () => {
    console.log("server is linsting to port 8080");
});