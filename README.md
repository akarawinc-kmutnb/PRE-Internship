# ระบบบริหารจัดการการฝึกงาน (React + Vite)

ไฟล์ชุดเดียวกันรันได้ทั้งบน GitHub Pages และใน claude.ai artifact (ใน artifact ใช้ฐานข้อมูลกลางและที่เก็บไฟล์ของ claude.ai)

โครงสร้างแบบ Component ของเว็บแอประบบขอฝึกงาน 9 ขั้นตอน

## รันบน GitHub Pages
1. สร้าง repository ใหม่บน GitHub แล้วอัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ (รวมโฟลเดอร์ `.github`) ขึ้น branch `main`
   ```
   git init && git add . && git commit -m "Internship system"
   git branch -M main
   git remote add origin https://github.com/<ชื่อผู้ใช้>/<ชื่อ-repo>.git
   git push -u origin main
   ```
2. ไปที่ **Settings > Pages** ของ repository ตรง **Build and deployment > Source** เลือก **GitHub Actions**
3. ดูความคืบหน้าที่แท็บ **Actions** (workflow ชื่อ "Deploy to GitHub Pages") เมื่อเสร็จจะได้ลิงก์ `https://<ชื่อผู้ใช้>.github.io/<ชื่อ-repo>/`
4. ทุกครั้งที่ push ขึ้น `main` เว็บจะอัปเดตเองภายใน 1–2 นาที

### ข้อควรรู้เมื่อรันบน GitHub Pages
- GitHub Pages เป็นเว็บแบบ static ไม่มีฐานข้อมูลกลาง ระบบจึงเก็บข้อมูลใน **localStorage** และไฟล์แนบ (ใบตอบรับ ใบประเมิน) ใน **IndexedDB** ของเบราว์เซอร์แต่ละเครื่อง
- แต่ละคน แต่ละเครื่องจึงเห็นข้อมูลของตัวเองเท่านั้น เหมาะกับการสาธิตหรือใช้งานโดยเจ้าหน้าที่บนเครื่องเดียว
- สำรองหรือย้ายข้อมูลได้ที่ **ตั้งค่าภาควิชา > สำรองและย้ายข้อมูล** (ไฟล์ JSON รวมไฟล์แนบ)
- ถ้าต้องการให้หลายคนใช้ข้อมูลชุดเดียวกัน ต้องต่อฐานข้อมูลภายนอก เช่น Firebase หรือ Supabase โดยแก้เฉพาะ `src/store/DataContext.jsx` (ฟังก์ชัน `put`, `deleteReq`, `saveCfg`, `upload` และการอ่านข้อมูลใน `useEffect`)
- ลายเซ็นหัวหน้าภาคจะเก็บเป็นรูปในข้อมูลตั้งค่า และไฟล์ Word ดาวน์โหลดผ่านเบราว์เซอร์ตามปกติ

## คำสั่ง
- `npm install` ติดตั้งแพ็กเกจ
- `npm run dev` เปิดเครื่องพัฒนาที่ http://localhost:5173 (ข้อมูลเก็บในเบราว์เซอร์ เหมือนบน GitHub Pages)
- `npm run preview` ดูผลลัพธ์หลัง build
- `npm run build` สร้างไฟล์ใน `dist/` สำหรับอัปเดตเว็บแอป

## การล็อกอินด้วย Google
- คัดลอก `.env.example` เป็น `.env` แล้วกำหนด `VITE_GOOGLE_CLIENT_ID`
- ใน Google Cloud Console ให้สร้าง OAuth 2.0 Client ID ประเภท Web application
- เพิ่ม origin ของเว็บไซต์ เช่น `http://localhost:5173` สำหรับทดสอบ และ `https://<ชื่อผู้ใช้>.github.io` สำหรับ GitHub Pages
- หน้าเข้าสู่ระบบจะใช้ปุ่ม Google Sign-In และบันทึกชื่อกับอีเมลที่ Google ยืนยันแล้ว
- สำหรับระบบใช้งานจริงควรตรวจสอบ Google ID token ฝั่ง backend และควบคุมสิทธิ์ตามบทบาทบนเซิร์ฟเวอร์

## การล็อกอินด้วยอีเมล
- ระบบเปิดหน้าตรวจสอบอีเมลก่อนเข้าใช้งาน โดยผู้ใช้กรอกชื่อและอีเมลแล้วยืนยันด้วยรหัส OTP 6 หลัก
- บน GitHub Pages โหมดนี้เป็นโหมดสาธิต รหัส OTP แสดงบนหน้าเพื่อทดสอบ และยังไม่มีการส่งอีเมลจริง
- เพื่อใช้งานจริง ให้ต่อบริการส่งอีเมลและระบบยืนยันฝั่งเซิร์ฟเวอร์ เช่น Firebase Authentication, Supabase หรือ Auth0 ก่อนนำรหัส OTP จากบริการมายืนยันแทนโหมดสาธิต
- สถานะล็อกอินและข้อมูลผู้ใช้เก็บใน `localStorage` ของอุปกรณ์ปัจจุบัน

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
    localFiles.js        เก็บไฟล์แนบใน IndexedDB เมื่อรันนอก claude.ai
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
