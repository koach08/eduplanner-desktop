import { app, BrowserWindow, ipcMain, Menu } from "electron";
import path from "node:path";
import { initDatabase, getDbPath } from "./database";
import { registerStudentsIpc } from "./ipc/students";
import { registerClassesIpc } from "./ipc/classes";
import { registerAttendanceIpc } from "./ipc/attendance";
import { registerGradesIpc } from "./ipc/grades";
import { registerLessonsIpc } from "./ipc/lessons";
import { registerTimetableIpc } from "./ipc/timetable";
import { registerTasksIpc } from "./ipc/tasks";
import { registerNotesIpc } from "./ipc/notes";
import { registerPlannerIpc } from "./ipc/planner";
import { registerSettingsIpc } from "./ipc/settings";

process.env.DIST_ELECTRON = path.join(__dirname);
process.env.DIST = path.join(process.env.DIST_ELECTRON, "../dist");
process.env.VITE_PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? path.join(process.env.DIST_ELECTRON, "../public")
  : process.env.DIST;

// Keep development and demo data separate from the installed app when requested.
const developmentUserData = process.env.EDUPLANNER_DEV_USER_DATA;
if (!app.isPackaged && developmentUserData) {
  app.setPath("userData", path.resolve(developmentUserData));
}

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    icon: path.join(process.env.VITE_PUBLIC!, "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 15, y: 10 },
  });

  // Build menu
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: "EduPlanner",
      submenu: [
        { role: "about" },
        { type: "separator" },
        { role: "hide" },
        { role: "hideOthers" },
        { role: "unhide" },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Window",
      submenu: [
        { role: "minimize" },
        { role: "zoom" },
        { role: "close" },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(process.env.DIST!, "index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  // Set DATABASE_URL for Prisma
  const dbPath = getDbPath();
  process.env.DATABASE_URL = `file:${dbPath}`;

  // Initialize database
  await initDatabase();

  // Register all IPC handlers
  registerStudentsIpc(ipcMain);
  registerClassesIpc(ipcMain);
  registerAttendanceIpc(ipcMain);
  registerGradesIpc(ipcMain);
  registerLessonsIpc(ipcMain);
  registerTimetableIpc(ipcMain);
  registerTasksIpc(ipcMain);
  registerNotesIpc(ipcMain);
  registerPlannerIpc(ipcMain);
  registerSettingsIpc(ipcMain);

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
