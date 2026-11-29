type GoogleTranslateResponse = [string, string, string | null, string | null, number?][][] | null;

/** Best-effort translation for mixed-language user text into English. */
export async function translateToEnglish(text: string): Promise<string | null> {
  const q = text.trim();
  if (!q) return null;
  const endpoint = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(q)}`;
  const res = await fetch(endpoint, { method: 'GET' });
  if (!res.ok) throw new Error('Translation request failed.');
  const data = (await res.json()) as GoogleTranslateResponse;
  const translated = data?.[0]?.map((chunk) => chunk[0] ?? '').join('').trim();
  return translated || null;
}
