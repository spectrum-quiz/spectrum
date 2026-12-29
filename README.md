# Spectrum

Spectrum is a music quiz for parties and game nights. See [PROJECT.md](PROJECT.md) for the project brief.

## Local development

Use a Node.js version supported by the `engines.node` entry in `package.json`.

```sh
npm ci
npm start
```

Open <http://localhost:4200>. Angular reloads the app when source files change. In Windows PowerShell,
use `npm.cmd` if the execution policy blocks `npm.ps1`.

| Command                | Purpose                                               |
| ---------------------- | ----------------------------------------------------- |
| `npm run build`        | Create a production build in `dist/spectrum/browser`. |
| `npm test`             | Run the Angular unit tests.                           |
| `npm run format`       | Format project files and sort Tailwind classes.       |
| `npm run format:check` | Check formatting without modifying files.             |

Open `spectrum/` as a workspace folder in VS Code to use format on save and the recommended extensions.
