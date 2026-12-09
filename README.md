#  Bus Dodge Mobile Game
 
**Creator: Praveena Gunasekara**
 
Bus Dodge is a 2D top-down endless runner for Android, built with **React Native (Expo SDK 58) and Firebase**.
You drive a bus on a three-lane road, tap the left or right half of the screen to change lane, grab coins and dodge the traffic.
One crash ends the run. Your score is the distance you travelled, and every run is saved to your account so you can climb the leaderboard.

## Download the APK
[**Download Bus Dodge for Android (APK)**](https://expo.dev/artifacts/eas/HG-RTLzT4svw2R8NjxNO-ZnmyUAYK7qa2A57A9SB7cA.apk)
 
Open the link on an Android phone, download the file and install it. If Android asks, allow installing from unknown sources.

 
## Screenshots
 
<table>
<tr>
<td width="260"><img src="https://github.com/user-attachments/assets/384e79c2-4391-4280-88ee-d61a2a263087" width="240" alt="Login screen"></td>
<td><b>Login</b><br>The first screen. Players log in with email and password (Firebase Authentication), reset a forgotten password by email, or tap <i>Play as Guest</i> to start straight away. Guests who already have a code use <i>I have a guest code</i> to get their scores back.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/de0e4247-4c77-4656-9cd9-0386d06a056f" width="240" alt="Create account screen"></td>
<td><b>Create account</b><br>Registration with a full name, email and password. Fields are validated as you type, there is a password strength meter, and the password has to be typed twice.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/9b8e0d38-3871-460c-b8cc-55c17bfe8d69" width="240" alt="Guest secret code screen"></td>
<td><b>Guest secret code</b><br>Guests get a random secret code. The code is turned into a hidden account behind the scenes, so the guest's scores belong to the code and can be recovered on any phone. The player has to confirm that they saved the code before the game starts. (The code in this screenshot is blurred.)</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/c1092b1a-8d2b-4e12-85eb-10b7ec60fd5d" width="240" alt="Home screen"></td>
<td><b>Home</b><br>Greeting, the player's title (here <i>Legend of the Road</i>), best distance, number of runs and the big <b>PLAY</b> button. The bottom bar switches between Home, Top 10, My Runs and Profile.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/ff8b753d-a553-4828-bb00-edd0fc502c76" width="240" alt="Gameplay"></td>
<td><b>Gameplay</b><br>The top bar shows distance, level, speed and a pause button. Below it are the coin counter, the progress bar to the next level and the best score. The bus (with its headlight cone) stays in its lane, cars and buses come down the road, and coins are laid out in trails of four.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/70739731-bdb3-49c4-a4c0-17e27d3025f3" width="240" alt="Top 10 leaderboard"></td>
<td><b>Top 10 Drivers</b><br>The best run of every player, shown as a gold / silver / bronze podium followed by ranks 4 to 10. Players with a profile picture show it on the podium; others get a coloured letter avatar.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/e9530957-3de5-4433-b233-0ca719830dda" width="240" alt="My Runs"></td>
<td><b>My Runs</b><br>Every run of the signed-in player (distance, coins, date and time). Tap a run to add a note, tap the star to mark a favourite, tap the eye to show or hide it on the leaderboard, and swipe left to delete it. There is an <i>All / Favourites</i> filter and pagination.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/5b839a38-fafc-4075-967c-eeec0df2c9fc" width="240" alt="Profile screen"></td>
<td><b>Profile</b><br>Profile picture (camera or gallery), best distance, average, total distance, number of runs, and a chart of the last 7 runs.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/f87c23b6-18f6-4a21-8e9b-ca4f10fe4d36" width="240" alt="Choose your bus and display name"></td>
<td><b>Choose your bus</b><br>Pick a yellow, red or blue bus, change the display name that appears on the leaderboard, open Settings, or log out.</td>
</tr>
<tr>
<td><img src="https://github.com/user-attachments/assets/5226174a-2b01-4ac7-970b-1a89808e6cef" width="240" alt="Settings screen"></td>
<td><b>Settings</b><br>Switches for sound effects, background music and vibration, and a link to the "How to play" slides.</td>
</tr>
</table>
 
## Features
- Firebase **Authentication** (email + password, session persisted with AsyncStorage)
- **Guest mode:** "Play as Guest" creates a guest with a random 12-character **secret code**. The code is turned into a hidden email + password in Firebase Auth, so the guest's scores are tied to the code and can be recovered on any phone with "I have a guest code"
- Firestore **CRUD** on `scores`: Create (auto-save on crash), Read (My Runs + Top 10), Update (edit run note), Delete (remove run)
- Expo Router: Stack (root, auth) + Tabs (Home, Top 10, My Runs, Profile)
- State management: React Context (`AuthContext`, `LoaderContext`, `ScoresContext`) + custom hooks
- Game: Reanimated UI-thread loop, 3-2-1-GO countdown (also after Resume), near-miss "+5 m" bonus, level-up every 500 m, crash animation, confetti on a new record
- **Premium polish:** branded icon + splash, glass (blur) cards, count-up numbers, staggered list animations, screen fade/slide transitions, 3D arcade buttons
- **Game feel:** gold coins (trails of 4), close-call **combo** (x2, x3...), floating +1 popups, crash juice (screen shake, slow motion, skid marks, sparks)
- **Audio:** music loop, engine sound that rises in pitch with speed, click / coin / crash sounds (all synthesised WAVs in `assets/sounds`); sound, music and vibration toggles in Settings
- **Favourite + hide toggles** on runs (star / eye), "Favourites" filter and **pagination** in My Runs
- **Profile picture** from camera or gallery (expo-image-picker + expo-image-manipulator, saved as a small data URI in Firestore), shown on the leaderboard podium
- **Leaderboard podium** (gold / silver / bronze), profile stats chart of the last 7 runs, share-your-score button
- First-launch "How to play" slides, Settings screen (sound, vibration), bus skins (yellow / red / blue)
- Forms: inline validation, password strength, "Forgot password" (Firebase reset email), keyboard Next/Done
- Lists: skeleton loaders, illustrated empty states, swipe-to-delete, "YOU" badge and pinned "Your rank"
- Accessibility: 44px+ touch targets, accessibility labels, high-contrast dark theme, friendly error messages
 
## Project structure
```
app/            routes: index, (auth)/login+register, (dashboard) tabs, game
components/     dashboard tab bar, FormInput, PasswordInput, Skeleton, EmptyState, game/ (Vehicles, Scenery, Confetti)
context/        AuthContext, LoaderContext, ScoresContext, SettingsContext
hooks/          useAuth, useLoader, useScores, useSettings, useSfx
services/       firebaseConfig, authService, scoreService
types/ utils/ constants/
firestore.rules paste into Firebase Console > Firestore > Rules
```
 
## Audit
See `AUDIT.md` for the full list of checks, fixes and known limitations.
 
## Setup
1. **Firebase:** the config for project `bus-dodge` is already in `services/firebaseConfig.ts` (use your own project config if you fork this).
2. **Authentication** -> Sign-in method -> enable **Email/Password**.
3. **Firestore Database** -> Create database (production mode) -> **Rules** tab -> paste `firestore.rules` -> Publish.
4. `npm install` then `npx expo start` and scan the QR with **Expo Go**.
5. **APK:** see *Build the APK* below.
 
## How the game works
- **Loop:** `useFrameCallback` runs every frame on the UI thread and moves everything (road, traffic, coins), checks collisions and updates the score and level.
- **Drawing:** after each step the loop sends exactly the positions it just checked to `components/game/Objects.tsx`, which draws the bus, vehicles and coins as ordinary React Native views. What you see is exactly what the collision check used.
- **Spawning:** a pool of 6 recycled vehicle slots and 8 coin slots. At most one vehicle enters per row, with enough clear road behind the previous one to change lane, so the road can never be fully blocked.
- **Collision:** rectangle overlap sized to the painted bodies of the bus and the vehicle. On a crash everything freezes at the moment of impact.
- **Speed and levels:** speed starts at a calm 60 km/h and rises a little every level (a new level every 500 m). Close calls give a distance bonus and build a combo.
- **Titles:** Rookie Driver, City Cruiser, Road Warrior, Highway Hero and Legend of the Road, based on the best distance.
- **Auth:** Firebase Auth; `onAuthStateChanged` in `AuthContext` decides login vs dashboard.
- **Data:** every score has `userId`; services check ownership before update/delete; Firestore rules enforce it on the server.
- **Offline:** Firestore uses long polling and keeps working offline; a run is saved as soon as the connection returns.
 
## Build the APK
`eas.json` already uses `buildType: "apk"` for the `production` profile.
```
npm install -g eas-cli
eas login
eas init
eas build -p android --profile production
```
Download the APK from the link in the terminal or from expo.dev (Projects, Builds) and install it on an Android phone.


Bus Dodge project submit apk  : https://expo.dev/artifacts/eas/HG-RTLzT4svw2R8NjxNO-ZnmyUAYK7qa2A57A9SB7cA.apk
 
 
