// Neon Route Tools: tiny picker (a few KB) that opens the Map Editor or the Mod Manager. PT-BR / EN (same idioma.txt as the tools).
#define _UNICODE
#include <windows.h>
#include <shlobj.h>
#include <commctrl.h>

static int EN = 1;
static wchar_t DIR[MAX_PATH], LANGF[MAX_PATH];
static HFONT FT, FB, FS;
static HBRUSH BG;
static HWND hT, hS, hMap, hMod, hLg, hot;
static int DPI = 96;
#define S(x) MulDiv((x), DPI, 96)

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
  // some na hora (o Windows pode levar uns segundos pra abrir/escanear a ferramenta; antes a janela ficava 'Não está respondendo')
  ShowWindow(w, SW_HIDE);
  if ((INT_PTR)ShellExecuteW(NULL, L"open", p, NULL, DIR, SW_SHOWNORMAL) > 32) { DestroyWindow(w); return; }
  ShowWindow(w, SW_SHOW);
  MessageBoxW(w, T(L"N\x00e3o consegui abrir a ferramenta.", L"Could not open the tool."), L"Neon Route", MB_ICONERROR);
}

static void saveLang(void) {
  wchar_t d[MAX_PATH]; lstrcpyW(d, LANGF);
  for (int i = lstrlenW(d) - 1; i > 0; i--) if (d[i] == L'\\') { d[i] = 0; break; }
  CreateDirectoryW(d, NULL);
  HANDLE f = CreateFileW(LANGF, GENERIC_WRITE, 0, NULL, CREATE_ALWAYS, 0, NULL);
  if (f != INVALID_HANDLE_VALUE) { DWORD n; WriteFile(f, EN ? "en" : "pt", 2, &n, NULL); CloseHandle(f); }
}

// neon button: dark rounded box, glowing pink (map) / cyan (mods) border, white text; brighter when the mouse is over it
static void neon(DRAWITEMSTRUCT *d) {
  HDC dc = d->hDC; RECT r = d->rcItem; int on = (d->hwndItem == hot) || (d->itemState & ODS_SELECTED);
  COLORREF c = d->hwndItem == hMap ? RGB(255, 62, 200) : d->hwndItem == hMod ? RGB(60, 240, 255) : RGB(150, 120, 220);
  FillRect(dc, &r, BG);
  for (int i = 3; i >= 0; i--) {  // glow: 4 rings fading out
    int k = on ? 255 - i * 45 : 150 - i * 30; if (k < 20) k = 20;
    HPEN p = CreatePen(PS_SOLID, S(1) + (i == 0), RGB(GetRValue(c) * k / 255, GetGValue(c) * k / 255, GetBValue(c) * k / 255));
    HGDIOBJ op = SelectObject(dc, p), ob = SelectObject(dc, GetStockObject(NULL_BRUSH));
    RoundRect(dc, r.left + S(4) - i, r.top + S(4) - i, r.right - S(4) + i, r.bottom - S(4) + i, S(18), S(18));
    SelectObject(dc, op); SelectObject(dc, ob); DeleteObject(p);
  }
  HBRUSH f = CreateSolidBrush(on ? RGB(44, 18, 92) : RGB(30, 12, 66)); HRGN g = CreateRoundRectRgn(r.left + S(6), r.top + S(6), r.right - S(5), r.bottom - S(5), S(16), S(16));
  FillRgn(dc, g, f); DeleteObject(g); DeleteObject(f);
  wchar_t t[128]; GetWindowTextW(d->hwndItem, t, 128);
  SetBkMode(dc, TRANSPARENT); SetTextColor(dc, on ? RGB(255, 255, 255) : RGB(235, 235, 255));
  SelectObject(dc, d->hwndItem == hLg ? FS : FB);
  DrawTextW(dc, t, -1, &r, DT_CENTER | DT_VCENTER | DT_SINGLELINE);
}

static LRESULT CALLBACK BP(HWND w, UINT m, WPARAM a, LPARAM b, UINT_PTR id, DWORD_PTR rd) {
  if (m == WM_MOUSEMOVE && hot != w) { HWND o = hot; hot = w; if (o) InvalidateRect(o, NULL, FALSE); InvalidateRect(w, NULL, FALSE);
    TRACKMOUSEEVENT te = {sizeof te, TME_LEAVE, w, 0}; TrackMouseEvent(&te); }
  if (m == WM_MOUSELEAVE && hot == w) { hot = NULL; InvalidateRect(w, NULL, FALSE); }
  if (m == BM_SETSTYLE) return 0;  // nunca deixa trocar o estilo (continua neon)
  if (m == WM_ERASEBKGND) return 1;
  return DefSubclassProc(w, m, a, b);
}

