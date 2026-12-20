using System.Security.Cryptography;
using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Drawing;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.Diagnostics;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Notatnik")]
[assembly: AssemblyProduct("Notatnik")]
[assembly: AssemblyVersion("1.0.20.0")]

static class Program {
    internal static string root, runtime;
    internal static bool test;
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [STAThread] static void Main(string[] args) {
        test = args.Length==1 && args[0]=="--test";
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        bool first;
        using(var mutex=new System.Threading.Mutex(true, test?"Notatnik.Test.107":"Notatnik.Desktop.107",out first)) {
            if(!first){ MessageBox.Show("Notatnik jest już otwarty.","Notatnik"); return; }
            root=test ? Path.Combine(Path.GetTempPath(),"NotatnikTest-"+Guid.NewGuid().ToString("N")) :
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Notatnik");
            runtime=Path.Combine(root,"runtime-120");
            try {
                Directory.CreateDirectory(runtime);
                using(var zip=new ZipArchive(Assembly.GetExecutingAssembly().GetManifestResourceStream("package"))) {
                    foreach(var entry in zip.Entries) {
                        if(entry.Name.Length==0)continue;
                        var path=Path.Combine(runtime,entry.FullName);
                        Directory.CreateDirectory(Path.GetDirectoryName(path));
                        using(var src=entry.Open()) using(var dst=File.Create(path)) src.CopyTo(dst);
                    }
                }
                AppDomain.CurrentDomain.AssemblyResolve += (s,e)=>{
                    var name=new AssemblyName(e.Name).Name;
                    if(name!="Microsoft.Web.WebView2.Core" && name!="Microsoft.Web.WebView2.WinForms")return null;
                    return Assembly.LoadFrom(Path.Combine(runtime,name+".dll"));
                };
                Application.Run(new Notebook());
                if(test && Environment.ExitCode==0) {
                    if(!new Store().load().Contains("Ostatnia zmiana"))throw new Exception("Test zamknięcia");
                    File.WriteAllText(Path.Combine(root,"passed.txt"),"OK");
                }
            } catch(Exception e){ Error(e.ToString()); }
        }
    }
    internal static void Error(string msg) {
        Environment.ExitCode=1;
        if(test) File.WriteAllText(Path.Combine(root,"failure.txt"),msg);
        else MessageBox.Show(msg,"Notatnik",MessageBoxButtons.OK,MessageBoxIcon.Error);
    }
}

[ComVisible(true),ClassInterface(ClassInterfaceType.AutoDual)]
public sealed class Store {
    internal class Note { public int id {get;set;} public string title {get;set;} public string text {get;set;} public string reminder {get;set;} }
    class State { public List<Note> notes {get;set;} public object[] categories {get;set;} }
    internal List<Note> reminders=new List<Note>();
    readonly string file=Path.Combine(Program.root,"notatki.json");
    readonly JavaScriptSerializer json=new JavaScriptSerializer {MaxJsonLength=Int32.MaxValue};
    string raw="{}";
    internal bool failed;
    internal Store(){
        if(File.Exists(file)){ raw=File.ReadAllText(file); reminders=Read(raw); }
    }
    List<Note> Read(string data){
        var state=json.Deserialize<State>(data);
        if(state==null || state.notes==null || state.categories==null)throw new InvalidDataException("Nie można odczytać danych notatnika.");
        return state.notes.FindAll(n=>!string.IsNullOrEmpty(n.reminder));
    }
    public string load(){return raw;}
    public bool save(string data){
        try {
            if(raw!=data){
                var next=Read(data);
                File.WriteAllText(file+".tmp",data);
                if(File.Exists(file))File.Replace(file+".tmp",file,null);
                else File.Move(file+".tmp",file);
                if(File.Exists(file+".bak"))File.WriteAllText(file+".bak",data);
                raw=data;
                reminders=next;
            }
            failed=false;
            return true;
        }catch{failed=true;return false;}
    }
    public string pinMaterial(string input){
        var path=Path.Combine(Program.root,"private.key");
        if(!File.Exists(path)){
            var fresh=new byte[32];
            using(var rng=RandomNumberGenerator.Create())rng.GetBytes(fresh);
            File.WriteAllBytes(path,ProtectedData.Protect(fresh,null,DataProtectionScope.CurrentUser));
        }
        var secret=ProtectedData.Unprotect(File.ReadAllBytes(path),null,DataProtectionScope.CurrentUser);
        using(var mac=new HMACSHA256(secret))return Convert.ToBase64String(mac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(input)));
    }
    public string clipboard(){return Clipboard.ContainsText()?Clipboard.GetText():"";}
    public void openLink(string value){
        Uri uri;
        if(Uri.TryCreate(value,UriKind.Absolute,out uri) && (uri.Scheme=="http"||uri.Scheme=="https")){
            try{Process.Start(new ProcessStartInfo(uri.AbsoluteUri){UseShellExecute=true});}catch{}
        }
    }
}

