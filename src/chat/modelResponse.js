export function extractModelReply(result) {
  const content = typeof result?.response === "string"
    ? result.response
    : result?.choices?.[0]?.message?.content;
  return typeof content === "string" ? content.trim() : "";
}
