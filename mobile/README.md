# FreshGo (Expo)

React Native client for the FreshGo grocery backend — auth, catalog, cart, **cloud-saved addresses**, checkout, orders, push, and deep links.

**Payment is mocked only** (COD / UPI / Card demo). No real money is charged.

## Prerequisites

1. Backend running (`npm run dev:all` from repo root)
2. MongoDB + Redis up
3. Node 20+

## Run

```bash
cd mobile
npm install
npm start
```

Then press `i` (iOS simulator), `a` (Android emulator), or scan the QR.

For shared-element transitions / native modules, prefer a **dev build**:

```bash
npx expo run:ios
# or
npx expo run:android
```

## API URL

`mobile/.env`:

```bash
EXPO_PUBLIC_API_URL=http://127.0.0.1:4000/api/v1
```

| Where you run the app | API URL |
|---|---|
| iOS Simulator | `http://127.0.0.1:4000/api/v1` |
| Android Emulator | `http://10.0.2.2:4000/api/v1` |
| Physical phone | `http://YOUR_LAN_IP:4000/api/v1` |

Restart Expo after changing `.env`.

## Features

- Register / login / logout (JWT + refresh)
- Secure token storage (`expo-secure-store`)
- Home **Deliver to…** bar + categories + products
- Search, cart add/update/remove
- Saved addresses (synced to `/api/v1/addresses`) — Home / Work, default, state/city dropdowns
- Checkout → mock payment → order
- Orders list, detail, cancel
- Push notifications on order placed
- Deep links: `grocery://product/:id`, `grocery://cart`, `grocery://order/:id`, `grocery://orders`
- Custom in-app headers (no duplicate native titles)

## Suggested test flow

1. Register a user  
2. Profile → Saved addresses → add Home  
3. Browse → Add to cart → Checkout → Deliver here → Mock pay  
4. See order + notification; tap deep link  

## Seed catalog (from repo root)

```bash
npm run seed:catalog
```

## Shared element transitions

Product image morph (list → detail) uses Reanimated SET.

- Flag: `package.json` → `reanimated.staticFeatureFlags.ENABLE_SHARED_ELEMENT_TRANSITIONS`
- **Does not work in Expo Go** — needs `npx expo run:ios|android`

## Deep link smoke test

```bash
# iOS
xcrun simctl openurl booted grocery://cart

# Android
adb shell am start -a android.intent.action.VIEW -d "grocery://orders"
```
