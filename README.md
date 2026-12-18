# ระบบบริหารจัดการการฝึกงาน (React + Vite)

โครงสร้างแบบ Component ของเว็บแอประบบขอฝึกงาน 9 ขั้นตอน

## คำสั่ง
- `npm install` ติดตั้งแพ็กเกจ
- `npm run dev` เปิดเครื่องพัฒนา (ข้อมูลจะเก็บใน localStorage ของเบราว์เซอร์ เพราะไม่มีฐานข้อมูลของ claude.ai)
- `npm run build` สร้างไฟล์ใน `dist/` สำหรับอัปเดตเว็บแอป

## โครงสร้าง
```
src/
  main.jsx               จุดเริ่มต้น ผูก Provider และคืนค่าฟอร์มหลังหน้าอัปเดต
  App.jsx                เลือกหน้าตามบทบาท
  styles.css             สไตล์ทั้งหมด
  lib/
    constants.js         บทบาท สถานะ 9 ขั้นตอน คำถามประเมิน ค่าตั้งต้น
    utils.js             วันที่ภาษาไทย รหัสบริษัท เกรด ฯลฯ
    domain.js            กฎของกระบวนการ (ออกหนังสือ ลงนาม สถานะขั้นตอน คะแนน)
    letters.js           ร่างหนังสือราชการทุกฉบับ และไฟล์ Word
  store/
    DataContext.jsx      ข้อมูลกลาง (ฐานข้อมูล claude.ai หรือ localStorage) และอัปโหลดไฟล์
    UiContext.jsx        บทบาท ชื่อผู้ใช้ ตัวกรอง dialog ที่เปิด toast
    drafts.js            เก็บค่าที่กำลังกรอกในฟอร์ม
  components/
    ui.jsx               Badge, Btn, Modal, Field, FileField, Paper, InfoBox, StepBar, KpiCard ฯลฯ
    Layout.jsx           แถบสลับบทบาท ส่วนหัว Toast
    Icon.jsx             ไอคอน lucide ที่ใช้
  views/                 หน้าหลักของแต่ละบทบาท
    StaffView.jsx  HeadView.jsx  AdvisorView.jsx  StudentView.jsx  usePending.js
  dialogs/               หน้าต่างของแต่ละขั้นตอน
    RequestDialog.jsx        ขั้น 1 ยื่น/แก้คำร้อง
    IssueDialog.jsx          ขั้น 2, 4 ออกหนังสือพร้อมพรีวิว
    HeadSignDialog.jsx       ขั้น 2, 4 หัวหน้าภาคลงนาม
    UploadDialogs.jsx        ขั้น 3 ใบตอบรับ, ขั้น 9 ใบประเมินจากบริษัท
    AdvisorDialogs.jsx       ขั้น 7 นัดนิเทศ, ขั้น 8 ประเมินนิเทศ
    GradeDialog.jsx          ขั้น 9 สรุปเกรด
    OtherDialogs.jsx         สมุดบันทึก รายละเอียด ตั้งค่า ดูเอกสาร
    DialogHost.jsx           เลือก dialog ตามชนิด
```

## ข้อมูล
เก็บใน `requests/<id>`, `companies/<รหัสบริษัท>`, `config/main` รูปแบบเดียวกับเวอร์ชันไฟล์เดียว ห้ามเปลี่ยนชื่อสถานะใน `constants.js` เพราะบันทึกอยู่ในฐานข้อมูล
