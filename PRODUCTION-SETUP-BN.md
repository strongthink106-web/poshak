# বস্ত্র ভাবনা (BOSTRO BHABNA) — Production setup (বাংলা)

এই ওয়েবসাইটের মূল ব্র্যান্ড **বস্ত্র ভাবনা (BOSTRO BHABNA)**। বিদ্যমান ডেটা অক্ষত রাখতে MongoDB database-এর অভ্যন্তরীণ নাম **বসরভবন** রাখা হয়েছে; এটি public brand name নয়। অর্ডার নিশ্চিত হলে প্রথমে MongoDB Atlas-এর `বসরভবন.orders` collection-এ সংরক্ষণ হয়। Google Sheets API পরে যোগ করা যাবে; credentials না থাকলে অর্ডার MongoDB-তেই থাকবে।

## Netlify Environment Variables

| Key | Value |
|---|---|
| `MONGODB_URI` | Atlas → Cluster0 → Connect → Drivers থেকে পাওয়া URI |
| `MONGODB_DB` | `বসরভবন` |
| `ADMIN_PASSWORD` | শক্তিশালী অ্যাডমিন পাসওয়ার্ড |
| `SESSION_SECRET` | কমপক্ষে ৩২ অক্ষরের random secret |

কোনো URI, password বা secret GitHub-এ commit করবেন না বা ChatGPT-তে পাঠাবেন না। Netlify Environment Variables-এ সরাসরি বসাবেন।

## MongoDB Atlas

- Cluster: `Cluster0`
- Database: `বসরভবন`
- Collection: `orders`
- Database User ও Network Access সঠিকভাবে configure করতে হবে।
- প্রথম order insert হওয়ার আগেই database ও collection তৈরি করে রাখা হয়েছে।

## অর্ডার ও কাস্টমার নোটিফিকেশন

1. কাস্টমার অর্ডার Confirm করলে সার্ভার পণ্য, সাইজ, রং ও স্টক যাচাই করে।
2. MongoDB-তে অর্ডার insert সফল হলেই অর্ডার গ্রহণ/Confirmed হয়।
3. কাস্টমার Confirmation Window-তে অর্ডার নম্বর ও পরবর্তী যোগাযোগের ব্যাখ্যা দেখতে পাবে।
4. OK চাপলে উইন্ডো বন্ধ হবে। সাইটের মেনু → “আমার অর্ডার কনফার্মেশন” থেকে আবার দেখা যাবে।
5. Admin → Orders থেকে ডেলিভারি স্ট্যাটাস বদলাতে পারবেন।
6. Admin অর্ডার কার্ডের WhatsApp মেসেজ লিংক দিয়ে প্রস্তুত বার্তা পাঠাতে এবং ফোন লিংক দিয়ে কল করতে পারবেন। এই মুহূর্তে মেসেজটি অ্যাডমিন নিজে WhatsApp-এ Send করবেন; স্বয়ংক্রিয় WhatsApp API notification পরে configure করতে হবে।

## Delivery status

- `confirmed` — অর্ডার গ্রহণ
- `processing` — প্রসেসিং
- `ready_for_delivery` — ডেলিভারির জন্য প্রস্তুত
- `out_for_delivery` — ডেলিভারির পথে
- `delivered` — ডেলিভারি সম্পন্ন
- `cancelled` — বাতিল

এগুলো Admin-নিয়ন্ত্রিত delivery tracking status; কোনো Mastermind Core approval/reject workflow নয়।

## Google Sheets

Google Sheets API এখন বাধ্যতামূলক নয়। পরবর্তীতে Service Account, Sheets API এবং spreadsheet permission configure করে sync সুবিধা চালু করা যাবে। MongoDB-ই অর্ডারের মূল সংরক্ষণস্থল থাকবে।

## Production verification

1. Netlify-তে `MONGODB_URI`, `MONGODB_DB=বসরভবন`, `ADMIN_PASSWORD`, `SESSION_SECRET` সেট করুন।
2. Preview-তে Admin → Integrations থেকে MongoDB Ping সফল দেখুন।
3. একটি পরীক্ষামূলক অর্ডার দিয়ে Confirmation Window, OK, এবং মেনু থেকে receipt আবার খোলা যাচাই করুন।
4. Admin → Orders-এ অর্ডার, গ্রাহকের তথ্য, WhatsApp/phone links ও delivery status update যাচাই করুন।
5. Google Sheets API পরে যোগ করুন; এর অনুপস্থিতি যেন order confirmation আটকায় না।

Mastermind Core আলাদা deployment। বস্ত্র ভাবনা storefront-এর order confirmation ও delivery tracking তার approval/reject system-এর ওপর নির্ভর করে না।
