export type DbStatusResponse = {
  connected: boolean;
  message?: string;
};

export async function fetchDbStatus(): Promise<DbStatusResponse> {
  try {
    const response = await fetch("/api/db/status", { cache: "no-store" });
    const data = (await response.json()) as DbStatusResponse;
    return data;
  } catch {
    return {
      connected: false,
      message: "Could not reach the database status endpoint",
    };
  }
}

export async function isMongoConnected(): Promise<boolean> {
  const status = await fetchDbStatus();
  return status.connected;
}
