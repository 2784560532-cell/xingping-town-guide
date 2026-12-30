import { cpSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
for (const file of ['index.html', 'app.js', 'styles.css', 'assets']) {
  cpSync(file, `dist/${file}`, { recursive: true });
}
