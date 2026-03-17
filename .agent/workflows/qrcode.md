---
description: Start Expo Go dev server and generate a QR code to scan with the phone
---

# Expo Go QR Code Workflow

## Steps

// turbo-all

1. Start the Expo dev server in LAN mode:
```
npx expo start
```
Wait for Metro Bundler to start and look for the line `Metro waiting on exp://<IP>:<PORT>` in the output.

2. Extract the IP address and port from the Expo output (e.g. `192.168.178.60:8081`). The IP will change depending on the network.

3. Generate the QR code image using the extracted IP:
```
npx -y qrcode "exp://<IP>:<PORT>" -o "<project-root>/expo-qr.png"
```

4. Open the QR code in Chrome:
```
start chrome "<project-root>/expo-qr.png"
```

5. Tell the user to scan the QR code with **Expo Go** (Android) or **Fotocamera** (iOS). The phone must be on the **same Wi-Fi network** as the PC.

## Cleanup

After the session, delete the generated files:
- `expo-qr.png`
- `qrcode.html` (if it exists)
