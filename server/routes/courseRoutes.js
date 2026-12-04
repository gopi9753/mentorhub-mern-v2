import express from 'express';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/courses
router.get('/', protect, async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const courses = await Course.find(filter).sort({ createdAt: -1 }).lean();
    const lessons = await Lesson.find().sort({ moduleOrder: 1 }).lean();
    const assignments = await Assignment.find().sort({ createdAt: -1 }).lean();
    const enrollments = await Enrollment.find({ studentId: req.user.id }).lean();

    const enriched = courses.map((c) => {
      const courseLessons = lessons.filter((l) => String(l.courseId) === String(c._id));
      const courseAssignments = assignments.filter((a) => String(a.courseId) === String(c._id));
      const enrollment = enrollments.find((e) => String(e.courseId) === String(c._id));
      return {
        ...c,
        lessons: courseLessons,
        assignments: courseAssignments,
        enrolled: Boolean(enrollment),
        enrollment: enrollment || null
      };
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/courses (Mentor / Admin only)
router.post('/', protect, authorizeRoles('mentor', 'admin'), async (req, res) => {
  try {
    const { title, category, level, description, durationHours, initialLesson } = req.body;
    const course = await Course.create({
      title,
      category: category || 'Full-Stack',
      level: level || 'Intermediate',
      description,
      durationHours: durationHours || 10,
      mentorId: req.user.id,
      mentorName: req.user.name
    });

    if (initialLesson?.title) {
      await Lesson.create({
        courseId: course._id,
        title: initialLesson.title,
        moduleOrder: 1,
        duration: initialLesson.duration || '15 mins',
        codeSnippet: initialLesson.codeSnippet || '',
        keyTakeaway: initialLesson.keyTakeaway || 'Master core full-stack architecture.'
      });
    }

    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/courses/:id (Mentor / Admin only)
router.put('/:id', protect, authorizeRoles('mentor', 'admin'), async (req, res) => {
  try {
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Course not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/courses/:id (Mentor / Admin only)
router.delete('/:id', protect, authorizeRoles('mentor', 'admin'), async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    await Lesson.deleteMany({ courseId: req.params.id });
    await Enrollment.deleteMany({ courseId: req.params.id });
    res.json({ message: 'Course and linked lessons deleted', id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST /api/courses/:id/lessons (Add lesson to course - Mentor / Admin only)
router.post('/:id/lessons', protect, authorizeRoles('mentor', 'admin'), async (req, res) => {
  try {
    const count = await Lesson.countDocuments({ courseId: req.params.id });
    const lesson = await Lesson.create({
      courseId: req.params.id,
      title: req.body.title,
      moduleOrder: count + 1,
      duration: req.body.duration || '15 mins',
      codeSnippet: req.body.codeSnippet || '',
      keyTakeaway: req.body.keyTakeaway || 'Key engineering concept'
    });
    res.status(201).json(lesson);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST /api/courses/:id/enroll (Student enroll in course)
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const existing = await Enrollment.findOne({ studentId: req.user.id, courseId: req.params.id });
    if (existing) return res.json(existing);
    const enrollment = await Enrollment.create({
      studentId: req.user.id,
      courseId: req.params.id,
      progressPercent: 15
    });
    res.status(201).json(enrollment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST /api/courses/:courseId/lessons/:lessonId/toggle (Update student lesson progress)
router.post('/:courseId/lessons/:lessonId/toggle', protect, async (req, res) => {
  try {
    let enrollment = await Enrollment.findOne({ studentId: req.user.id, courseId: req.params.courseId });
    if (!enrollment) {
      enrollment = await Enrollment.create({ studentId: req.user.id, courseId: req.params.courseId });
    }
    const lessonIdStr = String(req.params.lessonId);
    const exists = enrollment.completedLessonIds.some((id) => String(id) === lessonIdStr);
    if (exists) {
      enrollment.completedLessonIds = enrollment.completedLessonIds.filter((id) => String(id) !== lessonIdStr);
    } else {
      enrollment.completedLessonIds.push(req.params.lessonId);
    }
    const totalLessons = await Lesson.countDocuments({ courseId: req.params.courseId });
    enrollment.progressPercent = totalLessons
      ? Math.round((enrollment.completedLessonIds.length / totalLessons) * 100)
      : 0;
    enrollment.status = enrollment.progressPercent === 100 ? 'Completed' : 'Active';
    await enrollment.save();
    res.json(enrollment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
