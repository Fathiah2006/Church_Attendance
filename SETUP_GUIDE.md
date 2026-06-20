# Sunday Attendance App — Setup Guide

This app has three parts:
1. **The website** — members fill the form, admins view records
2. **Supabase** — handles admin email/password login
3. **Google Sheets** — stores the actual attendance data (your church owns this)

Follow these steps in order. It takes about 20–30 minutes the first time. None of these services cost money for a church-sized app.

---

## Step 1: Create the Google Sheet (the database)

1. Sign in to (or create) **the church's Google account**.
2. Go to [Google Sheets](https://sheets.google.com) and create a new blank sheet.
3. Rename it to something like **"Church Attendance 2026"**.
4. Rename the bottom tab (currently "Sheet1") to **`Attendance`** — exact spelling matters, including capital A.
5. Leave it otherwise empty — the app will add headers automatically.
6. Copy the **Sheet ID** from the URL. It's the long string between `/d/` and `/edit`:
   ```
   https://docs.google.com/spreadsheets/d/THIS_PART_IS_THE_SHEET_ID/edit
   ```
   Save this somewhere — you'll need it in Step 4.

---

## Step 2: Create a Google Service Account (lets the app write to the Sheet)

This is a "robot account" that only your app uses — it's how the website is allowed to write to your Sheet without you typing a Google password into it.

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and sign in with **the same church Google account**.
2. Create a new project (top-left dropdown → "New Project"). Name it e.g. "Church Attendance".
3. Once created and selected, go to **APIs & Services → Library**, search for **"Google Sheets API"**, and click **Enable**.
4. Go to **APIs & Services → Credentials**.
5. Click **Create Credentials → Service Account**.
   - Name it e.g. "attendance-app"
   - Click through the remaining steps with defaults, then **Done**.
6. Click on the service account you just created → go to the **Keys** tab → **Add Key → Create New Key → JSON**.
   - This downloads a `.json` file to your computer. **Keep this file safe and private** — it's like a password.
7. Open that downloaded JSON file in a text editor. You'll need two values from it in Step 4:
   - `client_email` (looks like `attendance-app@your-project.iam.gserviceaccount.com`)
   - `private_key` (a long block starting with `-----BEGIN PRIVATE KEY-----`)

### Share the Sheet with the service account
1. Go back to your Google Sheet.
2. Click **Share** (top right).
3. Paste in the `client_email` from the JSON file (the long `...iam.gserviceaccount.com` address).
4. Give it **Editor** access. Click Send/Share.

Without this step, the app can't write to your sheet.

---

## Step 3: Create a Supabase project (admin login)

1. Go to [supabase.com](https://supabase.com) and sign up (free tier is enough).
2. Click **New Project**.
   - Pick any name, e.g. "church-attendance"
   - Set a database password (save it somewhere safe, though you won't need it day-to-day)
   - Choose a region close to you
3. Once the project finishes setting up, go to **Project Settings → API**.
   - Copy the **Project URL** (looks like `https://xxxxx.supabase.co`)
   - Copy the **anon public** key (a long string)
   - Save both — you'll need them in Step 4.

### Create your admin accounts
1. In Supabase, go to **Authentication → Users**.
2. Click **Add User → Create New User**.
3. Enter the **email and password** for each admin (you, and anyone else who should see member info).
4. Repeat for each admin. You can add or remove admins here anytime — no code changes needed.
5. Under **Authentication → Providers**, make sure **Email** is enabled and that "Confirm email" is OFF (or confirm each user manually) so admins can log in immediately without an email confirmation step. This is under **Authentication → Settings**.

---

## Step 4: Deploy the website on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up (free tier is enough) — you can sign up with GitHub, Google, or email.
2. Unzip the project file I gave you (`church-attendance-app.zip`) on your computer.
3. **Option A (easiest — no GitHub needed):**
   - Install the Vercel CLI is not required; instead use **vercel.com/new** and choose "Deploy from your computer" if offered, or:
   - Push the unzipped `church-app` folder to a new GitHub repository (create a free GitHub account if needed, create a new repo, upload the files), then in Vercel choose **Add New → Project → Import** that GitHub repo.
4. When Vercel asks for **Environment Variables**, add all of these (from Steps 1–3):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | from Supabase Step 3 |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase Step 3 |
   | `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` from the JSON file |
   | `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | `private_key` from the JSON file (paste the whole thing, including `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----`) |
   | `GOOGLE_SHEET_ID` | from Google Sheets Step 1 |
   | `NEXT_PUBLIC_CHURCH_NAME` | Your church's name |
   | `NEXT_PUBLIC_LOGO_URL` | (leave blank for now — see below) |

5. Click **Deploy**. After a minute or two, Vercel gives you a live link like `https://church-attendance-yourname.vercel.app`.

That link is what you paste in your church group chat.
Admins go to the same link **+ `/admin`** (e.g. `https://church-attendance-yourname.vercel.app/admin`) and log in with the email/password you created in Step 3.

---

## Adding your logo later

Once you upload your logo to me, I'll either:
- Give you a direct image URL to paste into `NEXT_PUBLIC_LOGO_URL` in Vercel's settings, or
- Bake it directly into the project files and give you an updated zip.

Either way it's a small change — redeploying takes one click in Vercel after updating that setting.

---

## Day-to-day usage

- **Share this link** in your group: `https://your-app.vercel.app`
- **Admins** go to `https://your-app.vercel.app/admin` and sign in
- **Add a new admin** anytime: Supabase → Authentication → Users → Add User
- **Remove an admin**: Supabase → Authentication → Users → delete their account
- **See your raw data anytime**: open the Google Sheet directly — it's the real database, always up to date
- **Export to CSV**: the Export button in the admin dashboard

---

## If something breaks

The most common issues:
- **"Could not load records" in admin view** → usually means the Sheet isn't shared with the service account email (Step 2), or the Sheet ID/tab name is wrong.
- **Admin login fails** → double check the user exists in Supabase → Authentication → Users, and that "Confirm email" isn't blocking sign-in.
- **Members can't submit** → check Vercel's deployment logs (Vercel dashboard → your project → Deployments → click latest → Logs) for the specific error.

Feel free to come back here and paste any error message — I can help debug it.
