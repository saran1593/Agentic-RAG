import 'dotenv/config';
import {z} from 'zod';

const EnvSchema = z.object({
    PORT: z.string().default("5000").transform(val => Number(val)),
    OPENAI_API_KEY: z.string(),
    MONGODB_ATLAS_URL: z.string(),
    MONGODB_DB_NAME: z.string()
})

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success){
    const msg = "Envs missing!"
    console.error(msg, parsed.error.issues)
    throw new Error(msg)
}

export const env = Object.freeze(parsed.data);
