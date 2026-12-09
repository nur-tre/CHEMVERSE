export const ok = (res, data = {}, message = null, status = 200) =>
  res.status(status).json({ success: true, ...(message ? { message } : {}), data });
