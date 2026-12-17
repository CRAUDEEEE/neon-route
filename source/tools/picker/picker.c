// Neon Route Tools: tiny picker (a few KB) that opens the Map Editor or the Mod Manager. PT-BR / EN (same idioma.txt as the tools).
#define _UNICODE
#include <windows.h>
#include <shlobj.h>

static int EN = 1;
static wchar_t DIR[MAX_PATH], LANGF[MAX_PATH];
static HFONT FT, FB, FS;
static HBRUSH BG;
static HWND hT, hS, hMap, hMod, hLg;

static const wchar_t *T(const wchar_t *pt, const wchar_t *en) { return EN ? en : pt; }

static void texts(HWND w) {
  SetWindowTextW(w, T(L"Ferramentas Neon Route", L"Neon Route Tools"));
  SetWindowTextW(hT, T(L"O que tu quer abrir?", L"What do you want to open?"));
  SetWindowTextW(hS, T(L"Saves, mods e mapas ficam na pasta do jogo.", L"Saves, mods and maps stay in the game folder."));
  SetWindowTextW(hMap, T(L"Editor de mapas", L"Map Editor"));
  SetWindowTextW(hMod, T(L"Gerenciador de mods", L"Mod Manager"));
  SetWindowTextW(hLg, T(L"Language: English", L"Idioma: Portugu\x00eas"));
}

static void openTool(HWND w, const wchar_t *exe) {
  wchar_t p[MAX_PATH];
  lstrcpyW(p, DIR); lstrcatW(p, L"\\"); lstrcatW(p, exe);
  if (GetFileAttributesW(p) == INVALID_FILE_ATTRIBUTES) {
    MessageBoxW(w, T(L"N\x00e3o achei essa ferramenta nesta pasta. Baixa o launcher de novo.", L"This tool is not in this folder. Download the launcher again."), L"Neon Route", MB_ICONERROR);
    return;
  }
  if ((INT_PTR)ShellExecuteW(w, L"open", p, NULL, DIR, SW_SHOWNORMAL) > 32) PostQuitMessage(0);
}

static void saveLang(void) {
  wchar_t d[MAX_PATH]; lstrcpyW(d, LANGF);
  for (int i = lstrlenW(d) - 1; i > 0; i--) if (d[i] == L'\\') { d[i] = 0; break; }
  CreateDirectoryW(d, NULL);
  HANDLE f = CreateFileW(LANGF, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL);
  if (f != INVALID_HANDLE_VALUE) { DWORD n; WriteFile(f, EN ? "en" : "pt", 2, &n, NULL); CloseHandle(f); }
}

static LRESULT CALLBACK WP(HWND w, UINT m, WPARAM a, LPARAM b) {
  switch (m) {
  case WM_CTLCOLORSTATIC: {
    HDC dc = (HDC)a; SetBkColor(dc, RGB(20, 8, 48));
    SetTextColor(dc, (HWND)b == hT ? RGB(60, 240, 255) : RGB(200, 200, 225));
    return (LRESULT)BG;
  }
  case WM_COMMAND:
    if ((HWND)b == hMap) openTool(w, L"Conversor de Mapas Rota Neon.exe");
    else if ((HWND)b == hMod) openTool(w, L"Gerenciador de Mods Rota Neon.exe");
    else if ((HWND)b == hLg) { EN = !EN; saveLang(); texts(w); }
    return 0;
  case WM_DESTROY: PostQuitMessage(0); return 0;
  }
  return DefWindowProcW(w, m, a, b);
}

int WINAPI wWinMain(HINSTANCE h, HINSTANCE p, PWSTR c, int s) {
  GetModuleFileNameW(NULL, DIR, MAX_PATH);
  for (int i = lstrlenW(DIR) - 1; i > 0; i--) if (DIR[i] == L'\\') { DIR[i] = 0; break; }
  wchar_t la[MAX_PATH];
  if (GetEnvironmentVariableW(L"LOCALAPPDATA", la, MAX_PATH)) { lstrcpyW(LANGF, la); lstrcatW(LANGF, L"\\RotaNeonFerramentas\\idioma.txt"); }
  EN = (PRIMARYLANGID(GetUserDefaultUILanguage()) != LANG_PORTUGUESE);
  HANDLE f = CreateFileW(LANGF, GENERIC_READ, FILE_SHARE_READ, NULL, OPEN_EXISTING, 0, NULL);
  if (f != INVALID_HANDLE_VALUE) { char t[4] = {0}; DWORD n; ReadFile(f, t, 2, &n, NULL); CloseHandle(f); if (t[0] == 'p') EN = 0; else if (t[0] == 'e') EN = 1; }
  BG = CreateSolidBrush(RGB(20, 8, 48));
  WNDCLASSW wc = {0}; wc.lpfnWndProc = WP; wc.hInstance = h; wc.hbrBackground = BG; wc.lpszClassName = L"NRTools";
  wc.hCursor = LoadCursor(NULL, IDC_ARROW); wc.hIcon = LoadIconW(h, MAKEINTRESOURCEW(1));
  RegisterClassW(&wc);
  RECT r = {0, 0, 440, 250}; AdjustWindowRect(&r, WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX, FALSE);
  int W = r.right - r.left, H = r.bottom - r.top;
  HWND w = CreateWindowW(L"NRTools", L"", WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX,
    (GetSystemMetrics(SM_CXSCREEN) - W) / 2, (GetSystemMetrics(SM_CYSCREEN) - H) / 2, W, H, NULL, NULL, h, NULL);
  FT = CreateFontW(-24, 0, 0, 0, FW_BOLD, 0, 0, 0, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
  FB = CreateFontW(-18, 0, 0, 0, FW_SEMIBOLD, 0, 0, 0, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
  FS = CreateFontW(-14, 0, 0, 0, FW_NORMAL, 0, 0, 0, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
  hT = CreateWindowW(L"STATIC", L"", WS_CHILD | WS_VISIBLE | SS_CENTER, 20, 18, 400, 34, w, NULL, h, NULL);
  hS = CreateWindowW(L"STATIC", L"", WS_CHILD | WS_VISIBLE | SS_CENTER, 20, 54, 400, 22, w, NULL, h, NULL);
  hMap = CreateWindowW(L"BUTTON", L"", WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_PUSHBUTTON, 30, 92, 185, 70, w, NULL, h, NULL);
  hMod = CreateWindowW(L"BUTTON", L"", WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_DEFPUSHBUTTON, 225, 92, 185, 70, w, NULL, h, NULL);
  hLg = CreateWindowW(L"BUTTON", L"", WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_PUSHBUTTON, 140, 190, 160, 34, w, NULL, h, NULL);
  SendMessageW(hT, WM_SETFONT, (WPARAM)FT, 1); SendMessageW(hS, WM_SETFONT, (WPARAM)FS, 1);
  SendMessageW(hMap, WM_SETFONT, (WPARAM)FB, 1); SendMessageW(hMod, WM_SETFONT, (WPARAM)FB, 1); SendMessageW(hLg, WM_SETFONT, (WPARAM)FS, 1);
  texts(w);
  ShowWindow(w, s); UpdateWindow(w);
  MSG msg;
  while (GetMessageW(&msg, NULL, 0, 0)) { if (!IsDialogMessageW(w, &msg)) { TranslateMessage(&msg); DispatchMessageW(&msg); } }
  return 0;
}
