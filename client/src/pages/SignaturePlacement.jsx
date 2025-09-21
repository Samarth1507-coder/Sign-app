import React, { useEffect, useRef, useState } from "react";
import Draggable from "react-draggable";
import axios from "axios";
import "./SignaturePlacement.css";

const SignaturePlacement = () => {
  const [documents, setDocuments] = useState([]);
  const [signatures, setSignatures] = useState([]);
  const [docId, setDocId] = useState("");
  const [signatureId, setSignatureId] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [signatureUrl, setSignatureUrl] = useState("");
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const nodeRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    const fetchData = async () => {
      try {
        const docRes = await axios.get("http://localhost:5000/api/docs", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDocuments(docRes.data);

        const sigRes = await axios.get("http://localhost:5000/api/signature", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSignatures(sigRes.data);
      } catch (err) {
        console.error("Failed to fetch documents/signatures", err);
      }
    };

    fetchData();
  }, []);

  const handleDocumentSelect = (e) => {
    const id = e.target.value;
    const selectedDoc = documents.find((doc) => doc._id === id);
    if (selectedDoc) {
      setDocId(id);
      setPdfUrl(`http://localhost:5000/${selectedDoc.filePath}`);
    }
  };

  const handleSignatureSelect = async (e) => {
    const id = e.target.value;
    const selectedSig = signatures.find((sig) => sig._id === id);
    if (selectedSig) {
      setSignatureId(id);
      const token = localStorage.getItem("token");

      try {
        const res = await axios.get(
          `http://localhost:5000/api/signature/view/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setSignatureUrl(`http://localhost:5000/${res.data.signaturePath}`);
      } catch (err) {
        console.error("Failed to fetch signature path", err);
      }
    }
  };

  const handleDragStop = (e, data) => {
    setPosition({ x: data.x, y: data.y });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/signature/position/${signatureId}`,
        {
          x: position.x,
          y: position.y,
          pageNumber: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("✅ Signature position saved successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to save position.");
    }

  await axios.post('http://localhost:5000/api/signature/embed', {
  documentId: docId,
  signatureId,
  x: position.x,
  y: position.y,
  pageNumber: 1
}, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
  };

  return (
    <div className="placement-container">
      <h2>🖊️ Place Signature on PDF</h2>

      <label>Select Document:</label><br />
      <select value={docId} onChange={handleDocumentSelect}>
        <option value="">-- Select Document --</option>
        {documents.map((doc) => (
          <option key={doc._id} value={doc._id}>
            {doc.originalName}
          </option>
        ))}
      </select><br /><br />

      <label>Select Signature:</label><br />
      <select value={signatureId} onChange={handleSignatureSelect}>
        <option value="">-- Select Signature --</option>
        {signatures.map((sig) => (
          <option key={sig._id} value={sig._id}>
            {sig._id.slice(0, 6)}... ({sig.signaturePath?.split("/").pop()})
          </option>
        ))}
      </select><br /><br />

      {pdfUrl && signatureUrl && (
        <div className="pdf-preview" style={{ position: "relative" }}>
          <embed
            src={pdfUrl}
            type="application/pdf"
            width="600px"
            height="500px"
          />

          <Draggable onStop={handleDragStop} nodeRef={nodeRef}>
            <img
              ref={nodeRef}
              src={signatureUrl}
              alt="Signature"
              className="signature-image"
              style={{
                position: "absolute",
                top: `${position.y}px`,
                left: `${position.x}px`,
                width: "150px",
                cursor: "move",
              }}
            />
          </Draggable>
        </div>
      )}

      {signatureId && docId && (
        <button onClick={handleSave} style={{ marginTop: "20px" }}>
          💾 Save Position
        </button>
      )}
    </div>
  );
};

export default SignaturePlacement;
