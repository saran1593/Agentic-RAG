import { getDb } from "./utils/mongo";

async function main() {
    try {
        const db = await getDb();
        const collection = db.collection("kb_chunks");
        const count = await collection.countDocuments();
        console.log(`Number of documents in kb_chunks: ${count}`);
        if (count > 0) {
            const docs = await collection.find({}).limit(3).toArray();
            console.log("Sample documents:", JSON.stringify(docs, null, 2));
        }
        process.exit(0);
    } catch (e) {
        console.error("Error checking db:", e);
        process.exit(1);
    }
}

main();
