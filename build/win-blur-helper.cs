using System;
using System.Runtime.InteropServices;

// Включает/выключает размытие фона окна (DWM accent policy)
// и скругляет углы окна (DWM corner preference, Windows 11).
// Аргументы: <hwnd> <state>, где state 3 = blur, 0 = off.
internal static class WinBlurHelper
{
    [DllImport("user32.dll")]
    private static extern int SetWindowCompositionAttribute(
        IntPtr hwnd, ref WindowCompositionAttributeData data);

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(
        IntPtr hwnd, int attribute, ref int value, int size);

    private const int DWMWA_WINDOW_CORNER_PREFERENCE = 33;
    private const int DWMWCP_ROUND = 2;

    [StructLayout(LayoutKind.Sequential)]
    private struct AccentPolicy
    {
        public int AccentState;
        public int AccentFlags;
        public int GradientColor;
        public int AnimationId;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct WindowCompositionAttributeData
    {
        public int Attribute;
        public IntPtr Data;
        public int SizeOfData;
    }

    private static int Main(string[] args)
    {
        long handleValue;
        int state = 0;
        if (args.Length < 1 || !long.TryParse(args[0], out handleValue))
        {
            return 2;
        }
        if (args.Length > 1)
        {
            int.TryParse(args[1], out state);
        }

        IntPtr hwnd = new IntPtr(handleValue);

        // На Windows 11 окно получает скруглённые углы; на Windows 10 вызов
        // просто вернёт ошибку и будет проигнорирован.
        int cornerPreference = DWMWCP_ROUND;
        DwmSetWindowAttribute(hwnd, DWMWA_WINDOW_CORNER_PREFERENCE,
            ref cornerPreference, sizeof(int));

        AccentPolicy policy = new AccentPolicy();
        policy.AccentState = state;
        policy.AccentFlags = 0;
        policy.GradientColor = 0;
        policy.AnimationId = 0;

        int size = Marshal.SizeOf(typeof(AccentPolicy));
        IntPtr pointer = Marshal.AllocHGlobal(size);
        try
        {
            Marshal.StructureToPtr(policy, pointer, false);
            WindowCompositionAttributeData data = new WindowCompositionAttributeData();
            data.Attribute = 19; // WCA_ACCENT_POLICY
            data.Data = pointer;
            data.SizeOfData = size;
            return SetWindowCompositionAttribute(hwnd, ref data) != 0 ? 0 : 1;
        }
        finally
        {
            Marshal.FreeHGlobal(pointer);
        }
    }
}
