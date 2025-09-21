// const Signature = require("../models/Signature");

// // Add Signature
// const addSignature = async (req, res) => {
//   try {
//     const { documentId } = req.body;

//     if (!req.file) {
//       return res.status(400).json({ message: 'No file uploaded' });
//     }

//     const newSignature = new Signature({
//       signaturePath: req.file.path,       // ✅ Corrected: signaturePath, not filePath
//       document: documentId,               // ✅ Match the schema
//       user: req.user,                     // ✅ Set from auth middleware
//     });

//     const saved = await newSignature.save();
//     res.status(201).json(saved);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Server error while uploading signature' });
//   }
// };


// // Update Signature Position
// const updatePosition = async (req, res) => {
//   const { x, y, pageNumber } = req.body;

//   try {
//     const signature = await Signature.findByIdAndUpdate(
//       req.params.id,
//       { x, y, pageNumber },
//       { new: true }
//     );

//     if (!signature) {
//       return res.status(404).json({ message: "Signature not found" });
//     }

//     res.json(signature);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error while updating position" });
//   }
// };

// // Get a single signature
// const getSignatures = async (req, res) => {
//   try {
//     const signature = await Signature.findById(req.params.id).populate("document").populate("user");
//     if (!signature) {
//       return res.status(404).json({ message: "Signature not found" });
//     }
//     res.json(signature);
//   } catch (err) {
//     res.status(500).json({ message: "Server error while retrieving signature" });
//   }
// };

// const getSignatureById = async (req, res) => {
//   try {
//     const sig = await Signature.findById(req.params.id);
//     if (!sig) return res.status(404).json({ message: "Signature not found" });

//     res.json({ signaturePath: sig.signaturePath });
//   } catch (err) {
//     res.status(500).json({ message: "Error fetching signature" });
//   }
// };

// //  Final Export
// module.exports = {
//   addSignature,
//   updatePosition,
//   getSignatures,
//   getSignatureById
// };

const Signature = require("../models/Signature");
const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

// POST /api/signature
exports.addSignature = async (req, res) => {
  try {
    const { documentId } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const newSignature = new Signature({
      document: documentId,
      signaturePath: req.file.path,
      user: req.user,
    });

    const savedSignature = await newSignature.save();
    res.status(201).json(savedSignature);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while uploading signature" });
  }
};

// PUT /api/signature/position/:id
exports.updatePosition = async (req, res) => {
  const { x, y, pageNumber } = req.body;

  try {
    const signature = await Signature.findByIdAndUpdate(
      req.params.id,
      { x, y, pageNumber },
      { new: true }
    );

    if (!signature) {
      return res.status(404).json({ message: "Signature not found" });
    }

    res.json(signature);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while updating position" });
  }
};

// GET /api/signature/:id
exports.getSignature = async (req, res) => {
  try {
    const signature = await Signature.findById(req.params.id)
      .populate("document")
      .populate("user");

    if (!signature) {
      return res.status(404).json({ message: "Signature not found" });
    }

    res.json(signature);
  } catch (err) {
    res.status(500).json({ message: "Server error while retrieving signature" });
  }
};

// GET /api/signature
exports.getAllSignatures = async (req, res) => {
  try {
    const signatures = await Signature.find({ user: req.user }).sort({ createdAt: -1 });
    res.status(200).json(signatures);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch signatures" });
  }
};

// GET /api/signature/view/:id
exports.getSignatureFilePath = async (req, res) => {
  try {
    const signature = await Signature.findById(req.params.id);
    if (!signature) {
      return res.status(404).json({ message: "Signature not found" });
    }
    res.status(200).json({ signaturePath: signature.signaturePath });
  } catch (err) {
    res.status(500).json({ message: "Server error while fetching signature path" });
  }
};

exports.embedSignatureInPDF = async (req, res) => {
  try {
    const { documentId, signatureId, x, y, pageNumber } = req.body;

    const documentPath = path.join(__dirname, '..', 'uploads', `${documentId}.pdf`);
    const signaturePath = path.join(__dirname, '..', 'uploads', `${signatureId}.png`);

    const existingPdfBytes = fs.readFileSync(documentPath);
    const signatureImageBytes = fs.readFileSync(signaturePath);

    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const image = await pdfDoc.embedPng(signatureImageBytes);

    const page = pdfDoc.getPages()[pageNumber - 1];
    page.drawImage(image, {
      x,
      y,
      width: 150,
      height: 50,
    });

    const outputPath = path.join(__dirname, '..', 'uploads', `signed-${documentId}.pdf`);
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(outputPath, pdfBytes);

    res.status(200).json({ message: 'Signature embedded', signedPdfPath: `/uploads/signed-${documentId}.pdf` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to embed signature' });
  }
};
