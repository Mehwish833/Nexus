import Document from "../models/Document.js";
import multer from "multer";

// 🔥 MULTER CONFIG
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

export const upload = multer({ storage });


// 📤 Upload Document
export const uploadDocument = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const doc = await Document.create({
      name: file.originalname,
      fileUrl: `/uploads/${file.filename}`,
      uploadedBy: req.user._id
    });

    res.status(201).json(doc);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// 📥 Get Documents
export const getDocuments = async (req, res) => {
  try {
    const docs = await Document.find()
      .populate("uploadedBy", "name email");

    res.json(docs);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};