const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");

const app = express();

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/commentsApp")
    .then(() => console.log(" DB Connected"))
    .catch(err => console.log(err));

// Schema
const commentSchema = new mongoose.Schema({
    user: {
        type: String,
        required: true
    },
    text: {
        type: String,
        required: true
    },
    likes: {
        type: Number,
        default: 0
    }
});

const Comment = mongoose.model("Comment", commentSchema);

// Middlewares
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));



// Home Page
app.get("/", async (req, res) => {
    try {
        const comments = await Comment.find({});
        res.render("form", { comments });
    } catch (err) {
        res.send(err.message);
    }
});

// New Comment Page
app.get("/comments/new", (req, res) => {
    res.render("new");
});

// Create Comment
app.post("/comments", async (req, res) => {
    try {
        const { user, text } = req.body;

        await Comment.create({
            user,
            text
        });

        res.redirect("/");
    } catch (err) {
        res.send(err.message);
    }
});

// Show Single Comment
app.get("/comments/:id", async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.send("Comment Not Found");
        }

        res.render("show", { comment });

    } catch (err) {
        res.send(err.message);
    }
});

// Edit Page
app.get("/comments/:id/edit", async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.send("Comment Not Found");
        }

        res.render("edit", { comment });

    } catch (err) {
        res.send(err.message);
    }
});

// Update Comment
app.patch("/comments/:id", async (req, res) => {
    try {
        const { user, text } = req.body;

        await Comment.findByIdAndUpdate(
            req.params.id,
            { user, text },
            { new: true }
        );

        res.redirect("/");

    } catch (err) {
        res.send(err.message);
    }
});


app.post("/comments/:id/like", async (req, res) => {
    try {

        await Comment.findByIdAndUpdate(
            req.params.id,
            {
                $inc: {
                    likes: 1
                }
            }
        );

        res.redirect(`/`);

    } catch (err) {
        res.send(err.message);
    }
});
// Dislike Comment
app.post("/comments/:id/dislike", async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        // Prevent likes from going below 0
        if (comment.likes > 0) {
            await Comment.findByIdAndUpdate(
                req.params.id,
                { $inc: { likes: -1 } }
            );
        }

        res.redirect("/");
    } catch (err) {
        res.send(err.message);
    }
});
// Delete Comment
app.delete("/comments/:id", async (req, res) => {
    try {

        await Comment.findByIdAndDelete(req.params.id);

        res.redirect("/");

    } catch (err) {
        res.send(err.message);
    }
});

// 404 Page
app.use((req, res) => {
    res.status(404).send("404 - Page Not Found");
});

// Server
app.listen(3000, () => {
    console.log(" Server Running on Port 3000");
});
