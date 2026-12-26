using System;
using System.Diagnostics;
using System.IO;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

class YoraScriptLauncher
{
    private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [DllImport("user32.dll")]
    private static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    private static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    private static extern bool IsIconic(IntPtr hWnd);

    [DllImport("user32.dll")]
    private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll")]
    private static extern bool SetForegroundWindow(IntPtr hWnd);

    static void FocusExistingYoraScriptWindow()
    {
        try
        {
            EnumWindows((hWnd, lParam) =>
            {
                if (!IsWindowVisible(hWnd)) return true;
                var sb = new StringBuilder(256);
                GetWindowText(hWnd, sb, sb.Capacity);
                string title = sb.ToString();
                if (title.Equals("Yora Script", StringComparison.OrdinalIgnoreCase))
                {
                    if (IsIconic(hWnd)) ShowWindow(hWnd, 9);
                    SetForegroundWindow(hWnd);
                    return false;
                }
                return true;
            }, IntPtr.Zero);
        }
        catch { }
    }

    static bool IsPortOpen(int port)
    {
        try
        {
            using (var client = new TcpClient())
            {
                var result = client.BeginConnect("127.0.0.1", port, null, null);
                bool ok = result.AsyncWaitHandle.WaitOne(150);
                if (!ok) return false;
                client.EndConnect(result);
                return true;
            }
        }
        catch { return false; }
    }

    static string JsonEscape(string s)
    {
        if (s == null) return "";
        return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "\\r").Replace("\n", "\\n");
    }

    static bool TryOpenInExistingWindow(string filePath)
    {
        try
        {
            using (var client = new TcpClient())
            {
                var ar = client.BeginConnect("127.0.0.1", 3459, null, null);
                if (!ar.AsyncWaitHandle.WaitOne(300)) return false;
                client.EndConnect(ar);
                client.ReceiveTimeout = 1200;
                client.SendTimeout = 1200;

                string json = "{\"path\":\"" + JsonEscape(filePath ?? "") + "\"}";
                byte[] bodyBytes = Encoding.UTF8.GetBytes(json);
                string header =
                    "POST /api/open-in-existing HTTP/1.1\r\n" +
                    "Host: 127.0.0.1:3459\r\n" +
                    "Content-Type: application/json; charset=utf-8\r\n" +
                    "Content-Length: " + bodyBytes.Length + "\r\n" +
                    "Connection: close\r\n\r\n";
                byte[] headerBytes = Encoding.ASCII.GetBytes(header);

                var stream = client.GetStream();
                stream.Write(headerBytes, 0, headerBytes.Length);
                stream.Write(bodyBytes, 0, bodyBytes.Length);
                stream.Flush();

                using (var reader = new StreamReader(stream, Encoding.UTF8))
                {
                    string resp = reader.ReadToEnd();
                    return resp.IndexOf("\"handled\":true", StringComparison.OrdinalIgnoreCase) >= 0;
                }
            }
        }
        catch { return false; }
    }

    static string FindNodeExe()
    {
        string[] candidates = new string[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"nodejs\node.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"nodejs\node.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\nodejs\node.exe")
        };

        foreach (string c in candidates)
        {
            if (File.Exists(c)) return c;
        }

        string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? "";
        foreach (string dir in pathEnv.Split(';'))
        {
            try
            {
                string trimmed = dir.Trim().Trim('"');
                if (string.IsNullOrEmpty(trimmed)) continue;
                string full = Path.Combine(trimmed, "node.exe");
                if (File.Exists(full)) return full;
            }
            catch { }
        }

        return "node.exe";
    }

    static void Main(string[] args)
    {
        string appDir = AppDomain.CurrentDomain.BaseDirectory;
        string serverJs = Path.Combine(appDir, "server.js");
        string filePath = (args.Length > 0 && !string.IsNullOrWhiteSpace(args[0])) ? args[0] : "";

        if (IsPortOpen(3459))
        {
            if (TryOpenInExistingWindow(filePath))
            {
                FocusExistingYoraScriptWindow();
                return;
            }
        }
        else
        {
            try
            {
                string nodeExe = FindNodeExe();
                var nodePsi = new ProcessStartInfo
                {
                    FileName = nodeExe,
                    Arguments = "\"" + serverJs + "\"",
                    WorkingDirectory = appDir,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WindowStyle = ProcessWindowStyle.Hidden
                };
                Process.Start(nodePsi);
                for (int i = 0; i < 30; i++)
                {
                    Thread.Sleep(100);
                    if (IsPortOpen(3459)) break;
                }
            }
            catch { }
        }

        string url = "http://localhost:3459";
        if (!string.IsNullOrEmpty(filePath))
        {
            url = url + "/?open=" + Uri.EscapeDataString(filePath);
        }

        string[] browsers = new string[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe")
        };

        foreach (string b in browsers)
        {
            if (File.Exists(b))
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = b,
                    Arguments = "--user-data-dir=\"" + Path.Combine(appDir.TrimEnd('\\'), "chrome-profile") + "\" --profile-directory=\"YoraScript\" --no-first-run --no-default-browser-check --disable-features=Translate --app=\"" + url + "\"",
                    UseShellExecute = false
                });
                return;
            }
        }

        Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
    }
}
