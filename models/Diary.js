const mongoose = require('mongoose');

const diarySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '제목을 입력해 주세요.'],
      trim: true,
      maxlength: 100,
    },
    content: {
      type: String,
      required: [true, '내용을 입력해 주세요.'],
      trim: true,
    },
    mood: {
      type: String,
      enum: ['😊 좋음', '😌 평온', '😔 우울', '😤 화남', '🤩 설렘'],
      default: '😌 평온',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Diary || mongoose.model('Diary', diarySchema);