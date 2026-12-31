// Собирает alfiyyah_index_data.js (названия, бейты и вопросы уроков) из alfiyyah_book_data.js.
// Запускать после каждой правки alfiyyah_book_data.js: npm run build:alfiyyah
import fs from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(new URL("alfiyyah_book_data.js", root), "utf8"), sandbox);

const lessons = sandbox.window.ALFIYYAH_CORPUS.lessons.map(
  ({ lesson, chapter, topic, verseStart, verseEnd, sourceCitation, verses, questions }) =>
    ({ lesson, chapter, topic, verseStart, verseEnd, sourceCitation, verses, questions })
);
if (lessons.length !== 133) throw new Error(`Ожидалось 133 урока, получено ${lessons.length}`);

fs.writeFileSync(
  new URL("alfiyyah_index_data.js", root),
  `// Создан scripts/build-alfiyyah-index.mjs из alfiyyah_book_data.js, руками не править\nwindow.ALFIYYAH_INDEX = ${JSON.stringify({ lessons })};\n`
);
console.log(`alfiyyah_index_data.js: ${lessons.length} lessons`);
