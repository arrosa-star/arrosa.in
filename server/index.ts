import { createApp } from './app.ts';

const PORT = Number(process.env.PORT) || 3001;
const app = createApp();

app.listen(PORT, () => {
  console.log(`ARROSA API server listening on http://localhost:${PORT}`);
});
