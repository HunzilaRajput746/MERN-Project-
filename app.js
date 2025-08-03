// if(process.env.NODE_ENV != "production"){
//     require("dotenv").config();
// }
// console.log(process.env.CLOUD_SECRETKEY);


const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
// const Listing = require("./models/listing.js");
const methodOverride = require('method-override');
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user");

// const ExpressError = require("./utils/ExpressError.js");



const listings = require("./Routes/listing.js");
const userRouter = require("./Routes/user.js");
const reviews = require("./Routes/reviews.js");
const wrapAsync = require("./utils/wrapAsync.js");


const MONGO_URL ="mongodb+srv://hunzilanisar123:AG4QVKKI1r7TmFqj@wanderlust.1lpqbtr.mongodb.net/?retryWrites=true&w=majority&appName=Wanderlust";

main().then(() => {
    console.log("Connected to DB");
}).catch((err) => {
    console.log(err);
})

async function main() {
    await mongoose.connect(MONGO_URL);
}


const port = 3000;

app.listen(port, () => {
    console.log(`server listening to port : ${port}`)
})
app.set('view engine', 'ejs');
app.set("views", path.join(__dirname, "views"))
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));


const store = MongoStore.create({
    mongoUrl : MONGO_URL,
    crypto : {
        secret:  "mysupersecretcode"
    },
    touchAfter : 24 *3600,
});
store.on("error", () => {
    console.log("Error in MOngo Seassion Store", err);
} );


const sessionOptions = {
    store,
    secret: "mysupersecretcode",
    resave: false,
    saveUninitialized: true,
    cookies: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 1000 * 60 * 60 * 24 * 3,
        httpOnly : true
    },
}

app.get("/", wrapAsync(async (req, res) => {
    res.send("This is the Route for wanderlust root point")
}));


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success") || [];
    res.locals.error = req.flash("error") || [];
    res.locals.currUser = req.user;
    next();
});

app.use("/", userRouter);


app.get("/demouser", async (req, res )=>{
    let fakeUser = new User({
        email : " student@gmail.com",
        username :"apna-college"
    })
    let registeredUser = await User.register(fakeUser, "helloworld");
    res.send(registeredUser);
})

app.use("/listing", listings);
app.use("/listing/:id/review", reviews);
// try {
//     app.get('*', (req, res, next) => {
//         console.log(err)
//         next(new ExpressError(404, "page Not Found"));
//     });
// } catch (error) {
//     console.log(error)
// };

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "page not found" } = err;
    res.status(statusCode).render("error.ejs", { message })

});
