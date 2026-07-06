import { Router } from "express";
import multer from "multer";
import { loadFileAsDocuments } from "../kb/01_loaders";
import { splitDocuments } from "../kb/02_splitters";
import { ingestDocuments } from "../kb/04_ingest";
import { getDb } from "../utils/mongo";

export const kbRouter = Router();

kbRouter.get("/list", async (req, res) => {
  try {
    const db = await getDb();
    const files = await db.collection("kb_chunks").distinct("source");
    return res.status(200).json({
      ok: true,
      files,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({
      ok: false,
      message: "Failed to list knowledge base documents",
    });
  }
});


const upload = multer({
  dest: "uploads/",
  limits: {
    fieldSize: 10 * 1021 * 1024,
  },
});

kbRouter.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const namespace = "default";

    if (!req.file) {
      return res.status(400).json({
        ok: false,
        message: "No file uploaded.Please upload a file before proceeding!",
      });
    }
    const { path, mimetype, originalname } = req.file;

    const rawDocs = await loadFileAsDocuments({
      filePath: path,
      mimeType: mimetype,
      originalName: originalname,
    });

    if (!rawDocs.length) {
      return res.status(400).json({
        ok: false,
        message: "Upsupported or empty file",
      });
    }

    const chunks = await splitDocuments(rawDocs);

    if (!chunks.length) {
      return res.status(400).json({
        ok: false,
        message:
          "File loaded but produced no usable chunks after splitting is done",
      });
    }
    const summary = await ingestDocuments(namespace, chunks);

    return res.status(200).json({
      ok: summary.ok,
      namespace: summary.namespace,
      totalChunks: summary.totalChunks,
      sources: summary.sources,
    });
  } catch (e) {
    res.status(500).json({
      message: "Something went wrong while uploading the file",
      ok: false,
    });
    console.log(e)
  }
});