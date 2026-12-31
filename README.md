# WallHaven Studio

## Nayi wallpaper kaise add karein
1. Photo ko agla number dein: `101.jpg`, phir `102.jpg` ...
2. `images` folder me daal kar GitHub par upload (commit) kar dein.
3. Bas. Website khud utha legi.

Naam ya category deni ho to `js/data.js` ke aakhir me line add karein (line ka number = photo ka number):

    {"name": "Deosai", "cat": "Gilgit-Baltistan", "tags": ["WIDE"], "rate": 4.8, "dl": 0}

## Dhyan rakhein
- Extension chhoti likhein (`.jpg`, `.png`), `.JPG` nahi chalega.
- 2 se zyada number lagataar khali na chorein.
- Computer par index.html double click karne se nayi photos auto nahi aayengi aur portrait download nahi hoga. VS Code "Live Server" ya GitHub Pages use karein.

## GitHub par upload
1. Nayi repository banayein.
2. "uploading an existing file" par click karke sari files aur folders drag karein. Ek baar me max 100 files, is liye pehle `images` chor kar baqi upload karein, phir `images` do hisson me.
3. Settings > Pages > Branch: main > Save.
