const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const {
  getComments,
  addComment,
  deleteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');
const { handleValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(
    [
      body('title')
        .trim()
        .isLength({ min: 2, max: 140 })
        .withMessage('Task title must be between 2 and 140 characters'),
      body('project').notEmpty().withMessage('Project selection is required'),
      body('status')
        .optional()
        .isIn(['Todo', 'In Progress', 'Completed'])
        .withMessage('Status must be Todo, In Progress, or Completed'),
      body('priority')
        .optional()
        .isIn(['Low', 'Medium', 'High'])
        .withMessage('Priority must be Low, Medium, or High'),
      body('issueType')
        .optional()
        .isIn(['Task', 'Bug', 'Feature'])
        .withMessage('Issue type must be Task, Bug, or Feature'),
    ],
    handleValidation,
    createTask
  );

router
  .route('/:id')
  .get(getTaskById)
  .put(
    [
      body('title')
        .optional()
        .trim()
        .isLength({ min: 2, max: 140 })
        .withMessage('Task title must be between 2 and 140 characters'),
      body('status')
        .optional()
        .isIn(['Todo', 'In Progress', 'Completed'])
        .withMessage('Status must be Todo, In Progress, or Completed'),
      body('priority')
        .optional()
        .isIn(['Low', 'Medium', 'High'])
        .withMessage('Priority must be Low, Medium, or High'),
      body('issueType')
        .optional()
        .isIn(['Task', 'Bug', 'Feature'])
        .withMessage('Issue type must be Task, Bug, or Feature'),
    ],
    handleValidation,
    updateTask
  )
  .delete(deleteTask);

router
  .route('/:id/comments')
  .get(getComments)
  .post(
    [
      body('text')
        .trim()
        .isLength({ min: 1, max: 1000 })
        .withMessage('Comment text must be between 1 and 1000 characters'),
    ],
    handleValidation,
    addComment
  );

router.delete('/:taskId/comments/:commentId', deleteComment);

module.exports = router;
