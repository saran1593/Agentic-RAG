import { MongoClient, Db } from "mongodb";
import { env } from "./env";
import dns from "dns";

let client: MongoClient | null = null;
let db: Db | null = null;

const dbUrl = env.MONGODB_ATLAS_URL;

export async function getMongoClient(): Promise<MongoClient> {
    if(client){
        return client;
    }

    // Workaround for local DNS SRV resolution issues
    try {
        dns.setServers(["8.8.8.8", "8.8.4.4"]);
    } catch (e) {
        console.warn("Could not set custom DNS servers:", e);
    }

    client = await new MongoClient(dbUrl);
    await client.connect();
    console.log("MongoDB connected!")
    return client;
}

export async function getDb(): Promise<Db>{
    if (db) return db;
    const extractMongoClient = await getMongoClient();
    db = extractMongoClient.db(env.MONGODB_DB_NAME);
    console.log(`Using current mongodb -> ${env.MONGODB_DB_NAME}`)
    return db
}
