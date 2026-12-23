param([Parameter(Mandatory=$true)][ValidateSet('up','down','mute','unmute')][string]$Operation)
$ErrorActionPreference='Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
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
'@
[RoseAudio.Control]::Apply($Operation)
