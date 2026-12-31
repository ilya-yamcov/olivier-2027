@echo off
cd /d "%~dp0"
"%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /optimize+ /r:System.Runtime.Serialization.dll /r:System.Web.Extensions.dll /out:Olivier.exe /resource:visuals.dat,visuals /resource:party.txt,party /resource:demo.txt,demo /resource:index.html,index.html /resource:voice.dat,voice /resource:stage-voice.dat,stage-voice /resource:host.js,host.js /resource:app.js,app.js /resource:qr.js,qr.js /resource:style.css,style.css Game.cs
exit /b %errorlevel%