sealed class Notebook:Form {
    readonly WebView2 web=new WebView2();
    readonly Store store=new Store();
    readonly NotifyIcon tray=new NotifyIcon();
    readonly Timer timer=new Timer { Interval=15000 };
    bool ready,closing,commit;
    string lastId;
    readonly string seenFile=Path.Combine(Program.root,"powiadomienia.txt");
    readonly HashSet<string> seen=new HashSet<string>();
    const string home="https://notatnik.invalid/index.html";
    internal Notebook(){
        Text="Notatnik";
        Deactivate+=(sender,ev)=>{if(ready&&!closing)web.CoreWebView2.ExecuteScriptAsync("window.closePrivateNote?.()") ;};
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        var screen=Screen.PrimaryScreen.WorkingArea;
        MinimumSize=new Size(420,420);
        Size=new Size(Math.Min(1140,screen.Width-20),Math.Min(855,screen.Height-20));
        if(Program.test){Opacity=0; ShowInTaskbar=false;}
        web.Dock=DockStyle.Fill;
        Controls.Add(web);
        tray.Icon=Icon;
        tray.Text="Notatnik";
        tray.BalloonTipClicked+=(s,e)=>{Restore();if(lastId!=null)web.CoreWebView2.ExecuteScriptAsync("window.notebookIntent('note',"+lastId+")");};
        tray.DoubleClick+=(s,e)=>Restore();
        if(File.Exists(seenFile))seen.UnionWith(File.ReadAllLines(seenFile));
        timer.Tick+=(s,e)=>Remind();
        FormClosed+=(s,e)=>{timer.Dispose();tray.Dispose();};
        Shown+=Start;
    }
    void Restore(){if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;Activate();}
    void Remind(){
        foreach(var n in store.reminders){
            DateTime due;
            var key=n.id+"|"+n.reminder;
            if(!DateTime.TryParseExact(n.reminder,"yyyy-MM-dd'T'HH:mm",System.Globalization.CultureInfo.InvariantCulture,System.Globalization.DateTimeStyles.None,out due) || due>DateTime.Now || !seen.Add(key))continue;
            lastId=n.id.ToString();
            var text=String.IsNullOrWhiteSpace(n.title)?n.text:n.title;
            if(String.IsNullOrWhiteSpace(text))text="Otwórz notatkę";
            tray.Visible=true;
            tray.ShowBalloonTip(10000,"Notatnik • Przypomnienie",text.Substring(0,Math.Min(180,text.Length)),ToolTipIcon.Info);
            try {File.AppendAllText(seenFile,key+Environment.NewLine);}catch(IOException){}
            break;
        }
    }
    async void Start(object sender,EventArgs args){
        try {
            CoreWebView2Environment.SetLoaderDllFolderPath(Program.runtime);
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.root,"WebView"));
            await web.EnsureCoreWebView2Async(env);
            var core=web.CoreWebView2;
            web.AllowExternalDrop=false;
            core.Settings.AreDevToolsEnabled=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            core.Settings.IsZoomControlEnabled=false;
            core.Settings.IsStatusBarEnabled=false;
            core.Settings.IsGeneralAutofillEnabled=false;
            core.Settings.IsPasswordAutosaveEnabled=false;
            core.NavigationStarting+=(s,e)=>e.Cancel=e.Uri!=home;
            core.NewWindowRequested+=(s,e)=>{e.Handled=true;store.openLink(e.Uri);};
            core.SetVirtualHostNameToFolderMapping("notatnik.invalid",Path.Combine(Program.runtime,"assets"),CoreWebView2HostResourceAccessKind.Deny);
            core.AddHostObjectToScript("store",store);
            core.NavigationCompleted+=Loaded;
            core.Navigate(home);
        }catch(Exception e){
            Program.Error("Nie udało się otworzyć Notatnika. Sprawdź Microsoft Edge WebView2 Runtime.\n"+e.Message);
            Close();
        }
    }
    async void Loaded(object sender,CoreWebView2NavigationCompletedEventArgs e){
        try {
            if(!e.IsSuccess || await web.CoreWebView2.ExecuteScriptAsync("typeof notebookBack==='function'")!="true")
                throw new Exception("Nie udało się wczytać edytora.");
            ready=true;
            if(Program.test){
                var result=await web.CoreWebView2.ExecuteScriptAsync(@"(()=>{try{
                    const q=s=>document.querySelector(s);
                    q('.np-tour header button').click();if(!NotebookAndroid.pinMaterial('test'))return false;q('.np-panels button').click();
                    const mode=q('[name=mode]'); mode.value='paper';mode.dispatchEvent(new Event('change',{bubbles:true}));
                    q('.np-papers button:last-child').click();q('.np-editable').textContent='Żółty zeszyt';
                    document.dispatchEvent(new KeyboardEvent('keydown',{ctrlKey:true,code:'KeyS'}));
                    q('[data-action=saved]').click();q('.np-note').click();q('[data-action=edit]').click();q('.np-editable').textContent='Szkic';notebookBack();
                    const d=JSON.parse(NotebookAndroid.load());return d.notes[0].category==='Bez kategorii'&&d.notes[0].paper==='Len'&&d.notes[0].text==='Żółty zeszyt'&&d.drafts[1].text==='Szkic';
                }catch(e){return String(e)}})()");
                if(result!="true" || new Store().load()!=store.load())throw new Exception("Test: "+result);
                await web.CoreWebView2.ExecuteScriptAsync("notebookBack()");
                await System.Threading.Tasks.Task.Delay(350);
                using(var screenshot=File.Create(Path.Combine(Program.root,"home.png")))
                    await web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,screenshot);
                await web.CoreWebView2.ExecuteScriptAsync("document.querySelector('[data-action=write]').click();document.querySelector('.np-editable').textContent='Ostatnia zmiana'");
                Close();
            } else {timer.Start();Remind();}
        }catch(Exception ex){Program.Error(ex.Message);commit=true;Close();}
    }
    protected override async void OnFormClosing(FormClosingEventArgs e){
        if(ready && !commit){
            e.Cancel=true;
            if(closing)return;
            closing=true;
            try{
                await web.CoreWebView2.ExecuteScriptAsync("window.flushDesktopDraft()");
                if(store.failed) throw new Exception();
            }catch{
                if(Program.test)Program.Error("Błąd zapisu szkicu");
                else if(MessageBox.Show("Nie udało się zapisać szkicu. Zamknąć mimo to?","Notatnik",MessageBoxButtons.YesNo)!=DialogResult.Yes){closing=false;return;}
            }
            commit=true;BeginInvoke(new Action(Close));return;
        }
        base.OnFormClosing(e);
    }
}
