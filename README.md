# 🍲 Food Order — Firebase Demo (ลูกค้า + ครัว)

ระบบสั่งอาหารแบบหน้าเว็บลูกค้าและหน้าเว็บครัว เชื่อม **Firebase Realtime Database** ทำงานได้บน **GitHub Pages**

## โครงสร้าง
- `index.html` — ลูกค้า: ใส่เลขโต๊ะ, เลือกอาหาร, ส่งเข้าครัว
- `kitchen.html` — ครัว: เห็นออเดอร์เรียลไทม์ พร้อมเลขโต๊ะและยอดรวมต่อรายการ
- `style.css` — สไตล์
- `script.js` — ลอจิกของลูกค้า/ครัว
- `firebase.js` — ใส่ config โปรเจกต์ Firebase ของคุณ

## วิธีตั้งค่า Firebase
1) เข้า https://console.firebase.google.com > สร้างโปรเจกต์
2) เพิ่ม **Realtime Database** (แนะนำ Region: asia-southeast1)
3) (เริ่มต้น) ตั้งกฎเป็น Test mode เพื่อทดสอบ:
```
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
> เสร็จงานควรเปลี่ยนเป็นกฎที่ปลอดภัยขึ้น

4) ไปที่ Project settings > Your apps (เลือก Web) > คัดลอกค่าคอนฟิก แล้วแทนที่ในไฟล์ `firebase.js`

## วิธีดีพลอยบน GitHub Pages
1) สร้างรีโปใหม่ > อัปโหลดไฟล์ทั้งหมด
2) Settings > Pages > Branch: `main`, Folder: `/ (root)`
3) หน้าใช้งาน:
   - ลูกค้า: `https://USERNAME.github.io/REPO/index.html`
   - ครัว:   `https://USERNAME.github.io/REPO/kitchen.html`

## หมายเหตุ
- โค้ดนี้เป็นเดโมเพื่อเริ่มต้นเร็ว ใช้โครงสร้างออเดอร์:
```
orders/{pushId} = {
  table: 1,
  items: [{id, name, price, qty}],
  createdAt: 1730000000000
}
```
- ถ้าจะใช้งานจริง ควรเพิ่มสถานะออเดอร์ (รับ, กำลังทำ, เสิร์ฟ), ระบบล็อกอิน, และกฎความปลอดภัยของ DB
