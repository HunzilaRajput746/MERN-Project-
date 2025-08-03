const Listing = require("../models/listing.js");
const {
    listingSchema,
    reviewSchema
} = require("../schema.js");

module.exports.index = async (req, res) => {
    const allListings = await Listing.find();
    res.render("listings/index.ejs", {
        allListings
    })
};

module.exports.renderNewForm = (req, res) => {

    res.render("listings/new.ejs");

};

module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    console.log("Requested ID:", id); // 🔍 log ID
    const listing = await Listing.findById(id).populate("reviews").populate("owner");

    if (!listing) {
        console.log("Listing not found"); // 👈
        req.flash("error", "Listing not found");
        return res.redirect("/listing");
    }

    console.log("Listing found:", listing.title); // ✅

    res.render("listings/show.ejs", { listing });
};


module.exports.createListing = (async (req, res, next) => {
    console.log("FORM DATA:", req.body);
    let result = listingSchema.validate(req.body);
    console.log(result)
    const newListing = new Listing(req.body.listing);
    if (!newListing.image || !newListing.image.url) {
        newListing.image = {
            url: "https://images.unsplash.com/photo-1751019275852-fa5da27ef71b?q=80&w=685&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        };
    }
    newListing.owner = req.user._id;
    await newListing.save();
    req.flash("success", "New listing Created");
    res.redirect(`/listing/${newListing._id}`);
})
module.exports.renderEditForm = (async (req, res) => {
    let {
        id
    } = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", {
        listing
    });

})
module.exports.updateListing = (async (req, res) => {
    if (!req.body.listing) {
        throw new ExpressError(404, "put a valid responce ");
    };
    const {
        id
    } = req.params;

    if (!req.body.listing.image || !req.body.listing.image.url) {
        req.body.listing.image = {
            url: "https://images.unsplash.com/photo-1749738513460-e069e49ffdb6?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        };
    }

    let listing = await Listing.findById(id);
    if (!listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "you are not a admin of this listing");
        return res.redirect(`/listing/${id}`);
    }
    const updatedListing = await Listing.findByIdAndUpdate(id, req.body.listing, {
        new: true
    });
    req.flash("success", "Listing Updated");
    res.redirect(`/listing/${id}`);

})
module.exports.destroyListing = (async (req, res) => {
    const {
        id
    } = req.params;
    let listing = await Listing.findById(id);
    if (!listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "you are not a admin of this listing");
        return res.redirect(`/listing/${id}`);
    }
    const deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    req.flash("success", "Listing Deleted");
    res.redirect("/listing");
})