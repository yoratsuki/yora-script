Option Explicit
Dim fso, shell, appDir, desktopDir, shortcutPath, lnk
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

appDir = fso.GetParentFolderName(WScript.ScriptFullName)
desktopDir = shell.SpecialFolders("Desktop")
shortcutPath = desktopDir & "\Yora Script.lnk"

Set lnk = shell.CreateShortcut(shortcutPath)
lnk.TargetPath = appDir & "\Yora Script.vbs"
lnk.WorkingDirectory = appDir
lnk.IconLocation = appDir & "\yora-script.ico,0"
lnk.Description = "Yora Script - Catatan Naskah & Penghitung Durasi VO"
lnk.Save

MsgBox "Shortcut 'Yora Script' dengan ikon resmi sudah dibuat di Desktop!", 64, "Yora Script"
