// Application constants
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  CONFLICT: 409,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_EXISTS: 'User already exists with this email',
  USER_NOT_FOUND: 'User not found',
  PET_NOT_FOUND: 'Pet not found',
  MISSING_REQUIRED_FIELDS: 'Missing required fields',
  INTERNAL_ERROR: 'Internal server error',
  ROUTE_NOT_FOUND: 'Route not found',
};

export const PET_TYPES = ['dog', 'cat', 'bird', 'rabbit', 'hamster', 'other'];

export const USER_ROLES = ['adopter', 'shelter', 'admin'];
