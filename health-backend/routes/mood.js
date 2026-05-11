const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const MoodLog = require('../models/MoodLog');

router.get('/', verifyToken, async (req, res) => {
  try {
    const moods = await MoodLog.find({ userId: req.user._id }).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, moods });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'โหลดข้อมูลอารมณ์ไม่สำเร็จ', error: error.message });
  }
});

router.get('/latest', verifyToken, async (req, res) => {
  try {
    const latestMood = await MoodLog.findOne({ userId: req.user._id }).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, mood: latestMood || null });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'โหลดอารมณ์ล่าสุดไม่สำเร็จ', error: error.message });
  }
});

router.post('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const { moodKey, moodLabel, note = '', color = '', date } = req.body;

    if (!moodKey || !moodLabel || !date) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกข้อมูลอารมณ์ให้ครบ',
      });
    }

    const payload = {
      userId,
      moodKey,
      moodLabel,
      note,
      color,
      date,
      recordedAt: new Date(`${date}T00:00:00`),
    };

    const mood = await MoodLog.findOneAndUpdate(
      { userId, date },
      payload,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: 'บันทึกอารมณ์สำเร็จ',
      mood,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'บันทึกอารมณ์ไม่สำเร็จ', error: error.message });
  }
});

router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { moodKey, moodLabel, note = '', color = '' } = req.body;

    const updatedMood = await MoodLog.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { moodKey, moodLabel, note, color },
      { new: true }
    );

    if (!updatedMood) {
      return res.status(404).json({ success: false, message: 'ไม่พบรายการอารมณ์นี้' });
    }

    return res.status(200).json({ success: true, message: 'แก้ไขอารมณ์สำเร็จ', mood: updatedMood });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'แก้ไขอารมณ์ไม่สำเร็จ', error: error.message });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const deletedMood = await MoodLog.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!deletedMood) {
      return res.status(404).json({ success: false, message: 'ไม่พบรายการอารมณ์นี้' });
    }

    return res.status(200).json({ success: true, message: 'ลบอารมณ์สำเร็จ' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'ลบอารมณ์ไม่สำเร็จ', error: error.message });
  }
});

module.exports = router;
