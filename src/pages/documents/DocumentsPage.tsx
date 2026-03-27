import { useEffect, useState } from "react";
import axios from "axios";

export const DocumentsPage = () => {

  const [documents, setDocuments] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const token = localStorage.getItem("token");

  // 📥 Fetch documents
  const fetchDocuments = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/documents",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setDocuments(res.data);

    } catch (error) {
      console.log("Fetch error:", error);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // 📤 Upload document
  const handleUpload = async () => {
    if (!file || !title) {
      alert("Please add title and file");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);

    try {
      await axios.post(
        "http://localhost:5000/api/documents",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      alert("Uploaded ✅");

      setTitle("");
      setFile(null);

      fetchDocuments();

    } catch (error) {
      console.log("Upload error:", error);
    }
  };

  // ❌ Delete document
  const deleteDocument = async (id: string) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/documents/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Deleted ✅");
      fetchDocuments();

    } catch (error) {
      console.log("Delete error:", error);
    }
  };

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-bold">Documents</h1>

      {/* Upload Section */}
      <div className="border p-4 rounded space-y-2">

        <input
          placeholder="Document title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 w-full"
        />

        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <button
          onClick={handleUpload}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Upload
        </button>

      </div>

      {/* Documents List */}
      <div className="space-y-3">

        {documents.length > 0 ? (
          documents.map((doc) => (
            <div key={doc._id} className="border p-4 rounded">

              <h3 className="font-semibold">{doc.title}</h3>

              <p className="text-sm text-gray-500">
                Uploaded by: {doc.uploadedBy?.name}
              </p>

              <div className="flex gap-4 mt-2">

                {/* 👁️ View */}
                <a
                  href={`http://localhost:5000/${doc.fileUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-500"
                >
                  View
                </a>

                {/* ⬇️ Download */}
                <a
                  href={`http://localhost:5000/${doc.fileUrl}`}
                  download
                  className="text-green-600"
                >
                  Download
                </a>

                {/* ❌ Delete */}
                <button
                  onClick={() => deleteDocument(doc._id)}
                  className="text-red-500"
                >
                  Delete
                </button>

              </div>

            </div>
          ))
        ) : (
          <p>No documents uploaded</p>
        )}

      </div>

    </div>
  );
};