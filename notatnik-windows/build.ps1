$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$version='1.0.2903.40'
New-Item -ItemType Directory -Force build,../output | Out-Null
if(!(Test-Path build/wv.zip)){
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile build/wv.zip
}
if((Get-FileHash build/wv.zip).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'){throw 'WebView2 hash mismatch'}
if(!(Test-Path build/wv/lib/net462)){Expand-Archive build/wv.zip build/wv}
$stage="build/package"
New-Item -ItemType Directory -Force "$stage/assets" | Out-Null
Copy-Item ../na-pozniej-android/app/src/main/assets/* "$stage/assets" -Force
Copy-Item desktop.js,desktop.css "$stage/assets" -Force
Copy-Item build/wv/lib/net462/Microsoft.Web.WebView2.Core.dll,build/wv/lib/net462/Microsoft.Web.WebView2.WinForms.dll,build/wv/build/native/x64/WebView2Loader.dll,build/wv/LICENSE.txt $stage -Force
$html=Get-Content "$stage/assets/index.html" -Raw -Encoding utf8
$html=$html.Replace('<script defer src="paper.js">','<link rel="stylesheet" href="desktop.css"><script defer src="desktop.js"></script><script defer src="paper.js">')
Set-Content "$stage/assets/index.html" $html -Encoding UTF8
$js=Get-Content "$stage/assets/notebook.js" -Raw -Encoding utf8
$js=$js.Replace('window.notebookBack = goBack;', "window.notebookBack = goBack; document.addEventListener('desktop-flush',captureDraft);")
Set-Content "$stage/assets/notebook.js" $js -Encoding UTF8
Compress-Archive -Path "$stage/*" -DestinationPath build/package.zip -Force
$csc="$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe"
& $csc /nologo /target:winexe /platform:x64 /codepage:65001 /optimize+ /win32icon:Notatnik.ico /resource:build/package.zip,package /r:System.Security.dll /r:System.IO.Compression.dll /r:System.Web.Extensions.dll /r:build/package/Microsoft.Web.WebView2.Core.dll /r:build/package/Microsoft.Web.WebView2.WinForms.dll /out:../output/Notatnik-1.0.20-x64.exe Program.cs
if($LASTEXITCODE){throw 'Build failed'}
