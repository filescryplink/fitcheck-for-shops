export default function handler(req, res) {
  res.status(200).json({
    ok: true,
    app: "FitCheck for Shops",
    clothsyConfigured: Boolean(process.env.CLOTHSY_API_KEY),
    mode: process.env.CLOTHSY_API_KEY ? "live" : "demo",
  });
}
