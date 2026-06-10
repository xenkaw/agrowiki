function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function httpError(status, message) {
  const error = new Error(message || 'Ошибка запроса');
  error.status = status;
  return error;
}

function notFound(message = 'Запись не найдена.') {
  return httpError(404, message);
}

function forbidden(message = 'Недостаточно прав для этого действия.') {
  return httpError(403, message);
}

module.exports = { asyncHandler, httpError, notFound, forbidden };
