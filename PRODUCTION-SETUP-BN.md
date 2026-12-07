# Poshak — Netlify production setup (বাংলা)

এই ওয়েবসাইটে অর্ডার নিশ্চিত হলে প্রথমে MongoDB Atlas-এ স্থায়ীভাবে সংরক্ষণ হয়। এরপর Google Sheets-এ কপি পাঠানো হয়। Sheets সাময়িকভাবে বন্ধ থাকলে অর্ডার MongoDB-তে confirmed অবস্থায় থাকবে এবং অ্যাডমিন অর্ডার প্যানেল খুললে Pending sync আবার চেষ্টা হবে।

## Netlify Environment Variables

Netlify → Site configuration → Environment variables-এ নিচের ভেরিয়েবলগুলো যোগ করুন। সবগুলো Functions/Runtime-এ উপলভ্য রাখুন।

| Key | Value |
|---|---|
| \`MONGODB_URI\` | Atlas → Cluster0 → Connect → Drivers থেকে পাওয়া URI; নিজের Database User credentials বসাবেন |
| \`MONGODB_DB\` | \`poshak_store\` |
| \`GOOGLE_CLIENT_EMAIL\` | Google Cloud Service Account-এর email |
| \`GOOGLE_PRIVATE_KEY\` | Service Account JSON-এর \`private_key\` সম্পূর্ণ value |
| \`GOOGLE_SHEET_ID\` | Google Spreadsheet URL-এর \`/d/\` ও পরের \`/edit\`-এর মাঝের ID |
| \`GOOGLE_SHEET_TAB\` | \`Orders\` |
| \`ADMIN_PASSWORD\` | অন্তত ১০ অক্ষরের শক্তিশালী অ্যাডমিন পাসওয়ার্ড |
| \`SESSION_SECRET\` | কমপক্ষে ৩২ অক্ষরের random secret |

**গুরুত্বপূর্ণ:** কোনো URI, private key, password বা secret GitHub-এ commit করবেন না এবং ChatGPT-তে পাঠাবেন না। Netlify-তেই secret values দিন।

## MongoDB Atlas প্রস্তুতি

1. Atlas-এর Cluster0 → Database Access-এ একটি Database User তৈরি/নিশ্চিত করুন।
2. Network Access-এ Netlify Functions-এর outbound access-এর জন্য প্রয়োজনীয় access policy দিন।
3. \`MONGODB_URI\`-তে ওই user-এর credentials বসান। \`MONGODB_DB=poshak_store\` রাখুন।
4. প্রথম সফল অর্ডার insert হলে \`poshak_store\` database এবং \`orders\` collection স্বয়ংক্রিয়ভাবে তৈরি হবে।

## Google Sheets প্রস্তুতি

1. Google Cloud Console-এ project তৈরি/নির্বাচন করে Google Sheets API enable করুন।
2. Service Account তৈরি করে JSON key তৈরি করুন; শুধু \`client_email\` এবং \`private_key\` Netlify variables-এ ব্যবহার করুন।
3. একটি Google Spreadsheet তৈরি করে \`Orders\` নামে tab রাখুন।
4. Spreadsheet-টি Service Account email-এ **Editor** permission দিয়ে Share করুন।
5. প্রথম সফল sync-এ প্রয়োজন হলে header row স্বয়ংক্রিয়ভাবে তৈরি হবে।

## অর্ডার প্রবাহ

- গ্রাহক Order Confirm চাপলে সার্ভার পণ্য/সাইজ/রং/স্টক যাচাই করে।
- MongoDB-তে \`status: confirmed\` সহ অর্ডার insert সফল হলেই গ্রাহককে confirmation দেখানো হয়।
- তারপর Google Sheets-এ append চেষ্টা হয়।
- Sheets ব্যর্থ হলে \`sheetSync.status: pending\` এবং error MongoDB-তে থাকে; অর্ডার বাতিল হয় না।
- Admin → Orders খুললে pending sync স্বয়ংক্রিয়ভাবে retry হয়; “সব Pending অর্ডার আবার Sync করুন” দিয়েও retry করা যায়।
- Google Sheets-এ Order ID মিলিয়ে duplicate row এড়ানোর check আছে।
- Admin → Integrations-এ MongoDB ping এবং Google Sheets API read test-এর ফল দেখা যায়।

## Production test checklist

1. Deploy-এর আগে সব Environment Variable যোগ করুন।
2. নতুন deploy দিন।
3. Admin login করে Integrations খুলুন—MongoDB Ping এবং Google Sheets API test দুটোই সফল হতে হবে।
4. একটি test order দিন; confirmation page থেকে Order ID নিন।
5. MongoDB-এর \`poshak_store.orders\` এবং Google Sheets-এর \`Orders\` tab—দুই জায়গায় একই Order ID যাচাই করুন।
6. outage fallback যাচাই staging/preview-তে করুন; production-এ ইচ্ছাকৃতভাবে Sheets বন্ধ করে test order দেবেন না।

## Mastermind Core বিচ্ছিন্নতা

Poshak storefront-এর order endpoint-এ Mastermind Core/AI approval dependency নেই। অর্ডার সরাসরি confirmed হয়; approval/reject workflow ছাড়াই MongoDB ও Sheets sync চলে। Mastermind Core আলাদা deployment ও আলাদা integration হিসেবে থাকবে।
