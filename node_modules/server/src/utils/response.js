export const sendSuccess = (res, data = {}, message = null, status = 200) =>
  res.status(status).json({
    success: true,
    ...(message ? { message } : {}),
    data,
  });

export const sendError = (res, message, status = 400, details = null) =>
  res.status(status).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
