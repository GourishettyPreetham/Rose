param([ValidateSet('protect','unprotect','metrics','apps','windows','position','wallpaper','focus')][string]$Mode)
$ErrorActionPreference='Stop'
if($Mode -in @('protect','unprotect')){
 Add-Type -AssemblyName System.Security
 $bytes=[Convert]::FromBase64String([Console]::In.ReadToEnd().Trim())
 if($Mode -eq 'protect'){$result=[Security.Cryptography.ProtectedData]::Protect($bytes,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)}else{$result=[Security.Cryptography.ProtectedData]::Unprotect($bytes,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)}
 [Console]::Out.Write([Convert]::ToBase64String($result));exit
}
if($Mode -eq 'apps'){Get-StartApps|Select-Object Name,AppID|ConvertTo-Json -Compress;exit}
if($Mode -eq 'metrics'){
 $os=Get-CimInstance Win32_OperatingSystem
 $cpu=Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'"
 $net=@(Get-CimInstance Win32_PerfFormattedData_Tcpip_NetworkInterface|Where-Object {$_.Name -notmatch 'Loopback|isatap'})
 $disk=@(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3'|ForEach-Object{@{name=$_.DeviceID;size=[double]$_.Size;free=[double]$_.FreeSpace}})
 $io=Get-CimInstance Win32_PerfFormattedData_PerfDisk_PhysicalDisk -Filter "Name='_Total'"
 $processes=@(Get-CimInstance Win32_PerfFormattedData_PerfProc_Process|Where-Object {$_.IDProcess -gt 0 -and $_.Name -ne '_Total'}|Sort-Object WorkingSetPrivate -Descending|Select-Object -First 20|ForEach-Object{@{pid=$_.IDProcess;name=$_.Name;memoryBytes=[double]$_.WorkingSetPrivate;cpuPercent=[math]::Round($_.PercentProcessorTime/[Environment]::ProcessorCount,1)}})
 $gpu=$null;try{$samples=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -ErrorAction Stop|Where-Object {$_.Name -like '*engtype_3D*'});if($samples.Count){$gpu=[double](($samples|Measure-Object UtilizationPercentage -Maximum).Maximum)}}catch{}
 @{at=[DateTime]::UtcNow.ToString('o');cpuPercent=[double]$cpu.PercentProcessorTime;ramUsedBytes=([double]$os.TotalVisibleMemorySize-[double]$os.FreePhysicalMemory)*1024;ramTotalBytes=[double]$os.TotalVisibleMemorySize*1024;disk=$disk;diskReadBytesPerSec=[double]$io.DiskReadBytesPersec;diskWriteBytesPerSec=[double]$io.DiskWriteBytesPersec;networkReceivedBytesPerSec=($net|Measure-Object BytesReceivedPersec -Sum).Sum;networkSentBytesPerSec=($net|Measure-Object BytesSentPersec -Sum).Sum;gpuPercent=$gpu;temperatureC=$null;temperatureStatus='No reliable temperature sensor exposed';processes=$processes}|ConvertTo-Json -Depth 5 -Compress;exit
}
Add-Type -TypeDefinition @'
using System;using System.Text;using System.Collections.Generic;using System.Runtime.InteropServices;
public class RoseWindow {
 public long id;public string title;public int x,y,width,height;
 public delegate bool Callback(IntPtr h,IntPtr p);
 [DllImport("user32.dll")]static extern bool EnumWindows(Callback f,IntPtr p);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetWindowText(IntPtr h,StringBuilder text,int max);
 [DllImport("user32.dll")]static extern bool GetWindowRect(IntPtr h,out RECT r);
 [DllImport("user32.dll")]static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")]static extern bool ShowWindow(IntPtr h,int cmd);
 [DllImport("user32.dll")]static extern bool MoveWindow(IntPtr h,int x,int y,int w,int z,bool paint);
 [DllImport("user32.dll",CharSet=CharSet.Unicode,SetLastError=true)]static extern bool SystemParametersInfo(int action,int param,string value,int flags);
 struct RECT{public int left,top,right,bottom;}
 public static RoseWindow[] List(){var list=new List<RoseWindow>();EnumWindows((h,p)=>{var s=new StringBuilder(512);GetWindowText(h,s,512);RECT r;if(IsWindowVisible(h)&&s.Length>0&&GetWindowRect(h,out r))list.Add(new RoseWindow{id=h.ToInt64(),title=s.ToString(),x=r.left,y=r.top,width=r.right-r.left,height=r.bottom-r.top});return true;},IntPtr.Zero);return list.ToArray();}
 public static bool Focus(){foreach(var window in List())if(window.title.StartsWith("Rose -")||window.title.StartsWith("Rose and ")){var h=new IntPtr(window.id);ShowWindow(h,9);SetForegroundWindow(h);return true;}return false;}
 public static void Position(long id,int x,int y,int w,int h){if(w<200||h<150||w>16000||h>16000||Math.Abs(x)>32000||Math.Abs(y)>32000)throw new Exception("Invalid rectangle");if(!MoveWindow(new IntPtr(id),x,y,w,h,true))throw new Exception("Window could not be positioned");}
 public static void Wallpaper(string file){if(!SystemParametersInfo(20,0,file,3))throw new Exception("Wallpaper unavailable");}
}
'@
if($Mode -eq 'windows'){Add-Type -AssemblyName System.Windows.Forms;@{windows=@([RoseWindow]::List());monitors=@([Windows.Forms.Screen]::AllScreens|ForEach-Object{@{name=$_.DeviceName;x=$_.WorkingArea.X;y=$_.WorkingArea.Y;width=$_.WorkingArea.Width;height=$_.WorkingArea.Height;primary=$_.Primary}})}|ConvertTo-Json -Depth 5 -Compress;exit}
if($Mode -eq 'focus'){@{found=[RoseWindow]::Focus()}|ConvertTo-Json -Compress;exit}
$inputData=[Console]::In.ReadToEnd()|ConvertFrom-Json
if($Mode -eq 'position'){[RoseWindow]::Position([long]$inputData.id,[int]$inputData.x,[int]$inputData.y,[int]$inputData.width,[int]$inputData.height)}
if($Mode -eq 'wallpaper'){[RoseWindow]::Wallpaper([string]$inputData.path)}
'{"ok":true}'
