# Camera Recording Troubleshooting

If you're getting camera recording errors, here are solutions:

## ✅ What I Just Fixed

1. **Added `mode="video"` prop** - CameraView needs this to enable video recording
2. **Better error handling** - Now shows specific error messages
3. **Async stop recording** - Properly waits for recording to stop
4. **Fixed recording options** - Removed unsupported `quality` option

## Common Issues & Solutions

### Issue 1: "Recording Error" Alert

**Cause:** CameraView wasn't set to video mode

**Solution:** ✅ Already fixed! Added `mode="video"` to CameraView

### Issue 2: Camera Not Ready

**Solution:**
- Wait for the camera to fully initialize (green checkmark appears)
- Close and reopen the AI Analysis screen
- Restart the app

### Issue 3: Permissions Not Granted

**Check:**
```bash
# In your app, make sure you see the permission prompts
# If not granted, go to phone Settings > Grapplr > Allow Camera and Media
```

### Issue 4: Works in Expo Go but not in standalone build

**Solution:**
Add to `app.json`:
```json
{
  "expo": {
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "Allow Grapplr to record your BJJ techniques"
        }
      ],
      [
        "expo-media-library",
        {
          "photosPermission": "Allow Grapplr to save your technique videos",
          "savePhotosPermission": "Allow Grapplr to save videos to your library"
        }
      ]
    ]
  }
}
```

## Testing Steps

1. **Test in Expo Go first:**
   ```bash
   npm start
   # Scan QR code
   ```

2. **Grant permissions when prompted:**
   - Camera access
   - Photo library access

3. **Try recording:**
   - Select a technique
   - Tap record button
   - Record for 5-10 seconds
   - Tap stop
   - Should see "Analyzing technique..." then results

## If Still Having Issues

### Check Console Logs

Look for error messages in your terminal:
```bash
npm start
# Watch for "Recording error:" messages
```

### Try These Commands

```bash
# Clear cache and restart
npm start -- --clear

# Or rebuild
npm run android
# or
npm run ios
```

### Platform-Specific Issues

**iOS:**
- Make sure you're testing on a real device (simulator camera doesn't work well)
- Check Settings > Privacy > Camera > Your App

**Android:**
- Check Settings > Apps > Your App > Permissions
- Try both emulator and real device

## Expected Behavior

✅ **Working correctly when:**
1. Camera preview shows up
2. Can switch front/back camera
3. Record button turns red when recording
4. "Recording..." indicator appears
5. After stopping, see "Analyzing technique..."
6. Get feedback alert with score and tips

## Still Not Working?

Check these files:
- `app/ai-analysis.tsx` - Main camera screen
- `package.json` - Make sure expo-camera is installed
- `app.json` - Camera permissions configured

Try this quick test:
```bash
# Reinstall dependencies
rm -rf node_modules
npm install

# Clear Expo cache
npm start -- --clear
```

## Alternative: Test Without Recording

If you just want to test the AI analysis without camera:

1. Comment out the recording code temporarily
2. Call analysis directly with a fake URI:
```typescript
const analysis = await analyzeTechnique('test.mp4', 'Closed Guard');
```

This will still show you the AI feedback system working!

---

**The main fix was adding `mode="video"` to the CameraView component. This should resolve your recording error!** 🎥
