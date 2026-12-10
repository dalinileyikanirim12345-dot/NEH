export function isWebDistribution() {
  if (typeof window === "undefined") return false;
  const { protocol, hostname } = window.location;
  return (protocol === "https:" || protocol === "http:") && hostname !== "appassets.androidplatform.net";
}
