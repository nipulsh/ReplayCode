import { MongoClient, type Db } from "mongodb";

const options = {};

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export type MongoConnectionStatus = {
  connected: boolean;
  error?: string;
};

function getMongoUri(): string | null {
  return process.env.MONGODB_URI ?? null;
}

async function getClient(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error('Missing environment variable: "MONGODB_URI"');
  }

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  }

  const client = new MongoClient(uri, options);
  return client.connect();
}

export async function checkMongoConnection(): Promise<MongoConnectionStatus> {
  const uri = getMongoUri();
  if (!uri) {
    return {
      connected: false,
      error: "MONGODB_URI is not configured",
    };
  }

  try {
    const client = await getClient();
    await client.db(getDbName()).command({ ping: 1 });
    return { connected: true };
  } catch (error) {
    return {
      connected: false,
      error:
        error instanceof Error ? error.message : "Failed to connect to MongoDB",
    };
  }
}

function getDbName(): string {
  return process.env.MONGODB_DB_NAME ?? "replaycode";
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  return client.db(getDbName());
}

export default getClient;
