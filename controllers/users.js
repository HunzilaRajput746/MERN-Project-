const User = require("../models/user");
module.exports.signUp = (async (req, res) => {
    try {
        let {
            username,
            email,
            password
        } = req.body;
        const newUser = new User({
            username,
            email
        });
        const registeredUser = await User.register(newUser, password);
        console.log(registeredUser);
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listing");
        })

    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
});

module.exports.login = async (req, res) => {
        req.flash("success", " Welcome to Wanderlust!")
        let redirectUrl = res.locals.redirectUrl || "/listing";
        res.redirect(redirectUrl);
    }


   module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
}

module.exports.renderSignUp = (req, res) => {
    res.render("users/signup.ejs");
}

module.exports.logout =  (req, res) => {
    req.logout((err) => {
        if (err) {
            next(err);
        }
        req.flash("success", " you are logged our now");
        res.redirect("/listing");
    })
}