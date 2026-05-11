const mongoose = require('mongoose'); 

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  biologicalSex: { type: String, enum: ['Male', 'Female'], required: true },
age: { type: Number },
birthControl: { 
    type: String, 
    enum: ['ยาคุมแบบ 21 เม็ด', 'ยาคุมแบบ 28 เม็ด', 'ไม่ได้กินยาคุม'] 
}
  
});

module.exports = mongoose.model('User', userSchema); 