// GET /health - sunucu sağlık kontrolü
export const getHealth = (req, res) => {
  res.status(200).json({
    status: "ok",
    student: "2211012053",
  });
};
