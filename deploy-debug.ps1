
$ErrorActionPreference = "Stop"

$Project = "C:\CSIT\Projects\StudyOS"
$Android = "$Project\android"
$Apk = "$Android\app\build\outputs\apk\debug\app-debug.apk"

Write-Host "`n=== Detecting connected ADB devices ===" -ForegroundColor Cyan

$Devices = @(adb devices | Select-String '^\S+\s+device$')

if ($Devices.Count -eq 0) {
    throw "No authorized ADB device found. Connect using Wireless debugging first."
}

if ($Devices.Count -gt 1) {
    throw "Multiple ADB devices found. Disconnect extras or select one manually."
}

$Device = ($Devices[0].Line -split '\s+')[0]

Write-Host "Using device: $Device" -ForegroundColor Green

if (!(Test-Path $Apk)) {
    throw "APK not found."
}

Write-Host "`n=== Transferring APK ===" -ForegroundColor Cyan

adb -s $Device push $Apk /sdcard/debug/StudyOS-debug.apk

if ($LASTEXITCODE -ne 0) {
    throw "APK transfer failed."
}

Write-Host "`nAPK transferred successfully!" -ForegroundColor Green
Write-Host "Install it from File Manager > Downloads."
