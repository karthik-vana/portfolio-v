// Retired route. Keep the old path inert for cached clients.
export default function retired(_req, res) {
  res.statusCode = 410
  res.end()
}
