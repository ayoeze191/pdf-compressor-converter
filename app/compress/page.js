"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function PdfCompressor() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] =
    (useState < "idle") |
    "compressing" |
    "downloading" |
    "done" |
    ("error" > "idle");
  const [quality, setQuality] = useState("medium");

  const handleFileChange = () => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      alert("Only PDF files are allowed");
      return;
    }

    setFile(selectedFile);
  };

  const handleCompress = async () => {
    if (!file) return;

    try {
      setLoading(true);
      setStatus("compressing");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("quality", quality);

      const response = await fetch("/api/compress", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Compression failed");
      }

      setStatus("downloading");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "compressed.pdf";
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);

      setStatus("done");
    } catch (err) {
      console.error(err);
      setStatus("error");
      alert("Compression failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 px-4">
      <div className="w-full max-w-2xl rounded-3xl border bg-background p-10 shadow-xl">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold">Compress PDF</h1>
          <p className="text-muted-foreground">
            Reduce PDF size without losing quality
          </p>
        </div>

        {/* File Upload */}
        <div className="mt-10">
          <label
            htmlFor="pdf"
            className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer bg-muted/30 hover:bg-muted transition"
          >
            <p className="text-lg font-medium">Click to upload PDF</p>

            <p className="text-sm text-muted-foreground mt-2">
              Maximize compression or keep quality
            </p>

            {file && <p className="mt-4 text-sm font-medium">{file.name}</p>}

            <Input
              id="pdf"
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>

        {/* Quality Selector */}
        <div className="mt-6">
          <p className="text-sm font-medium mb-2">Compression Level</p>

          <select
            className="w-full border rounded-lg p-2 bg-background"
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
          >
            <option value="low">High Compression (Small size)</option>
            <option value="medium">Balanced</option>
            <option value="high">High Quality (Larger file)</option>
          </select>
        </div>

        {/* Status */}
        {status === "compressing" && (
          <p className="text-blue-500 mt-4 text-sm">Compressing your PDF...</p>
        )}

        {status === "downloading" && (
          <p className="text-yellow-500 mt-4 text-sm">
            Downloading compressed file...
          </p>
        )}

        {status === "done" && (
          <p className="text-green-600 mt-4 text-sm font-medium">
            ✅ Compression complete!
          </p>
        )}

        {status === "error" && (
          <p className="text-red-500 mt-4 text-sm">❌ Something went wrong</p>
        )}

        {/* Button */}
        <Button
          className="w-full mt-6 h-12"
          disabled={!file || loading}
          onClick={handleCompress}
        >
          {loading ? "Processing..." : "Compress PDF"}
        </Button>
      </div>
    </div>
  );
}
