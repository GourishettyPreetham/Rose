param([ValidateSet('Ctrl+Alt+R','Ctrl+Shift+R','Ctrl+Shift+Space')][string]$Chord='Ctrl+Alt+R')
$ErrorActionPreference='Stop'
Add-Type -TypeDefinition @'
using System;using System.Runtime.InteropServices;
public static class RoseHotkey {
 [StructLayout(LayoutKind.Sequential)]struct POINT{public int x,y;}
 [StructLayout(LayoutKind.Sequential)]struct MSG{public IntPtr hwnd;public uint message;public UIntPtr wParam;public IntPtr lParam;public uint time;public POINT point;public uint extra;}
 [DllImport("user32.dll")]static extern bool RegisterHotKey(IntPtr h,int id,uint modifiers,uint key);
 [DllImport("user32.dll")]static extern bool UnregisterHotKey(IntPtr h,int id);
 [DllImport("user32.dll")]static extern int GetMessage(out MSG m,IntPtr h,uint min,uint max);
 public static void Run(string chord){uint mods=0x4000|2u|(chord.Contains("Alt")?1u:4u),key=chord.EndsWith("Space")?32u:82u;if(!RegisterHotKey(IntPtr.Zero,1901,mods,key)){Console.WriteLine("unavailable");return;}Console.WriteLine("ready");try{MSG msg;while(GetMessage(out msg,IntPtr.Zero,0,0)>0)if(msg.message==0x312)Console.WriteLine("activate");}finally{UnregisterHotKey(IntPtr.Zero,1901);}}
}
'@
[RoseHotkey]::Run($Chord)
