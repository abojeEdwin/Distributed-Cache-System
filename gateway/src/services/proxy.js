export function respondAppUnreachable(res, appName, routing) {
  return res.status(503).json({
    success: false,
    message: `${appName} is unreachable`,
    routedTo: appName,
    position: routing ? routing.keyPosition : undefined
  });
}

export function handleProxyError(res, appName, routing, error) {
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error;
    if (axiosError.response) {
      return res.status(axiosError.response.status).json({
        ...axiosError.response.data,
        routedTo: appName,
        position: routing ? routing.keyPosition : undefined
      });
    }
  }
  return respondAppUnreachable(res, appName, routing);
}

