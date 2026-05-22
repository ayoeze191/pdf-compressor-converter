"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function PdfUploader() {
  const [status, setStatus] = useState("idle");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    // Validate PDF
    if (selectedFile.type !== "application/pdf") {
      alert("Only PDF files are allowed");
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setLoading(true);
      setStatus("converting");

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/convert", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Conversion failed");
      }

      setStatus("downloading");

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "converted.docx";

      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);

      setStatus("done"); // 👈 important
    } catch (error) {
      console.error(error);
      setStatus("error");
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 px-4">
      <div className="w-full max-w-2xl rounded-3xl border bg-background p-10 shadow-xl">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            PDF to Word Converter
          </h1>

          <p className="text-muted-foreground">
            Upload your PDF file and convert it instantly.
          </p>
        </div>

        <div className="mt-10">
          <label
            htmlFor="picture"
            className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer bg-muted/30 hover:bg-muted transition"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <p className="text-lg font-medium">Click to upload PDF</p>

              <p className="text-sm text-muted-foreground mt-2">
                PDF files only
              </p>

              {file && <p className="mt-4 text-sm font-medium">{file.name}</p>}
            </div>

            <Input
              id="picture"
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>

        <Button
          className="w-full mt-6 h-12 text-base"
          disabled={!file || loading}
          onClick={handleUpload}
        >
          {loading ? "Converting..." : "Convert to Word"}
        </Button>
        {status === "converting" && (
          <p className="text-sm text-blue-500 mt-3">Converting your PDF...</p>
        )}

        {status === "downloading" && (
          <p className="text-sm text-yellow-500 mt-3">
            Downloading your file...
          </p>
        )}

        {status === "done" && (
          <p className="text-sm text-green-600 mt-3 font-medium">
            ✅ Download completed successfully!
          </p>
        )}

        {status === "error" && (
          <p className="text-sm text-red-500 mt-3">
            ❌ Conversion failed. Please try again.
          </p>
        )}
      </div>
    </div>
  );
}
