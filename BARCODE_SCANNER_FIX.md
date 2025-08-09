# Barcode Scanner Fix Guide

## Issue

The `expo-barcode-scanner` native module is not properly linked, causing the error:

```
Error: Cannot find native module 'ExpoBarCodeScanner'
```

## Current Status

- ✅ Debounced search is working
- ✅ UI components are ready
- ❌ Barcode scanning is temporarily disabled
- ✅ Manual barcode input still works

## Solutions to Try

### Option 1: Restart Development Server

```bash
# Stop the current server
# Then restart with:
npm run dev
# or
expo start --clear
```

### Option 2: Rebuild the App

```bash
# For iOS
expo run:ios

# For Android
expo run:android
```

### Option 3: Check Expo Version Compatibility

The app.json already includes the barcode scanner plugin:

```json
"plugins": [
  "expo-barcode-scanner"
]
```

### Option 4: Alternative Implementation

If the native module continues to cause issues, we can:

1. Use `expo-camera` instead of `expo-barcode-scanner`
2. Implement a web-based barcode scanner for development
3. Keep manual input as the primary method

## Re-enabling Barcode Scanner

Once the native module issue is resolved, uncomment these lines:

### In `app/(tabs)/products.tsx`:

```typescript
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { BarcodeScanner } from '@/components/ui/BarcodeScanner';

// Uncomment the hook usage
const { isScanning, startScanning, stopScanning } = useBarcodeScanner();

// Uncomment the scanner component
<BarcodeScanner
  visible={isScanning}
  onClose={stopScanning}
  onBarcodeScanned={handleBarcodeScanned}
  title="ကုန်ပစ္စည်း ရှာဖွေရန် ဘားကုဒ် စကင်န်"
/>;
```

### In `app/add-variant.tsx`:

```typescript
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { BarcodeScanner } from '@/components/ui/BarcodeScanner';

// Uncomment the hook usage
const { isScanning, startScanning, stopScanning } = useBarcodeScanner();

// Uncomment the scanner component
<BarcodeScanner
  visible={isScanning}
  onClose={stopScanning}
  onBarcodeScanned={handleBarcodeScanned}
  title="ဘားကုဒ် စကင်န် လုပ်ရန်"
/>;
```

## Current Functionality

- ✅ Debounced search (500ms delay)
- ✅ Manual barcode input
- ✅ Search by product name or barcode
- ✅ Scan buttons show helpful message
- ✅ All other features work normally
