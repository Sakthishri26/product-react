export async function readError(response, fallback = "Something went wrong") {
  try {
    const body = await response.json();
    return body.message || body.error || fallback;
  } catch {
    return fallback;
  }
}

export async function readData(response) {
  const body = await response.json();
  return body.data;
}

export function friendlyError(err) {
  return err.message === "Failed to fetch" ? "Can't connect to server" : err.message;
}