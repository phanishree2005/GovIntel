/**
 * GovIntel — API Response Helper
 * Provides a consistent response envelope format
 */

const successResponse = (res, statusCode = 200, message = 'Success', data = null, pagination = null) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  if (pagination !== null) response.pagination = pagination;
  return res.status(statusCode).json(response);
};

const errorResponse = (res, statusCode = 500, message = 'Internal Server Error') => {
  return res.status(statusCode).json({ success: false, message });
};

module.exports = { successResponse, errorResponse };
