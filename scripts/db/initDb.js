/**
 * Seeds the exercises collection from a scraped data.json file.
 *
 * Usage: node scripts/db/initDb.js [path/to/data.json]
 * (data.json is produced by scripts/db/scrape.cjs)
 */
import 'dotenv/config'
import fs from 'fs'
import { createExercise } from '../../server/db/db-helper.js'

const dataPath = process.argv[2] ?? './data.json'

const run = async () => {
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'))

  let i = 0
  for (const exercise of data) {
    i++
    try {
      await createExercise(exercise)
      console.log('ok', i)
    } catch (e) {
      console.log('err', i, e.message)
    }
  }
}

run()
