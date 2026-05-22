import { NextRequest } from "next/server";
import CloudConvert from "cloudconvert";

const cloudConvert = new CloudConvert(process.env.CLOUDCONVERT_API_KEY);

export async function POST(req) {
  try {
    const formData = await req.formData();

    const file = formData.get("file");

    if (!file) {
      return Response.json({ error: "No file uploaded" }, { status: 400 });
    }
    // Convert file → buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 1. Create job
    let job = await cloudConvert.jobs.create({
      tasks: {
        "upload-file": {
          operation: "import/upload",
        },

        "convert-file": {
          operation: "convert",
          input: "upload-file",
          output_format: "docx",
        },

        "export-file": {
          operation: "export/url",
          input: "convert-file",
        },
      },
    });

    // 2. Upload file to CloudConvert
    const uploadTask = job.tasks.find((t) => t.name === "upload-file");
    if (!uploadTask) {
      throw new Error("Upload task not found");
    }

    await cloudConvert.tasks.upload(uploadTask, buffer, file.name);

    // 3. Wait for job completion
    job = await cloudConvert.jobs.wait(job.id);

    // 4. Get export URL
    const exportTask = job.tasks.find((t) => t.name === "export-file");

    const fileUrl = exportTask?.result?.files?.[0]?.url;

    if (!fileUrl) {
      throw new Error("No output file found");
    }

    // 5. Fetch converted DOCX
    const response = await fetch(fileUrl);
    const convertedBuffer = await response.arrayBuffer();

    return new Response(convertedBuffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

        "Content-Disposition": 'attachment; filename="converted.docx"',
      },
    });
  } catch (error) {
    console.error(error);

    return Response.json({ error: "Conversion failed" }, { status: 500 });
  }
}
