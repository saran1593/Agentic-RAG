import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { Document } from "@langchain/core/documents";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";


type SupportedMime =
    | "application/pdf"
    | "text/markdown"
    | "text/plain"

interface LoadFileArgs {
    filePath: string;
    mimeType: string;
    originalName: string;
}

function getExt(name: string): string {
    const index = name.lastIndexOf('.')
    return index === -1 ? "" : name.slice(index + 1).toLowerCase()
}

export async function loadFileAsDocuments(args: LoadFileArgs): Promise<Document[]> {
    const { mimeType, filePath, originalName } = args;
    const extractExt = getExt(originalName)
    const isPDF = mimeType === 'application/pdf' || extractExt === 'pdf'
    const isText = mimeType === 'text/plain' || extractExt === 'txt';
    const isMarkdown = mimeType === 'text/markdown' || extractExt === 'md' || extractExt === 'markdown';

    if (isPDF) {
        const loader = new PDFLoader(filePath);
        const docs = await loader.load();

        return docs.map((doc) => ({
            ...doc,
            metadata: {
                ...doc.metadata,
                source: originalName,
            },
        }));
    }

    if (isText || isMarkdown) {
        const loader = new TextLoader(filePath);
        const docs = await loader.load();
        return docs.map((doc) => ({
            ...doc,
            metadata: {
                ...doc.metadata,
                source: originalName,
            },
        }));
    }

    return [];

}