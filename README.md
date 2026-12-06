# 🍱 MealPass – Online Lunch Coupon Generator

## 📌 About the Project

MealPass is a web-based campus dining application that simplifies lunch coupon generation and management. It allows students to generate digital meal coupons and helps administrators manage students and verify coupons.

The application provides separate dashboards for students and administrators.

## ✨ Features

### 👨‍🎓 Student Features
- Student registration and login.
- Generate digital lunch coupons.
- View previously generated coupons.
- View meal history.
- Manage student profile.
- QR-code-based coupon display.

### 👨‍💼 Admin Features
- Admin dashboard with statistics.
- View registered students.
- View meal and coupon records.
- Verify and redeem lunch coupons.
- Track active and expired coupons.
- View redemption reports.

## ⏳ Coupon Management
- Each coupon is valid for 4 hours.
- Students cannot generate another active coupon while their existing coupon is valid.
- Each coupon can be redeemed only once.
- Administrators can verify coupons using the coupon code or QR value.

## 🛠️ Technologies Used

| Part | Technology |
|---|---|
| Frontend | React.js, JavaScript |
| Styling | CSS |
| Frontend Tool | Vite |
| Backend | Python, Django |
| API | Django REST Framework |
| Authentication | JWT |
| Database | MySQL / SQLite |
| QR Code | qrcode.react |

## 📂 Project Structure

```text
MealPass-LunchCoupon-Generator/
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── backend
