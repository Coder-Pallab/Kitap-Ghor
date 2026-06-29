import express from "express";
import cloudinary from "../lib/cloudinary.js";
import Book from "../models/Book.js";
import protectRoute from "../middlewares/auth.js";

const booksRouter = express.Router();

booksRouter.post("/", protectRoute, async (req, res) => {
    try {
        const { title, caption, rating, image } = req.body;

        if (!image || !title || !caption || !rating) {
            return res.status(400).json({ message: "Please provide all required fields" })
        }

        const uploadResponse = await cloudinary.uploader.upload(image);
        const imageURL = uploadResponse.secure_url;

        const newBook = new Book({
            title,
            caption,
            rating,
            image: imageURL,
            user: req.user._id,
        })

        await newBook.save();

        res.status(201).json(newBook)

    } catch (error) {
        console.log("Error in creating book:", error);
        res.status(500).json({ message: error.message });
    }
});

booksRouter.get("/", protectRoute, async (req, res) => {
    try {

        const page = req.query.page || 1;
        const limit = req.query.limit || 5;
        const skip = (page - 1) * limit;

        const books = await Book.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "username profileImage");

        const totalBooks = await Book.countDocuments();

        res.send({
            books,
            currenPage: page,
            totalBooks,
            totalPages: Math.ceil(totalBooks / limit),
        });

    } catch (error) {
        console.log("Error in fetching books:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

booksRouter.get("/user", protectRoute, async (req, res)=>{
    try {
        const books = (await Book.find({ user: req.user._id })).toSorted({ createdAt: -1});
        res.json(books);
    } catch (error) {
        console.log("Error while getting the books", error);
        res.status(500).json({ message: "Internal server error"});
    }
});

booksRouter.delete("/:id", protectRoute, async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ message: "Book not found" })
        }

        if (book.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if(book.image && book.image.includes("cloudinary")){
            try {
                const publicId = book.image.split("/").pop().split(".")[0];
                await cloudinary.uploader.destroy(publicId);
            } catch (deleteError) {
                console.log("Error deleting the image from cloudinary", deleteError);
            }
        }

        await book.deleteOne();

        res.json({ message: "Book deleted successfully" })
    } catch (error) {
        console.log("Error deleting Book", error);
        res.status(500).json({ message: "Internal server error" })
    }
})

export default booksRouter;
