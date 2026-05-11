import React, { useState, useEffect } from 'react';


function PeriodTracker() {
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('user'); 
    return savedUser ? JSON.parse(savedUser) : null; 
  });


  const [config, setConfig] = useState({
    age: "",
    lastDate: "",
    duration: 5, 
    birthControl: "none",
    pillCount: 0
  });

useEffect(() => {
  if (currentUser?._id) {
    const savedConfig = localStorage.getItem(`period_config_${currentUser._id}`);
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
      setIsSetupComplete(true);
    } else {
      setIsSetupComplete(false); 
    }
  }
}, [currentUser]);

const handleSaveSetup = (e) => {
  e.preventDefault();
  
if (currentUser?._id) {
    localStorage.setItem(`period_config_${currentUser._id}`, JSON.stringify(config));
    setIsSetupComplete(true);
  }
};

const handleSaveLog = async () => {
    if (!selectedMood) return alert("กรุณาเลือกอารมณ์ก่อนบันทึกค่ะ");
    if (!config.lastDate) return alert("กรุณาตั้งค่าวันแรกของเมนส์ล่าสุดก่อนค่ะ");
const logData = {
        userId: currentUser._id,
        userName: currentUser.name, // ✨ ส่งชื่อจาก currentUser ไปด้วย
        lastDate: config.lastDate,
        duration: config.duration,
        mood: selectedMood,
        pillCount: config.pillCount
    };

try {
      const response = await fetch('http://localhost:5000/api/period/save-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData)
      });
      
      const result = await response.json();
      if (result.success || response.ok) {
        alert("✨ บันทึกข้อมูลสำเร็จ!");
        setSelectedMood(null); // ล้างค่าหลังบันทึก
      } else {
        alert(" บันทึกไม่สำเร็จ: " + (result.message || "Unknown Error"));
      }
    } catch (error) {
        alert("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
    }
};

  // --- 1. ตรวจสอบเพศ (ต้องเช็คก่อน Return Component อื่นๆ) ---
  if (currentUser?.biologicalSex === 'Male') {
    return (
      <div className="max-w-xl mx-auto mt-20 p-12 bg-white rounded-[3.5rem] shadow-xl text-center border border-gray-100 font-sans">
        <div className="text-7xl mb-6">🔒</div>
        <h2 className="text-2xl font-black text-gray-800 mb-4">ฟีเจอร์จำกัดการเข้าถึง</h2>
        <p className="text-gray-400 font-medium">ขออภัยครับ ระบบติดตามรอบเดือนออกแบบมาเพื่อผู้ใช้งานเพศหญิงเท่านั้น</p>
        <button className="mt-8 text-[#219B72] font-black uppercase text-xs tracking-widest">กลับหน้าหลัก</button>
      </div>
    );
  }

  const getCycleByAge = (age) => {
    const a = parseInt(age);
    if (a < 21) return 33;
    if (a >= 40) return 26;
    return 28;
  };

  const currentCycle = getCycleByAge(config.age);

  const getNextPeriodStartDate = () => {
    if (!config.lastDate) return null;
    const date = new Date(config.lastDate);
    date.setDate(date.getDate() + currentCycle);
    return date;
  };

  const nextStartDate = getNextPeriodStartDate();

  // --- ส่วนหน้าตั้งค่า ---
  if (!isSetupComplete) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] animate-in fade-in zoom-in duration-500 font-sans">
        <div className="max-w-xl w-full bg-white p-10 rounded-[3rem] shadow-2xl border border-gray-50">
          <h2 className="text-2xl font-black text-gray-900 mb-8 text-center">ตั้งค่าข้อมูลสุขภาพ ✨</h2>
          <form onSubmit={handleSaveSetup} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase">อายุ (ปี)</label>
                <input type="number" className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold"
                  value={config.age} onChange={(e) => setConfig({...config, age: e.target.value})} />
              </div>
              <div>
                <label className="block text-[10px] font-black text-[#219B72] mb-2 uppercase">วันแรกของเมนส์ล่าสุด</label>
                <input type="date" className="w-full p-4 bg-gray-50 rounded-2xl border-none font-bold text-sm" 
                  value={config.lastDate} onChange={(e) => setConfig({...config, lastDate: e.target.value})} />
              </div>
            </div>
            
            <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 space-y-4">
              <label className="block text-[10px] font-black text-blue-500 uppercase tracking-widest">การคุมกำเนิด</label>
              <select className="w-full p-4 bg-white rounded-2xl border-none font-bold text-sm"
                value={config.birthControl} onChange={(e) => setConfig({...config, birthControl: e.target.value})}>
                <option value="none">ไม่ได้กินยาคุม</option>
                <option value="21-pills">ยาคุมแบบ 21 เม็ด</option>
                <option value="28-pills">ยาคุมแบบ 28 เม็ด</option>
              </select>
              <div>
                <label className="block text-[10px] font-black text-gray-400 mb-2">วันนี้เป็นเม็ดที่เท่าไหร่?</label>
                <input type="number" className="w-full p-4 bg-white rounded-2xl border-none font-bold"
                  value={config.pillCount} onChange={(e) => setConfig({...config, pillCount: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="w-full bg-[#219B72] text-white py-5 rounded-[2rem] font-black shadow-lg hover:bg-[#1a7d5c] transition-all">
              บันทึกและเริ่มใช้งาน 🚀
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- ส่วนหน้าแสดงผล ---
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in slide-in-from-bottom-4 duration-700 font-sans">
      <div className="bg-[#219B72] p-10 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
          <div>
            <p className="text-white/70 text-[10px] font-black uppercase tracking-[0.2em] mb-2">คาดการณ์ประจำเดือนรอบถัดไป</p>
            <h2 className="text-6xl font-black">
              {nextStartDate ? nextStartDate.toLocaleDateString('th-TH', { day: 'numeric', month: 'long' }) : "-"}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
               <Badge label={`📅 มาประมาณ ${config.duration} วัน`} />
               <Badge label={`💊 ยาคุมเม็ดที่: ${config.pillCount}`} color="bg-blue-400" />
            </div>
          </div>
          <button onClick={() => setIsSetupComplete(false)} className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black uppercase border border-white/20">
              แก้ไขข้อมูล
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100">
           <h3 className="font-black text-gray-800 mb-6">ปฏิทินรอบเดือน</h3>
           <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-black text-gray-400 mb-4">
              {['S','M','T','W','T','F','S'].map(d => <div key={d}>{d}</div>)}
           </div>
           <div className="grid grid-cols-7 gap-2">
              {[...Array(31)].map((_, i) => {
                const day = i + 1;
                const isToday = day === new Date().getDate();
                
                let isPeriodDay = false;
                if (nextStartDate) {
                  const start = nextStartDate.getDate();
                  const end = start + (parseInt(config.duration) - 1);
                  if (day >= start && day <= end && new Date().getMonth() === nextStartDate.getMonth()) {
                    isPeriodDay = true;
                  }
                }

                return (
                  <div key={i} className={`h-12 flex items-center justify-center rounded-2xl text-sm font-black transition-all
                    ${isToday ? 'border-2 border-[#219B72] text-[#219B72]' : ''}
                    ${isPeriodDay ? 'bg-red-500 text-white shadow-lg scale-105' : 'bg-gray-50 text-gray-400'}
                  `}>
                    {day}
                  </div>
                );
              })}
           </div>
        </div>

        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-gray-100 space-y-6">
           <h3 className="font-black text-gray-800 text-center">บันทึกวันนี้</h3>
           <div className="flex justify-around bg-gray-50 p-4 rounded-3xl">
              {['😊', '😡', '😢', '😴'].map(e => (
                <button key={e} onClick={() => setSelectedMood(e)} className={`text-3xl transition-all ${selectedMood === e ? 'scale-125' : 'grayscale opacity-30'}`}>{e}</button>
              ))}
           </div>
           <div className="bg-[#f0f9f6] p-5 rounded-3xl">
              <p className="text-[10px] font-black text-[#219B72] uppercase mb-1">Health Tip</p>
              <p className="text-[11px] font-bold text-gray-600 leading-relaxed">
                การปวดประจำเดือนเกิดจากมดลูกบีบตัวเพื่อไล่เลือดออก หากปวดมากควรพักผ่อนหรือทานยาบรรเทา
              </p>
           </div>
           {/* เพิ่ม onClick เข้าไปเพื่อให้กดบันทึกได้จริง */}
           <button 
             onClick={handleSaveLog} 
             className="w-full bg-[#219B72] text-white py-5 rounded-3xl font-black text-sm shadow-lg hover:shadow-xl transition-all"
           >
             บันทึกข้อมูล
           </button>
        </div>
      </div>
    </div>
  );
}

function Badge({ label, color = "bg-white/20" }) {
  return <span className={`${color} px-4 py-1.5 rounded-full text-[10px] font-bold border border-white/10 inline-block`}>{label}</span>;
}

export default PeriodTracker;