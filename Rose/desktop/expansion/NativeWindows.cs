using System;using System.IO;using System.Text;using System.Linq;using System.Collections.Generic;using System.Management;using System.Runtime.InteropServices;using System.Security.Cryptography;using System.Web.Script.Serialization;
public class RoseWindow {
 public long id;public string title;public int x,y,width,height;
 public delegate bool Callback(IntPtr h,IntPtr p);
 [DllImport("user32.dll")]static extern bool EnumWindows(Callback f,IntPtr p);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetWindowText(IntPtr h,StringBuilder text,int max);
 [DllImport("user32.dll")]static extern bool GetWindowRect(IntPtr h,out RECT r);
 [DllImport("user32.dll")]static extern bool MoveWindow(IntPtr h,int x,int y,int w,int z,bool paint);
 [DllImport("user32.dll")]static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")]static extern bool ShowWindow(IntPtr h,int mode);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern bool SystemParametersInfo(int action,int param,string value,int flags);
 struct RECT{public int left,top,right,bottom;}
 public static RoseWindow[] List(){var list=new List<RoseWindow>();EnumWindows((h,p)=>{var s=new StringBuilder(512);GetWindowText(h,s,512);RECT r;if(IsWindowVisible(h)&&s.Length>0&&GetWindowRect(h,out r))list.Add(new RoseWindow{id=h.ToInt64(),title=s.ToString(),x=r.left,y=r.top,width=r.right-r.left,height=r.bottom-r.top});return true;},IntPtr.Zero);return list.ToArray();}
 public static bool Focus(){foreach(var window in List())if(window.title.StartsWith("Rose -")||window.title.StartsWith("Rose and ")){var h=new IntPtr(window.id);ShowWindow(h,9);SetForegroundWindow(h);return true;}return false;}
 public static void Position(long id,int x,int y,int w,int h){if(w<200||h<150||w>16000||h>16000||Math.Abs(x)>32000||Math.Abs(y)>32000)throw new Exception("Invalid rectangle");if(!MoveWindow(new IntPtr(id),x,y,w,h,true))throw new Exception("Window unavailable");}
 public static void Wallpaper(string file){if(!SystemParametersInfo(20,0,file,3))throw new Exception("Wallpaper unavailable");}
}
public static class RoseNative {
 static JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=2000000};
 static IEnumerable<ManagementObject> Query(string query){var options=new EnumerationOptions{Timeout=TimeSpan.FromSeconds(8),ReturnImmediately=false};using(var search=new ManagementObjectSearcher("root\\cimv2",query,options))using(var rows=search.Get()){foreach(ManagementObject row in rows)yield return row;}}
 static double Number(ManagementObject row,string key){try{return Convert.ToDouble(row[key]);}catch{return 0;}}
 static string Str(ManagementObject row,string key){return Convert.ToString(row[key]);}
 static void Output(object value){Console.Write(json.Serialize(value));}
 static object Metrics(){var os=Query("SELECT TotalVisibleMemorySize,FreePhysicalMemory FROM Win32_OperatingSystem").First();var cpu=Query("SELECT PercentProcessorTime FROM Win32_PerfFormattedData_PerfOS_Processor WHERE Name='_Total'").First();var disks=Query("SELECT DeviceID,Size,FreeSpace FROM Win32_LogicalDisk WHERE DriveType=3").Select(d=>new{name=Str(d,"DeviceID"),size=Number(d,"Size"),free=Number(d,"FreeSpace")}).ToArray();var io=Query("SELECT DiskReadBytesPersec,DiskWriteBytesPersec FROM Win32_PerfFormattedData_PerfDisk_PhysicalDisk WHERE Name='_Total'").FirstOrDefault();var net=Query("SELECT Name,BytesReceivedPersec,BytesSentPersec FROM Win32_PerfFormattedData_Tcpip_NetworkInterface").Where(n=>!Str(n,"Name").Contains("Loopback")).ToArray();var processes=Query("SELECT IDProcess,Name,WorkingSetPrivate,PercentProcessorTime FROM Win32_PerfFormattedData_PerfProc_Process").Where(p=>Number(p,"IDProcess")>0&&Str(p,"Name")!="_Total").OrderByDescending(p=>Number(p,"WorkingSetPrivate")).Take(20).Select(p=>new{pid=Number(p,"IDProcess"),name=Str(p,"Name"),memoryBytes=Number(p,"WorkingSetPrivate"),cpuPercent=Math.Round(Number(p,"PercentProcessorTime")/Environment.ProcessorCount,1)}).ToArray();double? gpu=null;try{var engines=Query("SELECT Name,UtilizationPercentage FROM Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine").Where(g=>Str(g,"Name").Contains("engtype_3D")).Select(g=>Number(g,"UtilizationPercentage")).ToArray();if(engines.Length>0)gpu=engines.Max();}catch{}
 return new{at=DateTime.UtcNow.ToString("o"),cpuPercent=Number(cpu,"PercentProcessorTime"),ramUsedBytes=(Number(os,"TotalVisibleMemorySize")-Number(os,"FreePhysicalMemory"))*1024,ramTotalBytes=Number(os,"TotalVisibleMemorySize")*1024,disk=disks,diskReadBytesPerSec=io==null?0:Number(io,"DiskReadBytesPersec"),diskWriteBytesPerSec=io==null?0:Number(io,"DiskWriteBytesPersec"),networkReceivedBytesPerSec=net.Sum(n=>Number(n,"BytesReceivedPersec")),networkSentBytesPerSec=net.Sum(n=>Number(n,"BytesSentPersec")),gpuPercent=gpu,temperatureC=(double?)null,temperatureStatus="No reliable temperature sensor exposed",processes=processes};}
 [StructLayout(LayoutKind.Sequential)]struct POINT{public int x,y;}
 [StructLayout(LayoutKind.Sequential)]struct MSG{public IntPtr hwnd;public uint message;public UIntPtr wParam;public IntPtr lParam;public uint time;public POINT point;public uint extra;}
 [DllImport("user32.dll")]static extern bool RegisterHotKey(IntPtr h,int id,uint mods,uint key);
 [DllImport("user32.dll")]static extern bool UnregisterHotKey(IntPtr h,int id);
 [DllImport("user32.dll")]static extern int GetMessage(out MSG m,IntPtr h,uint min,uint max);
 static System.Threading.Timer owner;
 static void Hotkey(string chord,int parentPid){if(parentPid>0)owner=new System.Threading.Timer(_=>{try{if(System.Diagnostics.Process.GetProcessById(parentPid).HasExited)Environment.Exit(0);}catch{Environment.Exit(0);}},null,2000,2000);if(chord!="Ctrl+Alt+R"&&chord!="Ctrl+Shift+R"&&chord!="Ctrl+Shift+Space")throw new Exception("Invalid chord");uint mods=0x4000|2u|(chord.Contains("Alt")?1u:4u),key=chord.EndsWith("Space")?32u:82u;if(!RegisterHotKey(IntPtr.Zero,1901,mods,key)){Console.WriteLine("unavailable");return;}Console.WriteLine("ready");try{MSG msg;while(GetMessage(out msg,IntPtr.Zero,0,0)>0)if(msg.message==0x312)Console.WriteLine("activate");}finally{UnregisterHotKey(IntPtr.Zero,1901);}}
 [STAThread]public static int Main(string[] args){Console.OutputEncoding=new UTF8Encoding(false);try{if(args.Length<1)throw new Exception("Missing operation");var mode=args[0];if(mode=="protect"||mode=="unprotect"){var bytes=Convert.FromBase64String(Console.In.ReadToEnd().Trim());Console.Write(Convert.ToBase64String(mode=="protect"?ProtectedData.Protect(bytes,null,DataProtectionScope.CurrentUser):ProtectedData.Unprotect(bytes,null,DataProtectionScope.CurrentUser)));return 0;}if(mode=="metrics"){Output(Metrics());return 0;}if(mode=="apps"){var list=new List<object>();dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));dynamic folder=shell.NameSpace("shell:AppsFolder");foreach(dynamic item in folder.Items())list.Add(new{Name=Convert.ToString(item.Name),AppID=Convert.ToString(item.Path)});Output(list);return 0;}if(mode=="windows"){Output(new{windows=RoseWindow.List(),monitors=System.Windows.Forms.Screen.AllScreens.Select(s=>new{name=s.DeviceName,x=s.WorkingArea.X,y=s.WorkingArea.Y,width=s.WorkingArea.Width,height=s.WorkingArea.Height,primary=s.Primary}).ToArray()});return 0;}if(mode=="focus"){Output(new{found=RoseWindow.Focus()});return 0;}if(mode=="hotkey"){Hotkey(args.Length>1?args[1]:"",args.Length>2?Convert.ToInt32(args[2]):0);return 0;}if(mode=="volume"){var volumeData=json.Deserialize<Dictionary<string,object>>(Console.In.ReadToEnd());var operation=Convert.ToString(volumeData["operation"]);if(operation!="up"&&operation!="down"&&operation!="mute"&&operation!="unmute")throw new Exception("Invalid volume operation");RoseAudio.Control.Apply(operation);Output(new{ok=true});return 0;}var data=json.Deserialize<Dictionary<string,object>>(Console.In.ReadToEnd());if(mode=="position")RoseWindow.Position(Convert.ToInt64(data["id"]),Convert.ToInt32(data["x"]),Convert.ToInt32(data["y"]),Convert.ToInt32(data["width"]),Convert.ToInt32(data["height"]));else if(mode=="wallpaper")RoseWindow.Wallpaper(Convert.ToString(data["path"]));else throw new Exception("Unknown operation");Output(new{ok=true});return 0;}catch(Exception e){Console.Error.WriteLine(e.GetType().Name+": "+e.Message);return 1;}}
}

