Option Explicit
Dim fso, shell, appDir, baseKey, exePath, vbsPath, icoPath, cmd

Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

appDir = fso.GetParentFolderName(WScript.ScriptFullName)
exePath = appDir & "\YoraScript.exe"
vbsPath = appDir & "\Yora Script.vbs"
icoPath = appDir & "\yora-script.ico"
baseKey = "HKCU\Software\Classes\*\shell\YoraScript\"

If fso.FileExists(exePath) Then
  cmd = Chr(34) & exePath & Chr(34) & " " & Chr(34) & "%1" & Chr(34)
Else
  cmd = "wscript.exe " & Chr(34) & vbsPath & Chr(34) & " " & Chr(34) & "%1" & Chr(34)
End If

shell.RegWrite baseKey, "Edit di Yora Script", "REG_SZ"
shell.RegWrite baseKey & "Icon", icoPath & ",0", "REG_SZ"
shell.RegWrite baseKey & "command\", cmd, "REG_SZ"

MsgBox "Berhasil! Sekarang klik kanan file apa aja (.js, .html, .txt, dll) bakal langsung kebuka sebagai tab baru di jendela Yora Script yang sama.", 64, "Yora Script"