static LRESULT CALLBACK WP(HWND w, UINT m, WPARAM a, LPARAM b) {
  switch (m) {
  case WM_DRAWITEM: neon((DRAWITEMSTRUCT *)b); return TRUE;
  case WM_CTLCOLORBTN: return (LRESULT)BG;
  case WM_CTLCOLORSTATIC: {
    HDC dc = (HDC)a; SetBkColor(dc, RGB(20, 8, 48));
    SetTextColor(dc, (HWND)b == hT ? RGB(60, 240, 255) : RGB(200, 200, 225));
    return (LRESULT)BG;
  }
  case WM_COMMAND:
    if (HIWORD(a) != BN_CLICKED) return 0;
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
  { HDC sc = GetDC(NULL); DPI = GetDeviceCaps(sc, LOGPIXELSX); ReleaseDC(NULL, sc); }
  BG = CreateSolidBrush(RGB(20, 8, 48));
  WNDCLASSW wc = {0}; wc.lpfnWndProc = WP; wc.hInstance = h; wc.hbrBackground = BG; wc.lpszClassName = L"NRTools";
  wc.hCursor = LoadCursor(NULL, IDC_ARROW); wc.hIcon = LoadIconW(h, MAKEINTRESOURCEW(1));
  RegisterClassW(&wc);
  RECT r = {0, 0, S(520), S(290)}; AdjustWindowRect(&r, WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX, FALSE);
  int W = r.right - r.left, H = r.bottom - r.top;
  HWND w = CreateWindowW(L"NRTools", L"", WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX,
    (GetSystemMetrics(SM_CXSCREEN) - W) / 2, (GetSystemMetrics(SM_CYSCREEN) - H) / 2, W, H, NULL, NULL, h, NULL);
  FT = CreateFontW(-S(26), 0, 0, 0, FW_BOLD, 0, 0, 0, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
  FB = CreateFontW(-S(19), 0, 0, 0, FW_SEMIBOLD, 0, 0, 0, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
  FS = CreateFontW(-S(14), 0, 0, 0, FW_NORMAL, 0, 0, 0, DEFAULT_CHARSET, 0, 0, CLEARTYPE_QUALITY, 0, L"Segoe UI");
  hT = CreateWindowW(L"STATIC", L"", WS_CHILD | WS_VISIBLE | SS_CENTER, S(20), S(20), S(480), S(38), w, NULL, h, NULL);
  hS = CreateWindowW(L"STATIC", L"", WS_CHILD | WS_VISIBLE | SS_CENTER, S(20), S(60), S(480), S(24), w, NULL, h, NULL);
  hMap = CreateWindowW(L"BUTTON", L"", WS_CHILD | WS_VISIBLE | BS_OWNERDRAW, S(24), S(102), S(230), S(96), w, NULL, h, NULL);
  hMod = CreateWindowW(L"BUTTON", L"", WS_CHILD | WS_VISIBLE | BS_OWNERDRAW, S(266), S(102), S(230), S(96), w, NULL, h, NULL);
  hLg = CreateWindowW(L"BUTTON", L"", WS_CHILD | WS_VISIBLE | BS_OWNERDRAW, S(170), S(222), S(180), S(44), w, NULL, h, NULL);
  SetWindowSubclass(hMap, BP, 1, 0); SetWindowSubclass(hMod, BP, 2, 0); SetWindowSubclass(hLg, BP, 3, 0);
  SendMessageW(hT, WM_SETFONT, (WPARAM)FT, 1); SendMessageW(hS, WM_SETFONT, (WPARAM)FS, 1);
  SendMessageW(hMap, WM_SETFONT, (WPARAM)FB, 1); SendMessageW(hMod, WM_SETFONT, (WPARAM)FB, 1); SendMessageW(hLg, WM_SETFONT, (WPARAM)FS, 1);
  texts(w);
  ShowWindow(w, s); UpdateWindow(w);
  MSG msg;
  // sem IsDialogMessage: ele trocava o estilo dos botões (BM_SETSTYLE tira o BS_OWNERDRAW = caixas brancas) e podia travar a janela
  while (GetMessageW(&msg, NULL, 0, 0)) {
    if (msg.message == WM_KEYDOWN && msg.wParam == VK_ESCAPE) { DestroyWindow(w); continue; }
    TranslateMessage(&msg); DispatchMessageW(&msg);
  }
  return 0;
}
