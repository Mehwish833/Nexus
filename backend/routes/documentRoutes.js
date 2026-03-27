import express from "express";
import Document from "../models/Document.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();


// 📤 Upload document
router.post("/", protect, upload.single("file"), async (req, res) => {
  try {
    const doc = await Document.create({
      title: req.body.title,
      fileUrl: req.file.path, // uploads/filename.pdf
      uploadedBy: req.user.id
    });

    res.json(doc);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// 📥 Get documents
router.get("/", protect, async (req, res) => {
  const docs = await Document.find().populate("uploadedBy", "name");
  res.json(docs);
});


// ❌ Delete document
router.delete("/:id", protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ message: "Document not found" });
    }

    await doc.deleteOne();

    res.json({ message: "Document deleted" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


export default router;