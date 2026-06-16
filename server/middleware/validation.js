const { body, param, query } = require('express-validator');

// Валидация ID в параметрах
exports.validateId = (paramName) => {
    return param(paramName).isMongoId().withMessage('Некорректный ID');
};

// Валидация пагинации
exports.validatePagination = [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
];

// Валидация создания встречи
exports.validateMeeting = [
    body('title').notEmpty().trim().isLength({ max: 100 }),
    body('description').optional().trim().isLength({ max: 500 }),
    body('duration').optional().isInt({ min: 15, max: 480 }),
    body('settings').optional().isObject()
];