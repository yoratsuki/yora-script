Option Explicit
Dim shell, baseKey
Set shell = CreateObject("WScript.Shell")
baseKey = "HKCU\Software\Classes\*\shell\YoraScript\"

On Error Resume Next
shell.RegDelete baseKey & "command\"
shell.RegDelete baseKey
On Error GoTo 0

MsgBox "Menu klik kanan 'Edit di Yora Script' sudah dihapus.", 64, "Yora Script"