namespace RoseAudio {
 [ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class Enumerator {}
 [ComImport,Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IEnumerator {
  int EnumAudioEndpoints(int flow,uint mask,out IntPtr devices);
  int GetDefaultAudioEndpoint(int flow,int role,out IDevice device);
 }
 [ComImport,Guid("D666063F-1587-4E43-81F1-B948E807363F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IDevice {
  int Activate(ref Guid id,uint context,IntPtr parameters,[MarshalAs(UnmanagedType.IUnknown)]out object instance);
 }
 [ComImport,Guid("5CDF2C82-841E-4546-9722-0CF74078229A"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IVolume {
  int RegisterControlChangeNotify(IntPtr p); int UnregisterControlChangeNotify(IntPtr p); int GetChannelCount(out uint n);
  int SetMasterVolumeLevel(float level,ref Guid context); int SetMasterVolumeLevelScalar(float level,ref Guid context);
  int GetMasterVolumeLevel(out float level); int GetMasterVolumeLevelScalar(out float level);
  int SetChannelVolumeLevel(uint c,float v,ref Guid g); int SetChannelVolumeLevelScalar(uint c,float v,ref Guid g);
  int GetChannelVolumeLevel(uint c,out float v); int GetChannelVolumeLevelScalar(uint c,out float v);
  int SetMute([MarshalAs(UnmanagedType.Bool)]bool mute,ref Guid g); int GetMute(out bool mute);
 }
 public static class Control {
  public static void Apply(string operation){IDevice device;Marshal.ThrowExceptionForHR(((IEnumerator)new Enumerator()).GetDefaultAudioEndpoint(0,1,out device));Guid id=typeof(IVolume).GUID;object instance;Marshal.ThrowExceptionForHR(device.Activate(ref id,23,IntPtr.Zero,out instance));var volume=(IVolume)instance;Guid context=Guid.Empty;
   if(operation=="mute"||operation=="unmute")Marshal.ThrowExceptionForHR(volume.SetMute(operation=="mute",ref context));
   else {float level;Marshal.ThrowExceptionForHR(volume.GetMasterVolumeLevelScalar(out level));Marshal.ThrowExceptionForHR(volume.SetMasterVolumeLevelScalar(Math.Max(0,Math.Min(1,level+(operation=="up"?.05f:-.05f))),ref context));}
   Marshal.ReleaseComObject(instance);Marshal.ReleaseComObject(device);
  }
 }
}