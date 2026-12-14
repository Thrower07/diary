require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Diary = require('../models/Diary');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI 환경변수가 설정되지 않았습니다.');
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false })
      .then((m) => m);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: 'DB 연결 실패', error: err.message });
  }
});

app.get('/api/diaries', async (req, res) => {
  try {
    const diaries = await Diary.find().sort({ createdAt: -1 });
    res.json(diaries);
  } catch (err) {
    res.status(500).json({ message: '목록 조회 실패', error: err.message });
  }
});

app.post('/api/diaries', async (req, res) => {
  try {
    const { title, content, mood } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: '제목과 내용을 모두 입력해 주세요.' });
    }
    const diary = await Diary.create({ title, content, mood });
    res.status(201).json(diary);
  } catch (err) {
    res.status(400).json({ message: '일기 저장 실패', error: err.message });
  }
});

app.put('/api/diaries/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: '잘못된 일기 ID입니다.' });
    }

    const { title, content, mood } = req.body;
    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: '제목과 내용을 모두 입력해 주세요.' });
    }

    const updated = await Diary.findByIdAndUpdate(
      id,
      { title, content, mood },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: '일기 수정 실패', error: err.message });
  }
});

app.delete('/api/diaries/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: '잘못된 일기 ID입니다.' });
    }

    const deleted = await Diary.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    }
    res.json({ message: '삭제되었습니다.', id });
  } catch (err) {
    res.status(500).json({ message: '일기 삭제 실패', error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(Server running on http://localhost:);
  });
}

module.exports = app;