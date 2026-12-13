# Free Hosting & Google AdSense Setup Guide (Beginner Friendly)

આ ગાઇડ તમને આ વેબસાઇટ **૧૦૦% ફ્રીમાં** લાઇવ કરવા અને **Google AdSense** થી કમાણી શરૂ કરવા માટે મદદ કરશે.

---

## Step 1: તમારા કમ્પ્યુટર પર લોકલ ટેસ્ટ કરો (Instant Local Preview)

1. ટર્મિનલ (PowerShell) માં પ્રોજેક્ટ ફોલ્ડર ખોલો:
   ```powershell
   cd c:\Users\ADMIN\Downloads\daily-herald-news
   npm run dev
   ```
2. બ્રાઉઝરમાં ખોલો:
   - **લાઇવ વેબસાઇટ:** `http://localhost:3000`
   - **આર્ટિકલ લખવા માટે (Writer Studio):** `http://localhost:3000/admin`
   - **લોકલ ડેમો પાસવર્ડ:** `admin123` (લાઇવ કરતા પહેલા `.env.local` માં બદલી નાખજો).

---

## Step 2: ફ્રી Cloud Database બનાવો (Supabase — $0 / Free Tier)

વેબસાઇટ ઇન્ટરનેટ પર લાઇવ થયા પછી તમે જે નવા આર્ટિકલ્સ લખો તે હંમેશા સેવ રહે તે માટે **Supabase** નું ફ્રી એકાઉન્ટ વાપરો:

1. [supabase.com](https://supabase.com) પર જઈને ફ્રી એકાઉન્ટ બનાવો અને **New Project** ક્રિએટ કરો.
2. ડાબી બાજુ **SQL Editor** ખોલો → આ પ્રોજેક્ટની ફાઇલ `supabase/schema.sql` નો બધો કોડ કોપી કરીને પેસ્ટ કરો → **Run** દબાવો.
3. **Project Settings → API** માંથી નીચેની ૩ વિગતો કોપી કરો:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public` key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `service_role` key (`SUPABASE_SERVICE_ROLE_KEY`)

---

## Step 3: ફ્રી હોસ્ટિંગ કરો (Vercel — $0 / Hobby Plan)

1. આ `daily-herald-news` ફોલ્ડરને તમારા **GitHub** એકાઉન્ટ પર અપલોડ (Push) કરો.
2. [vercel.com](https://vercel.com) પર GitHub થી સાઇન-ઇન કરો → **Add New Project** → તમારી GitHub repo સિલેક્ટ કરો.
3. **Environment Variables** માં નીચેના નામ અને વેલ્યુ ઉમેરો:
   - `NEXT_PUBLIC_SITE_URL` = તમારી Vercel સાઇટનું URL (દા.ત. `https://mydailyherald.vercel.app`)
   - `ADMIN_PASSWORD` = તમારો મજબૂત પાસવર્ડ
   - `AUTH_SECRET` = કોઈ પણ લાંબો રેન્ડમ ટેક્સ્ટ (32+ અક્ષરો)
   - `NEXT_PUBLIC_SUPABASE_URL` = (Step 2 માંથી)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (Step 2 માંથી)
   - `SUPABASE_SERVICE_ROLE_KEY` = (Step 2 માંથી)
4. **Deploy** પર ક્લિક કરો — ૨ મિનિટમાં તમારી વેબસાઇટ લાઇવ થઈ જશે!

---

## Step 4: Google AdSense લગાવો અને કમાણી શરૂ કરો

1. વેબસાઇટ પર ઓછામાં ઓછા **15–20 ઓરિજિનલ અને ઉપયોગી આર્ટિકલ્સ** પબ્લિશ કરો (English, ગુજરાતી કે હિન્દીમાં).
2. [adsense.google.com](https://www.google.com/adsense) પર સાઇન-અપ કરીને તમારી વેબસાઇટનું URL સબમિટ કરો.
3. Google તમને એક **Publisher ID** (`ca-pub-XXXXXXXXXXXXXXXX`) અને `ads.txt` લાઇન આપશે.
4. તમારી વેબસાઇટના `/admin` → **AdSense & Site Settings** ટૅબમાં જઈને:
   - તમારો `ca-pub-...` ID નાખો,
   - Ad Slot IDs નાખો,
   - `ads.txt` ટેક્સ્ટ અપડેટ કરો (`/ads.txt` ઓટોમેટિક અપડેટ થઈ જશે),
   - **Save Settings** દબાવો!
5. Google AdSense અપ્રૂવ થતાની સાથે જ બધી જગ્યાએ (Top Banner, Sidebar, In-Feed, In-Article) રિયલ એડ્સ દેખાવા લાગશે.

---

## Step 5: વેબસાઇટ પર કોણ આવ્યું અને કેટલા લોકો આવ્યા તે કેવી રીતે જોવું?

1. **બિલ્ટ-ઇન Visitors & Analytics ડેશબોર્ડ (`/admin` → `Visitors & Analytics` ટૅબ):**
   - તમારી વેબસાઇટમાં પહેલેથી જ બિલ્ટ-ઇન વિઝિટર ટ્રેકિંગ છે — કેટલા લોકો આવ્યા, આજે કેટલા વ્યૂઝ થયા, કયા આર્ટિકલ સૌથી વધુ વંચાયા, કયા દેશ/શહેરમાંથી આવ્યા, Mobile કે Desktop પરથી વાંચ્યું, અને Google / WhatsApp / Direct ક્યાંથી આવ્યા તે બધું અહીં દેખાશે.
2. **Google Analytics 4 (100% ફ્રી — વિગતવાર ટ્રાફિક માટે):**
   - [analytics.google.com](https://analytics.google.com) પર ફ્રી એકાઉન્ટ બનાવીને `G-XXXXXXXXXX` ID કોપી કરો અને `/admin` → **AdSense & Site Settings** માં પેસ્ટ કરો.
3. **Google AdSense ડેશબોર્ડ:** કઈ એડ પર કેટલા ક્લિક્સ થયા અને કેટલી કમાણી (₹ / $) થઈ તે `adsense.google.com` પર જોવા મળશે.

