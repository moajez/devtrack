const express = require('express');
const { body } = require('express-validator');
const {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getProjects)
  .post(
    [
      body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Project name must be between 2 and 100 characters'),
      body('description')
        .trim()
        .isLength({ min: 4, max: 500 })
        .withMessage('Project description must be between 4 and 500 characters'),
      body('status')
        .optional()
        .isIn(['Active', 'On Hold', 'Completed'])
        .withMessage('Status must be Active, On Hold, or Completed'),
      body('category')
        .optional()
        .isIn(['Web', 'AI / ML', 'Mobile', 'Backend', 'DevOps', 'Other'])
        .withMessage('Invalid project category'),
    ],
    handleValidation,
    createProject
  );

router
  .route('/:id')
  .get(getProjectById)
  .put(
    [
      body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Project name must be between 2 and 100 characters'),
      body('description')
        .optional()
        .trim()
        .isLength({ min: 4, max: 500 })
        .withMessage('Project description must be between 4 and 500 characters'),
      body('status')
        .optional()
        .isIn(['Active', 'On Hold', 'Completed'])
        .withMessage('Status must be Active, On Hold, or Completed'),
    ],
    handleValidation,
    updateProject
  )
  .delete(deleteProject);

module.exports = router;
