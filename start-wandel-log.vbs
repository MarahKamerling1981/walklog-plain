Set shell = CreateObject("WScript.Shell")
appFolder = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)

shell.CurrentDirectory = appFolder
shell.Run "node server.cjs", 0, False
WScript.Sleep 750
shell.Run "http://127.0.0.1:8000", 1, False
