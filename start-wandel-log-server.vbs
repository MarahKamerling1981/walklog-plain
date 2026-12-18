Set shell = CreateObject("WScript.Shell")
appFolder = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)

shell.CurrentDirectory = appFolder
shell.Run "node server.cjs", 0, False
