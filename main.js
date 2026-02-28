const { app, BrowserWindow, ipcMain } = require("electron");
const { exec } = require("child_process");

function createWindow() {
	const win = new BrowserWindow({
		width: 500,
		height: 400,
		resizable: false,
		frame: true,
		webPreferences: {
			nodeIntegration: true,
			contextIsolation: false,
		},
	});

	win.loadFile("index.html");
}

app.whenReady().then(createWindow);

ipcMain.on("kill-port", (event, port) => {
	exec(`netstat -ano | findstr :${port}`, (err, stdout) => {
		if (!stdout) {
			event.reply("result", {
				success: false,
				message: `No process found on port ${port}`,
			});
			return;
		}

		const lines = stdout.trim().split("\n");
		const pids = [
			...new Set(lines.map((line) => line.trim().split(/\s+/).pop())),
		];

		let killed = [];

		let done = 0;
		pids.forEach((pid) => {
			exec(`taskkill /PID ${pid} /F`, () => {
				killed.push(pid);
				done++;

				if (done === pids.length) {
					event.reply("result", {
						success: true,
						message: `Killed PID(s): ${killed.join(", ")}`,
					});
				}
			});
		});
	});
});
