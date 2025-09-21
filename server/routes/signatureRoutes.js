const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const auth = require("../middleware/authMiddleware");
const {
  addSignature,
  updatePosition,
  getSignature,
  getAllSignatures,
  getSignatureFilePath,
  embedSignatureInPDF
} = require("../controllers/signatureController");

// Upload signature
router.post("/", auth, upload.single("file"), addSignature);

// Get a specific signature with populated data
router.get("/:id", auth, getSignature);

// Get all signatures of logged-in user
router.get("/", auth, getAllSignatures);

// Get only signaturePath for a signature (used in SignaturePlacement)
router.get("/view/:id", auth, getSignatureFilePath);

// Update signature position
router.put("/position/:id", auth, updatePosition);

router.post('/embed', auth, embedSignatureInPDF);

module.exports = router;
