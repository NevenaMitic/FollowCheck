<div align="center">

# 📲 FollowCheck

**Find out who doesn't follow you back, using only your exported Instagram data.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-instafollowcheck.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://instafollowcheck.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

</div>

---

## 📖 Overview

**FollowCheck** is a web app that analyzes your Instagram follow relationships using the official Instagram data export.

Upload the ZIP file and see which accounts don't follow you back, which followers you don't follow back, and who your mutual followers are. Everything is processed in your browser.

> Independent project. Not affiliated with or endorsed by Instagram or Meta.

## 📸 Screenshots

<div align="center">

<img width="900" alt="FollowCheck home page" src="https://github.com/user-attachments/assets/d20d7ec6-7b67-49d5-88b8-700cba42d5e1" />

<br/><br/>

<img width="900" alt="FollowCheck results view" src="https://github.com/user-attachments/assets/df22ae41-210e-4da9-b145-c250f9f3a193" />

<br/><br/>

<img width="900" alt="FollowCheck overview" src="https://github.com/user-attachments/assets/b37ac010-b3b9-4d5f-8e17-00167aba6ab1" />

</div>

## ✨ Features

- 📤 Upload the Instagram export ZIP as-is (no unzipping), HTML or JSON format
- 🚫 See who doesn't follow you back
- 👀 See followers you don't follow back
- 🤝 See mutual followers
- 🔎 Search by username and sort by date or alphabetically
- ✅ Mark profiles as done, keep or unavailable while you review the list
- 🧭 Step-by-step guide with screenshots for requesting your export
- 🌍 Serbian and English, with light and dark themes
- 📱 Responsive design
- 🔑 No Instagram login or password required

## 🚀 How to use

1. In Instagram, go to **Accounts Center → Your information and permissions → Export your information**.
2. Choose **Export to device**, select only **Followers and following**, set the date range to **All time**, and the format to **HTML** (JSON works too).
3. When Instagram emails you, download the ZIP file. Don't unzip it.
4. Open [FollowCheck](https://instafollowcheck.vercel.app), upload the ZIP, and explore your results.

The in-app guide walks you through each step with screenshots.

## 🔐 Privacy

- No Instagram login, username, or password is ever requested.
- Your ZIP file is read and analyzed **in your browser**. It is never uploaded to a server.
- Nothing is saved. Your review marks (done / keep / unavailable) live in memory only and disappear when you refresh the page or start a new analysis.
- The only data collected is anonymous, cookieless page-view analytics (Vercel Web Analytics).

The source code is public, so you can verify all of this yourself: see [`instagram-parser.ts`](lib/instagram-parser.ts).

## 💡 Good to know

- Instagram exports can include deactivated, deleted, or unavailable accounts, so the numbers here may differ slightly from the ones shown in the app.
- Exports go out of date quickly. For a fresh analysis, request a new export.

## 🛠️ Tech stack

| Technology | Purpose |
|------------|---------|
| **Next.js** | Framework and routing |
| **React** | UI components |
| **TypeScript** | Type-safe development |
| **Tailwind CSS** | Styling and responsive design |
| **JSZip** | Reading the export ZIP in the browser |
| **Vercel Web Analytics** | Anonymous page-view stats |

## 💻 Run locally

```bash
git clone https://github.com/NevenaMitic/FollowCheck.git
cd FollowCheck
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## 🎯 About the project

I built this project to practice data parsing, client-side file handling, internationalization, and accessible UI with modern web technologies.

The goal was a simple tool that helps people understand their Instagram follow relationships without handing over access to their account.

## 📄 License

All rights reserved. The source code is public so you can verify how your data is handled, but it may not be copied, modified, or redistributed without permission. See [LICENSE](LICENSE).

## 👩‍💻 Author

**Nevena Mitić**

🌐 [Portfolio](https://nevena-portfolio.vercel.app)

---

<div align="center">

⭐ If you like this project, consider giving it a star!

</div>