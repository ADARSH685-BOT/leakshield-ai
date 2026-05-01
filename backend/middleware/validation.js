const { body } = require('express-validator');

/**
 * User registration validation
 */
const validateRegister = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character'),
  
  body('organizationName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Organization name must be between 2 and 100 characters')
];

/**
 * User login validation
 */
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

/**
 * Profile update validation
 */
const validateProfileUpdate = [
  body('firstName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('First name cannot be empty')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Last name cannot be empty')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('preferences')
    .optional()
    .isObject()
    .withMessage('Preferences must be an object')
];

/**
 * Security alert validation
 */
const validateSecurityAlert = [
  body('type')
    .isIn(['data_leak', 'policy_violation', 'suspicious_activity', 'unauthorized_access', 'api_key_exposure', 'pii_detection', 'credential_sharing'])
    .withMessage('Invalid alert type'),
  
  body('severity')
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid severity level'),
  
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Alert title is required')
    .isLength({ max: 255 })
    .withMessage('Alert title cannot exceed 255 characters'),
  
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Alert description is required'),
  
  body('source')
    .trim()
    .notEmpty()
    .withMessage('Alert source is required')
];

/**
 * Security policy validation
 */
const validateSecurityPolicy = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Policy name is required')
    .isLength({ max: 255 })
    .withMessage('Policy name cannot exceed 255 characters'),
  
  body('description')
    .optional()
    .trim(),
  
  body('category')
    .isIn(['data_classification', 'access_control', 'data_retention', 'encryption', 'compliance', 'monitoring'])
    .withMessage('Invalid policy category'),
  
  body('severity')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid severity level'),
  
  body('rules')
    .isObject()
    .withMessage('Policy rules must be an object'),
  
  body('actions')
    .optional()
    .isObject()
    .withMessage('Policy actions must be an object')
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProfileUpdate,
  validateSecurityAlert,
  validateSecurityPolicy
};
