export async function readApiResponse(response: Response): Promise<{
  message?: string;
  data?: unknown;
}> {
  const text = await response.text();

  if (!text.trim()) {
    if (!response.ok) {
      throw new Error(`API mengembalikan respons kosong (HTTP ${response.status}).`);
    }

    return {};
  }

  let result: unknown;

  try {
    result = JSON.parse(text);
  } catch {
    throw new Error(`Respons API bukan JSON yang valid (HTTP ${response.status}).`);
  }

  if (typeof result !== "object" || result === null || Array.isArray(result)) {
    throw new Error("Format respons API tidak sesuai.");
  }

  return result as { message?: string; data?: unknown };
}
